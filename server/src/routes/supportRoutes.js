const express = require('express');
const crypto = require('crypto');
const { body, validationResult } = require('express-validator');
const { query } = require('../db/pool');
const { optionalAuth, requireAuth, isOwnerRole } = require('../middleware/auth');
const { sendNotification } = require('../services/notificationService');

const router = express.Router();

function mapTicket(row) {
  return {
    id: row.id,
    ticketRef: row.ticket_ref,
    userId: row.user_id,
    spaceId: row.space_id,
    spaceName: row.space_name || null,
    name: row.name,
    email: row.email,
    phone: row.phone,
    category: row.category,
    priority: row.priority,
    subject: row.subject,
    message: row.message,
    resolutionNote: row.resolution_note,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

router.get('/tickets/mine', requireAuth, async (req, res, next) => {
  try {
    const isStaff = isOwnerRole(req.user.role);
    const result = isStaff
      ? await query(
          `SELECT t.*, s.name AS space_name
           FROM support_tickets t
           LEFT JOIN spaces s ON s.id = t.space_id
           ORDER BY t.created_at DESC
           LIMIT 50`
        )
      : await query(
          `SELECT t.*, s.name AS space_name
           FROM support_tickets t
           LEFT JOIN spaces s ON s.id = t.space_id
           WHERE t.user_id = $1 OR LOWER(t.email) = LOWER($2)
           ORDER BY t.created_at DESC`,
          [req.user.id, req.user.email]
        );
    return res.json({ tickets: result.rows.map(mapTicket) });
  } catch (err) {
    return next(err);
  }
});

router.post(
  '/tickets',
  optionalAuth,
  [
    body('name').trim().isLength({ min: 2, max: 120 }),
    body('email').isEmail().normalizeEmail(),
    body('category').trim().isLength({ min: 2, max: 64 }),
    body('priority').optional().isIn(['normal', 'urgent']),
    body('subject').trim().isLength({ min: 3, max: 200 }),
    body('message').trim().isLength({ min: 5, max: 1500 })
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: 'Please complete all customer care fields.', details: errors.array() });
      }

      const {
        spaceId = null,
        name,
        email,
        phone = null,
        category = 'Booking Support',
        priority = 'normal',
        subject,
        message
      } = req.body;

      const ticketRef = 'CC-' + crypto.randomBytes(3).toString('hex').toUpperCase();
      const inserted = await query(
        `INSERT INTO support_tickets (
          ticket_ref, user_id, space_id, name, email, phone, category, priority, subject, message, status
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'open')
        RETURNING *`,
        [
          ticketRef,
          req.user?.id || null,
          spaceId || null,
          name,
          email,
          phone || null,
          category,
          priority,
          subject,
          message
        ]
      );

      let spaceName = null;
      if (spaceId) {
        const sp = await query('SELECT name FROM spaces WHERE id = $1', [spaceId]);
        spaceName = sp.rows[0]?.name || null;
      }

      await sendNotification({
        userId: req.user?.id || null,
        email,
        phone,
        eventType: 'customer_care_ticket_created',
        subject: `WorkAtlas Customer Care Ticket ${ticketRef}`,
        message: `We received your ${category} request (${ticketRef}): "${subject}". Our support desk responds within 15 minutes.`
      }).catch(() => {});

      const row = inserted.rows[0];
      row.space_name = spaceName;
      return res.status(201).json({ ticket: mapTicket(row) });
    } catch (err) {
      return next(err);
    }
  }
);

router.patch('/tickets/:id', requireAuth, async (req, res, next) => {
  try {
    if (!isOwnerRole(req.user.role)) {
      return res.status(403).json({ error: 'Support/Admin role required.' });
    }
    const { status, resolutionNote } = req.body;
    if (status && !['open', 'in_progress', 'resolved'].includes(status)) {
      return res.status(400).json({ error: 'Invalid ticket status.' });
    }

    const updated = await query(
      `UPDATE support_tickets
       SET status = COALESCE($1, status),
           resolution_note = COALESCE($2, resolution_note),
           updated_at = NOW()
       WHERE id = $3
       RETURNING *`,
      [status || null, resolutionNote || null, req.params.id]
    );
    if (updated.rows.length === 0) {
      return res.status(404).json({ error: 'Support ticket not found.' });
    }

    const t = updated.rows[0];
    await sendNotification({
      userId: t.user_id,
      email: t.email,
      phone: t.phone,
      eventType: 'customer_care_ticket_updated',
      subject: `WorkAtlas Care Update (${t.ticket_ref}): ${t.status.toUpperCase()}`,
      message: `${t.resolution_note || 'Your support request has been updated.'}`
    }).catch(() => {});

    return res.json({ ticket: mapTicket(t) });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
