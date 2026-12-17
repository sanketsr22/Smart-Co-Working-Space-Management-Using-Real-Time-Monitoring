const express = require('express');
const bcrypt = require('bcryptjs');
const passport = require('passport');
const { body, validationResult } = require('express-validator');
const { query } = require('../db/pool');
const { signToken, requireAuth } = require('../middleware/auth');
const { sendNotification } = require('../services/notificationService');

function createAuthRouter(enabledProviders = []) {
  const router = express.Router();
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:3000';

  router.get('/providers', (_req, res) => {
    res.json({ providers: enabledProviders });
  });

  router.post(
    '/register',
    [
      body('name').trim().isLength({ min: 2, max: 120 }).withMessage('Name is required'),
      body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
      body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
      body('phone').optional().trim().isLength({ max: 32 }),
      body('company').optional().trim().isLength({ max: 160 }),
      body('role').optional().isIn(['user', 'member', 'owner', 'provider'])
    ],
    async (req, res, next) => {
      try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
          return res.status(400).json({ error: errors.array()[0].msg, errors: errors.array() });
        }

        const { name, email, password, phone, company, role = 'user' } = req.body;
        const normalizedRole = role === 'provider' ? 'owner' : role === 'member' ? 'user' : role;

        const existing = await query('SELECT id FROM users WHERE email = $1', [email]);
        if (existing.rows.length > 0) {
          return res.status(409).json({ error: 'An account with this email already exists.' });
        }

        const passwordHash = await bcrypt.hash(password, 10);
        const inserted = await query(
          `INSERT INTO users (name, email, phone, password_hash, company, role)
           VALUES ($1, $2, $3, $4, $5, $6)
           RETURNING id, name, email, phone, company, job_title, team_size, bio, role, is_active, avatar_url, saved_preferences, created_at`,
          [name, email, phone || null, passwordHash, company || null, normalizedRole]
        );

        const user = inserted.rows[0];
        const token = signToken(user);

        await sendNotification({
          userId: user.id,
          email: user.email,
          phone: user.phone,
          eventType: 'account_welcome',
          subject: 'Welcome to WorkAtlas',
          message: `Hi ${user.name}, your ${normalizedRole} account is ready. Explore, match, and book workspaces anytime.`
        }).catch(() => {});

        return res.status(201).json({ token, user });
      } catch (err) {
        return next(err);
      }
    }
  );

  router.post(
    '/login',
    [
      body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
      body('password').notEmpty().withMessage('Password is required')
    ],
    async (req, res, next) => {
      try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
          return res.status(400).json({ error: errors.array()[0].msg });
        }

        const { email, password } = req.body;
        const result = await query(
          `SELECT id, name, email, phone, password_hash, company, job_title, team_size, bio, role, is_active, avatar_url, saved_preferences
           FROM users WHERE email = $1`,
          [email]
        );

        const user = result.rows[0];
        if (!user || !user.password_hash) {
          return res.status(401).json({ error: 'Invalid email or password.' });
        }
        if (user.is_active === false) {
          return res.status(403).json({ error: 'Account is suspended. Contact an administrator.' });
        }

        const valid = await bcrypt.compare(password, user.password_hash);
        if (!valid) {
          return res.status(401).json({ error: 'Invalid email or password.' });
        }

        const { password_hash: _pw, ...safeUser } = user;
        const token = signToken(safeUser);
        return res.json({ token, user: safeUser });
      } catch (err) {
        return next(err);
      }
    }
  );

  router.get('/me', requireAuth, async (req, res, next) => {
    try {
      const result = await query(
        `SELECT id, name, email, phone, company, job_title, team_size, bio, role, is_active, avatar_url, saved_preferences, created_at
         FROM users WHERE id = $1`,
        [req.user.id]
      );
      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'User not found.' });
      }
      return res.json({ user: result.rows[0] });
    } catch (err) {
      return next(err);
    }
  });

  router.put(
    '/profile',
    requireAuth,
    [
      body('name').optional().trim().isLength({ min: 2, max: 120 }),
      body('phone').optional().trim().isLength({ max: 32 }),
      body('company').optional().trim().isLength({ max: 160 }),
      body('jobTitle').optional().trim().isLength({ max: 120 }),
      body('teamSize').optional().isInt({ min: 1, max: 5000 }),
      body('bio').optional().trim().isLength({ max: 600 })
    ],
    async (req, res, next) => {
      try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
          return res.status(400).json({ error: errors.array()[0].msg });
        }
        const { name, phone, company, jobTitle, teamSize, bio } = req.body;
        const result = await query(
          `UPDATE users
           SET name = COALESCE($1, name),
               phone = COALESCE($2, phone),
               company = COALESCE($3, company),
               job_title = COALESCE($4, job_title),
               team_size = COALESCE($5, team_size),
               bio = COALESCE($6, bio),
               updated_at = NOW()
           WHERE id = $7
           RETURNING id, name, email, phone, company, job_title, team_size, bio, role, is_active, saved_preferences`,
          [name || null, phone ?? null, company ?? null, jobTitle ?? null, teamSize ? Number(teamSize) : null, bio ?? null, req.user.id]
        );
        return res.json({ user: result.rows[0] });
      } catch (err) {
        return next(err);
      }
    }
  );

  router.put('/preferences', requireAuth, async (req, res, next) => {
    try {
      const prefs = req.body || {};
      const result = await query(
        `UPDATE users
         SET saved_preferences = $1::jsonb, updated_at = NOW()
         WHERE id = $2
         RETURNING id, name, email, phone, company, role, saved_preferences`,
        [JSON.stringify(prefs), req.user.id]
      );
      return res.json({ user: result.rows[0] });
    } catch (err) {
      return next(err);
    }
  });

  router.get('/google', (req, res, next) => {
    if (!enabledProviders.includes('google')) {
      return res.status(503).json({ error: 'Google OAuth is not configured.' });
    }
    return passport.authenticate('google', { scope: ['profile', 'email'], session: false })(req, res, next);
  });

  router.get(
    '/google/callback',
    passport.authenticate('google', { session: false, failureRedirect: `${clientUrl}?authError=google_failed` }),
    (req, res) => {
      const token = signToken(req.user);
      res.redirect(`${clientUrl}/auth/callback?token=${encodeURIComponent(token)}`);
    }
  );

  router.get('/github', (req, res, next) => {
    if (!enabledProviders.includes('github')) {
      return res.status(503).json({ error: 'GitHub OAuth is not configured.' });
    }
    return passport.authenticate('github', { scope: ['user:email'], session: false })(req, res, next);
  });

  router.get(
    '/github/callback',
    passport.authenticate('github', { session: false, failureRedirect: `${clientUrl}?authError=github_failed` }),
    (req, res) => {
      const token = signToken(req.user);
      res.redirect(`${clientUrl}/auth/callback?token=${encodeURIComponent(token)}`);
    }
  );

  return router;
}

module.exports = createAuthRouter;
