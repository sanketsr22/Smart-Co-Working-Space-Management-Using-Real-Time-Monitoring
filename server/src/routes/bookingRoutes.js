const express = require('express');
const crypto = require('crypto');
const { body, validationResult } = require('express-validator');
const { pool, query } = require('../db/pool');
const { requireAuth, isOwnerRole } = require('../middleware/auth');
const { ADDONS } = require('../data/spacesCatalog');
const { getTermPricing } = require('../services/smartMatchService');
const { sendNotification } = require('../services/notificationService');
const { broadcastEvent } = require('../services/realtimeBus');

const router = express.Router();

function generateRefId() {
  return 'WA-' + crypto.randomBytes(3).toString('hex').toUpperCase();
}

function isUnitBooking(type) {
  return type === 'booking' || type === 'instant';
}

function mapBookingRow(row) {
  return {
    id: row.id,
    refId: row.ref_id,
    userId: row.user_id,
    type: row.booking_type,
    spaceId: row.space_id,
    spaceName: row.space_name,
    providerName: row.provider_name,
    location: row.space_location,
    tier: row.space_tier,
    contactName: row.contact_name,
    contactEmail: row.contact_email,
    contactPhone: row.contact_phone || null,
    company: row.company,
    headcount: row.headcount,
    startDate: row.start_date,
    bookingTime: row.booking_time || row.tour_time || '09:00 AM - 06:00 PM',
    term: row.term,
    tourTime: row.tour_time,
    addons: row.addons || [],
    expectations: row.expectations || {},
    providerResponse: row.provider_response || null,
    notes: row.notes || null,
    totalDue: row.total_due,
    status: row.status,
    createdAt: row.created_at
  };
}

router.get('/mine', requireAuth, async (req, res, next) => {
  try {
    const result = await query(
      `SELECT b.*, s.name AS space_name, s.provider_name, s.location AS space_location, s.tier AS space_tier
       FROM bookings b
       JOIN spaces s ON s.id = b.space_id
       WHERE b.user_id = $1 OR LOWER(b.contact_email) = LOWER($2)
       ORDER BY b.created_at DESC`,
      [req.user.id, req.user.email]
    );
    return res.json({ bookings: result.rows.map(mapBookingRow) });
  } catch (err) {
    return next(err);
  }
});

router.get('/provider', requireAuth, async (req, res, next) => {
  try {
    if (!isOwnerRole(req.user.role)) {
      return res.status(403).json({ error: 'Owner or Admin role required.' });
    }
    const bookingsRes = await query(
      `SELECT b.*, s.name AS space_name, s.provider_name, s.location AS space_location, s.tier AS space_tier
       FROM bookings b
       JOIN spaces s ON s.id = b.space_id
       ORDER BY b.created_at DESC`
    );
    const utilizationRes = await query(
      `SELECT COUNT(*)::int AS space_count,
              COALESCE(SUM(total_units), 0)::int AS total_units,
              COALESCE(SUM(available_units), 0)::int AS available_units,
              COALESCE(ROUND(AVG(utilization_pct)), 0)::int AS avg_utilization_pct
       FROM spaces`
    );
    return res.json({
      bookings: bookingsRes.rows.map(mapBookingRow),
      metrics: utilizationRes.rows[0]
    });
  } catch (err) {
    return next(err);
  }
});

