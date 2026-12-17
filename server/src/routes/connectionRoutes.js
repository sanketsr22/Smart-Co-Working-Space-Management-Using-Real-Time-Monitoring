const express = require('express');
const { body, validationResult } = require('express-validator');
const { query } = require('../db/pool');
const { requireAuth, optionalAuth, isOwnerRole } = require('../middleware/auth');
const { sendNotification } = require('../services/notificationService');

const router = express.Router();

// Directory of space owners/managers and teams available for connection & meeting requests
router.get('/directory', async (_req, res, next) => {
  try {
    const resUsers = await query(
      `SELECT id, name, email, company, job_title, team_size, bio, role
       FROM users
       WHERE is_active = TRUE
       ORDER BY CASE WHEN role IN ('owner', 'provider') THEN 0 ELSE 1 END, name ASC`
    );
    return res.json({ contacts: resUsers.rows });
  } catch (err) {
    return next(err);
  }
});

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const isOwner = isOwnerRole(req.user.role);
    const result = await query(
      isOwner
        ? `SELECT cm.*, s.name AS space_name
           FROM connections_meetings cm
           LEFT JOIN spaces s ON s.id = cm.space_id
           ORDER BY cm.created_at DESC`
        : `SELECT cm.*, s.name AS space_name
           FROM connections_meetings cm
           LEFT JOIN spaces s ON s.id = cm.space_id
           WHERE cm.requester_id = $1 OR cm.target_user_id = $1 OR LOWER(cm.requester_email) = LOWER($2)
           ORDER BY cm.created_at DESC`,
      isOwner ? [] : [req.user.id, req.user.email]
    );
    return res.json({ requests: result.rows });
  } catch (err) {
    return next(err);
  }
});

router.post(
  '/',
  optionalAuth,
  [
    body('targetName').trim().notEmpty(),
    body('requestKind').isIn(['connection', 'meeting']),
    body('agenda').trim().isLength({ min: 3, max: 600 })
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: errors.array()[0].msg });
      }

      const {
        requesterName,
        requesterEmail,
        targetUserId = null,
        targetName,
        spaceId = null,
        requestKind,
        meetingType = '1:1 Workspace Sync',
        proposedDate = null,
        proposedTime = null,
        agenda
      } = req.body;

      const finalName = req.user?.name || requesterName || 'Guest User';
      const finalEmail = req.user?.email || requesterEmail;
      if (!finalEmail) {
        return res.status(400).json({ error: 'Email is required to send a connection or meeting request.' });
      }

      const inserted = await query(
        `INSERT INTO connections_meetings (
          requester_id, requester_name, requester_email, target_user_id, target_name,
          space_id, request_kind, meeting_type, proposed_date, proposed_time, agenda
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        RETURNING *`,
        [
          req.user?.id || null,
          finalName,
          finalEmail,
          targetUserId || null,
          targetName,
          spaceId || null,
          requestKind,
          meetingType,
          proposedDate || null,
          proposedTime || null,
          agenda
        ]
      );

      await sendNotification({
        userId: req.user?.id || null,
        email: finalEmail,
        eventType: requestKind === 'meeting' ? 'meeting_requested' : 'connection_sent',
        subject: `${requestKind === 'meeting' ? 'Meeting Request' : 'Connection Request'} Sent`,
        message: `Your ${requestKind} request to ${targetName} has been delivered (${agenda}).`
      }).catch(() => {});

      return res.status(201).json({ request: inserted.rows[0] });
    } catch (err) {
      return next(err);
    }
  }
);

router.patch(
  '/:id',
  requireAuth,
  [body('status').isIn(['accepted', 'declined', 'completed'])],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: errors.array()[0].msg });
      }

      const { status, responseNote = null } = req.body;
      const updated = await query(
        `UPDATE connections_meetings
         SET status = $1, response_note = COALESCE($2, response_note)
         WHERE id = $3
         RETURNING *`,
        [status, responseNote, req.params.id]
      );

      if (updated.rows.length === 0) {
        return res.status(404).json({ error: 'Connection or meeting request not found.' });
      }

      const row = updated.rows[0];
      await sendNotification({
        userId: row.requester_id,
        email: row.requester_email,
        eventType: `meeting_${status}`,
        subject: `Request ${status}: ${row.target_name}`,
        message: `Your ${row.request_kind} request with ${row.target_name} was marked ${status}.${responseNote ? ` Note: ${responseNote}` : ''}`
      }).catch(() => {});

      return res.json({ request: row });
    } catch (err) {
      return next(err);
    }
  }
);

module.exports = router;
