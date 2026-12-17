const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const passport = require('passport');

const { query } = require('./db/pool');
const { configurePassport } = require('./config/passport');
const { createRateLimiter } = require('./middleware/rateLimit');
const createAuthRouter = require('./routes/authRoutes');
const spaceRoutes = require('./routes/spaceRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const inquiryRoutes = require('./routes/inquiryRoutes');
const connectionRoutes = require('./routes/connectionRoutes');
const adminRoutes = require('./routes/adminRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const supportRoutes = require('./routes/supportRoutes');

const app = express();
const startedAt = Date.now();

app.set('trust proxy', 1);
app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));
app.use(passport.initialize());

const apiLimiter = createRateLimiter({ windowMs: 60_000, max: 240 });
const authLimiter = createRateLimiter({
  windowMs: 15 * 60_000,
  max: 40,
  message: 'Too many authentication attempts. Please wait 15 minutes.'
});

const enabledProviders = configurePassport();

app.get('/api/health', async (_req, res) => {
  const t0 = Date.now();
  try {
    await query('SELECT 1');
    return res.json({
      status: 'ok',
      service: 'workatlas-api',
      db: 'connected',
      dbLatencyMs: Date.now() - t0,
      uptimeSeconds: Math.round((Date.now() - startedAt) / 1000),
      oauthProviders: enabledProviders
    });
  } catch (err) {
    return res.status(503).json({
      status: 'degraded',
      service: 'workatlas-api',
      db: 'disconnected',
      error: err.message
    });
  }
});

app.get('/api/ready', async (_req, res) => {
  try {
    await query('SELECT 1');
    return res.status(200).json({ ready: true });
  } catch {
    return res.status(503).json({ ready: false });
  }
});

app.use('/api', apiLimiter);
app.use('/api/auth', authLimiter, createAuthRouter(enabledProviders));
app.use('/api/spaces', spaceRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/inquiries', inquiryRoutes);
app.use('/api/connections', connectionRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/support', supportRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error'
  });
});

module.exports = app;