// User submits a booking request or inquiry -> starts as 'pending' awaiting Space Owner approval
router.post(
  '/',
  requireAuth,
  [
    body('spaceId').trim().notEmpty().withMessage('spaceId is required'),
    body('type').isIn(['booking', 'instant', 'tour', 'inquiry']).withMessage('Invalid booking type'),
    body('contactName').trim().isLength({ min: 2, max: 120 }).withMessage('Full name is required'),
    body('contactEmail').isEmail().normalizeEmail().withMessage('Valid work email is required'),
    body('headcount').isInt({ min: 1 }).withMessage('headcount must be at least 1'),
    body('startDate').isISO8601().withMessage('Valid start date is required')
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: errors.array()[0].msg, errors: errors.array() });
      }

      const {
        spaceId, type, contactName, contactEmail, contactPhone = null, company,
        headcount, startDate, bookingTime = 'Full Day (09:00 AM - 06:00 PM)',
        term = 'monthly', tourTime = null, addonIds = [], expectations = {}, notes = null
      } = req.body;

      const spaceResult = await query('SELECT * FROM spaces WHERE id = $1', [spaceId]);
      if (spaceResult.rows.length === 0) {
        return res.status(404).json({ error: 'Workspace not found.' });
      }

      const row = spaceResult.rows[0];
      const parsedHeadcount = Number(headcount);
      if (parsedHeadcount > row.persons_max) {
        return res.status(400).json({
          error: `Requested headcount (${parsedHeadcount}) exceeds maximum capacity (${row.persons_max}).`
        });
      }

      if (isUnitBooking(type) && row.available_units <= 0) {
        return res.status(409).json({
          error: 'No open units are currently available. Please send a custom inquiry or schedule a tour.'
        });
      }

      const space = { monthlyPrice: row.monthly_price, dayPassPrice: row.day_pass_price };
      let totalDue = 0;
      let selectedAddons = [];

      if (isUnitBooking(type)) {
        const base = getTermPricing(space, term);
        const validAddonIds = Array.isArray(addonIds) ? addonIds : [];
        selectedAddons = ADDONS.filter((a) => validAddonIds.includes(a.id));
        const addonTotal = selectedAddons.reduce(
          (sum, addon) => sum + (term === 'daily' ? addon.daily : addon.monthly),
          0
        );
        totalDue = Math.round(base.monthlyEquiv + addonTotal);
      }

      const refId = generateRefId();
      const inserted = await query(
        `INSERT INTO bookings (
          ref_id, user_id, space_id, booking_type, contact_name, contact_email, contact_phone,
          company, headcount, start_date, booking_time, term, tour_time, addons, expectations, notes, total_due, status
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14::jsonb, $15::jsonb, $16, $17, 'pending')
        RETURNING *`,
        [
          refId, req.user.id, spaceId, type, contactName, contactEmail, contactPhone,
          (company && String(company).trim()) || 'Independent', parsedHeadcount, startDate,
          bookingTime || tourTime || 'Full Day (09:00 AM - 06:00 PM)',
          isUnitBooking(type) ? term : null, type === 'tour' ? tourTime : null,
          JSON.stringify(selectedAddons.map((a) => a.id)), JSON.stringify(expectations || {}),
          notes, totalDue
        ]
      );

      const created = inserted.rows[0];
      const mapped = mapBookingRow({
        ...created,
        space_name: row.name,
        provider_name: row.provider_name,
        space_location: row.location,
        space_tier: row.tier
      });

      broadcastEvent('booking_created', mapped);

      await sendNotification({
        userId: req.user.id,
        email: contactEmail,
        phone: contactPhone,
        eventType: 'booking_request_submitted',
        subject: `WorkAtlas Request Submitted (${refId})`,
        message: `Your ${type} request (${refId}) for ${row.name} (${startDate}, ${parsedHeadcount} ppl) was sent to ${row.provider_name} for approval.`
      }).catch(() => {});

      return res.status(201).json({ booking: mapped });
    } catch (err) {
      return next(err);
    }
  }
);

