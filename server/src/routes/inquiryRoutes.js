const express = require('express');
const crypto = require('crypto');
const { body, validationResult } = require('express-validator');
const { query } = require('../db/pool');
const { requireAuth, isOwnerRole } = require('../middleware/auth');
const { sendNotification } = require('../services/notificationService');

const router = express.Router();

function mapInquiry(row) {
  return {
    id: row.id,
    refId: row.ref_id,
    userId: row.user_id,
    spaceId: row.space_id,
    spaceName: row.space_name,
    providerName: row.provider_name,
    location: row.location,
    contactName: row.contact_name,
    contactEmail: row.contact_email,
    contactPhone: row.contact_phone,
    company: row.company,
    teamSize: row.team_size,
    preferredDate: row.preferred_date,
    preferredTime: row.preferred_time,
    expectations: row.expectations || {},
    message: row.message,
    ownerReply: row.owner_reply,
    status: row.status,
    createdAt: row.created_at
  };
}

router.get('/mine', requireAuth, async (req, res, next) => {
  try {
    const result = await query(
      `SELECT i.*, s.name AS space_name, s.provider_name, s.location
       FROM inquiries i
       JOIN spaces s ON s.id = i.space_id
       WHERE i.user_id = $1 OR LOWER(i.contact_email) = LOWER($2)
       ORDER BY i.created_at DESC`,
      [req.user.id, req.user.email]
    );
    return res.json({ inquiries: result.rows.map(mapInquiry) });
  } catch (err) {
    return next(err);
  }
});

router.get('/provider', requireAuth, async (req, res, next) => {
  try {
    if (!isOwnerRole(req.user.role)) {
      return res.status(403).json({ error: 'Owner or Admin role required.' });
    }
    const result = await query(
      `SELECT i.*, s.name AS space_name, s.provider_name, s.location
       FROM inquiries i
       JOIN spaces s ON s.id = i.space_id
       ORDER BY i.created_at DESC`
    );
    return res.json({ inquiries: result.rows.map(mapInquiry) });
  } catch (err) {
    return next(err);
  }
});

router.post(
  '/',
  requireAuth,
  [
    body('spaceId').trim().notEmpty(),
    body('contactName').trim().isLength({ min: 2, max: 120 }),
    body('contactEmail').isEmail().normalizeEmail(),
    body('teamSize').optional().isInt({ min: 1 }),
    body('message').trim().isLength({ min: 3, max: 1000 })
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: errors.array()[0].msg });
      }

      const {
        spaceId,
        contactName,
        contactEmail,
        contactPhone = null,
        company = 'Independent',
        teamSize = 1,
        preferredDate = null,
        preferredTime = null,
        expectations = {},
        message
      } = req.body;

      const spaceRes = await query('SELECT id, name, provider_name, location FROM spaces WHERE id = $1', [spaceId]);
      if (spaceRes.rows.length === 0) {
        return res.status(404).json({ error: 'Workspace not found.' });
      }
      const space = spaceRes.rows[0];
      const refId = 'INQ-' + crypto.randomBytes(3).toString('hex').toUpperCase();

      const inserted = await query(
        `INSERT INTO inquiries (
          ref_id, user_id, space_id, contact_name, contact_email, contact_phone,
          company, team_size, preferred_date, preferred_time, expectations, message, status
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::jsonb, $12, 'open')
        RETURNING *`,
        [
          refId, req.user.id, spaceId, contactName, contactEmail, contactPhone,
          company || 'Independent', Number(teamSize), preferredDate || null,
          preferredTime || null, JSON.stringify(expectations || {}), message
        ]
      );

      await sendNotification({
        userId: req.user.id,
        email: contactEmail,
        phone: contactPhone,
        eventType: 'inquiry_submitted',
        subject: `WorkAtlas Inquiry Sent (${refId})`,
        message: `Your inquiry ${refId} for ${space.name} has been sent to ${space.provider_name}.`
      }).catch(() => {});

      return res.status(201).json({
        inquiry: mapInquiry({
          ...inserted.rows[0],
          space_name: space.name,
          provider_name: space.provider_name,
          location: space.location
        })
      });
    } catch (err) {
      return next(err);
    }
  }
);

router.patch(
  '/:id',
  requireAuth,
  [body('status').optional().isIn(['open', 'reviewed', 'converted', 'closed'])],
  async (req, res, next) => {
    try {
      if (!isOwnerRole(req.user.role)) {
        return res.status(403).json({ error: 'Owner or Admin role required.' });
      }
      const { status, ownerReply } = req.body;
      const updated = await query(
        `UPDATE inquiries
         SET status = COALESCE($1, status),
             owner_reply = COALESCE($2, owner_reply),
             updated_at = NOW()
         WHERE id = $3
         RETURNING *`,
        [status || null, ownerReply || null, req.params.id]
      );
      if (updated.rows.length === 0) {
        return res.status(404).json({ error: 'Inquiry not found.' });
      }

      const row = updated.rows[0];
      await sendNotification({
        userId: row.user_id,
        email: row.contact_email,
        phone: row.contact_phone,
        eventType: 'inquiry_updated',
        subject: `Inquiry Update (${row.ref_id})`,
        message: `Update on inquiry ${row.ref_id}: ${row.owner_reply || row.status}`
      }).catch(() => {});

      return res.json({ inquiry: row });
    } catch (err) {
      return next(err);
    }
  }
);

module.exports = router;
