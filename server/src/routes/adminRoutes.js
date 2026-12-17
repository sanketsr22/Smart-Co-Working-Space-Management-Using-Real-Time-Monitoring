const express = require('express');
const { query } = require('../db/pool');
const { requireAuth, isAdminRole } = require('../middleware/auth');
const { getPlatformKpis } = require('../services/kpiService');

const router = express.Router();

function requireAdmin(req, res, next) {
  if (!isAdminRole(req.user?.role)) {
    return res.status(403).json({ error: 'Admin privileges required.' });
  }
  return next();
}

router.get('/overview', requireAuth, requireAdmin, async (_req, res, next) => {
  try {
    const [usersRes, spacesRes, bookingsRes, notifRes, ticketsRes, kpis] = await Promise.all([
      query('SELECT id, name, email, phone, company, role, is_active, created_at FROM users ORDER BY created_at DESC'),
      query('SELECT id, name, provider_name, location, tier, monthly_price, available_units, total_units, utilization_pct, verified FROM spaces ORDER BY created_at DESC'),
      query('SELECT COUNT(*)::int AS total_bookings, COALESCE(SUM(total_due), 0)::int AS booked_volume FROM bookings WHERE status != \'cancelled\''),
      query('SELECT id, channel, recipient, event_type, subject, message, status, created_at FROM notifications ORDER BY created_at DESC LIMIT 30'),
      query(`SELECT t.*, s.name AS space_name FROM support_tickets t LEFT JOIN spaces s ON s.id = t.space_id ORDER BY t.created_at DESC LIMIT 30`),
      getPlatformKpis()
    ]);

    return res.json({
      users: usersRes.rows,
      spaces: spacesRes.rows,
      bookingStats: bookingsRes.rows[0],
      notifications: notifRes.rows,
      supportTickets: ticketsRes.rows,
      kpis
    });
  } catch (err) {
    return next(err);
  }
});

router.patch('/users/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { role, isActive } = req.body;
    const result = await query(
      `UPDATE users
       SET role = COALESCE($1, role),
           is_active = COALESCE($2, is_active),
           updated_at = NOW()
       WHERE id = $3
       RETURNING id, name, email, role, is_active`,
      [role || null, typeof isActive === 'boolean' ? isActive : null, req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }
    return res.json({ user: result.rows[0] });
  } catch (err) {
    return next(err);
  }
});

router.patch('/spaces/:id/verify', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const result = await query(
      'UPDATE spaces SET verified = $1 WHERE id = $2 RETURNING id, name, verified',
      [Boolean(req.body.verified), req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Space not found.' });
    }
    return res.json({ space: result.rows[0] });
  } catch (err) {
    return next(err);
  }
});

router.delete('/spaces/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const result = await query('DELETE FROM spaces WHERE id = $1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Space not found.' });
    }
    return res.json({ deleted: req.params.id });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