// Space Owner approves ('confirmed') or rejects ('declined'), or User/Owner completes ('completed')
router.patch(
  '/:id/status',
  requireAuth,
  [body('status').isIn(['confirmed', 'declined', 'completed'])],
  async (req, res, next) => {
    const client = await pool.connect();
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: errors.array()[0].msg });
      }

      const nextStatus = req.body.status;
      const responseNote = req.body.providerResponse || null;

      if ((nextStatus === 'confirmed' || nextStatus === 'declined') && !isOwnerRole(req.user.role)) {
        return res.status(403).json({ error: 'Only Space Owners or Admins can approve or reject requests.' });
      }

      await client.query('BEGIN');

      const bookingRes = await client.query('SELECT * FROM bookings WHERE id = $1 FOR UPDATE', [req.params.id]);
      if (bookingRes.rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(404).json({ error: 'Booking not found.' });
      }

      const booking = bookingRes.rows[0];
      const isOwner = isOwnerRole(req.user.role);
      const isRequester = booking.user_id === req.user.id || booking.contact_email.toLowerCase() === req.user.email.toLowerCase();

      if (nextStatus === 'completed' && !isOwner && !isRequester) {
        await client.query('ROLLBACK');
        return res.status(403).json({ error: 'Not authorized to complete this booking.' });
      }

      let updatedAvailPayload = null;
      const spaceRes = await client.query('SELECT * FROM spaces WHERE id = $1 FOR UPDATE', [booking.space_id]);
      const spaceRow = spaceRes.rows[0];

      // Reserve unit atomically when Space Owner approves a pending booking
      if (nextStatus === 'confirmed' && booking.status === 'pending' && isUnitBooking(booking.booking_type) && spaceRow) {
        if (spaceRow.available_units <= 0) {
          await client.query('ROLLBACK');
          return res.status(409).json({ error: 'Cannot approve: 0 units currently available for this space.' });
        }
        const nextAvail = Math.max(0, spaceRow.available_units - 1);
        const nextUtil = Math.round(((spaceRow.total_units - nextAvail) / Math.max(1, spaceRow.total_units)) * 100);
        const nextLabel = nextAvail === 0 ? 'Waitlist Only' : nextAvail <= 2 ? `${nextAvail} ${nextAvail === 1 ? 'Unit' : 'Units'} Left` : `${nextAvail} Units Open`;

        await client.query(
          `UPDATE spaces SET available_units = $1, utilization_pct = $2, availability = $3, limited = $4 WHERE id = $5`,
          [nextAvail, nextUtil, nextLabel, nextAvail <= 2, spaceRow.id]
        );
        await client.query(
          `INSERT INTO availability_schedules (space_id, schedule_date, time_slot, available_units, status, booking_id)
           VALUES ($1, $2, $3, $4, $5, $6)
           ON CONFLICT (space_id, schedule_date, time_slot)
           DO UPDATE SET available_units = EXCLUDED.available_units, status = EXCLUDED.status, booking_id = EXCLUDED.booking_id, updated_at = NOW()`,
          [spaceRow.id, booking.start_date, booking.booking_time || 'Full Day (09:00 AM - 06:00 PM)', nextAvail, nextAvail === 0 ? 'booked' : 'available', booking.id]
        );
        updatedAvailPayload = {
          spaceId: spaceRow.id,
          availableUnits: nextAvail,
          totalUnits: spaceRow.total_units,
          utilizationPct: nextUtil,
          availability: nextLabel,
          limited: nextAvail <= 2
        };
      }

      const updated = await client.query(
        `UPDATE bookings
         SET status = $1,
             provider_response = COALESCE($2, provider_response)
         WHERE id = $3
         RETURNING *`,
        [nextStatus, responseNote, req.params.id]
      );

      await client.query('COMMIT');

      if (updatedAvailPayload) {
        broadcastEvent('availability', updatedAvailPayload);
      }

      const row = updated.rows[0];
      const mapped = mapBookingRow({
        ...row,
        space_name: spaceRow?.name || '',
        provider_name: spaceRow?.provider_name || '',
        space_location: spaceRow?.location || '',
        space_tier: spaceRow?.tier || 'startup'
      });

      broadcastEvent('booking_status', mapped);

      const statusText =
        nextStatus === 'confirmed'
          ? 'APPROVED & CONFIRMED'
          : nextStatus === 'declined'
            ? 'REJECTED'
            : 'COMPLETED';

      await sendNotification({
        userId: row.user_id,
        email: row.contact_email,
        phone: row.contact_phone,
        eventType: `booking_${nextStatus}`,
        subject: `WorkAtlas Booking ${row.ref_id} ${statusText}`,
        message: `Your request ${row.ref_id} for ${spaceRow?.name || 'workspace'} is now ${statusText}.${responseNote ? ` Provider note: ${responseNote}` : ''}`
      }).catch(() => {});

      return res.json({ booking: mapped });
    } catch (err) {
      await client.query('ROLLBACK').catch(() => {});
      return next(err);
    } finally {
      client.release();
    }
  }
);

