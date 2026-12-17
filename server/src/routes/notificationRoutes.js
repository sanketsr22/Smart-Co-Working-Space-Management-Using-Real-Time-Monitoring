const express = require('express');
const { query } = require('../db/pool');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/mine', requireAuth, async (req, res, next) => {
  try {
    const result = await query(
      `SELECT id, channel, recipient, event_type, subject, message, status, created_at
       FROM notifications
       WHERE user_id = $1 OR LOWER(recipient) = LOWER($2)
       ORDER BY created_at DESC
       LIMIT 40`,
      [req.user.id, req.user.email]
    );
    return res.json({ notifications: result.rows });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