router.patch(
  '/:id/respond',
  requireAuth,
  [body('providerResponse').trim().isLength({ min: 2, max: 1000 })],
  async (req, res, next) => {
    try {
      if (!isOwnerRole(req.user.role)) {
        return res.status(403).json({ error: 'Owner role required.' });
      }
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: errors.array()[0].msg });
      }
      const result = await query(
        `UPDATE bookings SET provider_response = $1 WHERE id = $2 RETURNING *`,
        [req.body.providerResponse, req.params.id]
      );
      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Booking not found.' });
      }
      const row = result.rows[0];
      broadcastEvent('booking_status', { id: row.id, refId: row.ref_id, status: row.status, providerResponse: row.provider_response });

      await sendNotification({
        userId: row.user_id,
        email: row.contact_email,
        phone: row.contact_phone,
        eventType: 'provider_response',
        subject: `Provider Update for ${row.ref_id}`,
        message: `Provider update for ${row.ref_id}: ${row.provider_response}`
      }).catch(() => {});
      return res.json({ booking: row });
    } catch (err) {
      return next(err);
    }
  }
);

router.patch('/:id/cancel', requireAuth, async (req, res, next) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const existing = await client.query(
      `SELECT * FROM bookings WHERE id = $1 AND (user_id = $2 OR LOWER(contact_email) = LOWER($3)) FOR UPDATE`,
      [req.params.id, req.user.id, req.user.email]
    );
    if (existing.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Booking not found or not owned by current user.' });
    }

    const booking = existing.rows[0];
    let updatedAvailPayload = null;

    if (booking.status === 'confirmed' && isUnitBooking(booking.booking_type)) {
      const spaceRes = await client.query('SELECT * FROM spaces WHERE id = $1 FOR UPDATE', [booking.space_id]);
      if (spaceRes.rows.length > 0) {
        const s = spaceRes.rows[0];
        const nextAvail = Math.min(s.total_units, s.available_units + 1);
        const nextUtil = Math.round(((s.total_units - nextAvail) / Math.max(1, s.total_units)) * 100);
        const nextLabel = nextAvail <= 2 ? `${nextAvail} ${nextAvail === 1 ? 'Unit' : 'Units'} Left` : `${nextAvail} Units Open`;
        await client.query(
          `UPDATE spaces SET available_units = $1, utilization_pct = $2, availability = $3, limited = $4 WHERE id = $5`,
          [nextAvail, nextUtil, nextLabel, nextAvail <= 2, s.id]
        );
        updatedAvailPayload = {
          spaceId: s.id,
          availableUnits: nextAvail,
          totalUnits: s.total_units,
          utilizationPct: nextUtil,
          availability: nextLabel,
          limited: nextAvail <= 2
        };
      }
    }

    const result = await client.query(
      `UPDATE bookings SET status = 'cancelled' WHERE id = $1 RETURNING *`,
      [req.params.id]
    );

    await client.query('COMMIT');
    if (updatedAvailPayload) {
      broadcastEvent('availability', updatedAvailPayload);
    }

    await sendNotification({
      userId: booking.user_id,
      email: booking.contact_email,
      phone: booking.contact_phone,
      eventType: 'booking_cancelled',
      subject: `WorkAtlas Booking Cancelled (${booking.ref_id})`,
      message: `Your reservation ${booking.ref_id} has been cancelled.`
    }).catch(() => {});

    return res.json({ booking: result.rows[0] });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    return next(err);
  } finally {
    client.release();
  }
});

module.exports = router;
