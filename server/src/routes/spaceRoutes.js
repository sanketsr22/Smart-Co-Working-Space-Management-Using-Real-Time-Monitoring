const express = require('express');
const crypto = require('crypto');
const { body, validationResult } = require('express-validator');
const { query } = require('../db/pool');
const { optionalAuth, requireAuth, isOwnerRole } = require('../middleware/auth');
const { computeSmartMatch } = require('../services/smartMatchService');
const { getPlatformKpis } = require('../services/kpiService');
const { addClient, broadcastEvent } = require('../services/realtimeBus');
const { AMENITIES, ADDONS, CITIES, LOCATIONS } = require('../data/spacesCatalog');

const router = express.Router();

function mapSpaceRow(row) {
  return {
    id: row.id,
    name: row.name,
    providerName: row.provider_name || 'WorkAtlas Partner',
    ownerId: row.owner_id,
    city: row.city || 'Bengaluru',
    tier: row.tier,
    location: row.location,
    address: row.address,
    personsMin: row.persons_min,
    personsMax: row.persons_max,
    areaSqFt: row.area_sq_ft,
    monthlyPrice: row.monthly_price,
    dayPassPrice: row.day_pass_price,
    totalUnits: row.total_units ?? 5,
    availableUnits: row.available_units ?? 3,
    utilizationPct: row.utilization_pct ?? 40,
    rating: Number(row.rating),
    reviewCount: row.review_count,
    availability: row.availability,
    limited: row.limited,
    verified: row.verified !== false,
    workStyle: row.work_style,
    ceilingHeight: row.ceiling_height,
    naturalLight: row.natural_light,
    imageUrl: row.image_url || null,
    palette: row.palette,
    zones: row.zones,
    amenities: row.amenities || [],
    highlights: row.highlights
  };
}

// Server-Sent Events stream for real-time availability updates
router.get('/stream', (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive'
  });
  res.write('event: connected\ndata: {"status":"listening"}\n\n');
  addClient(res);
});

router.get('/meta', async (_req, res) => {
  try {
    const amRes = await query('SELECT id, slug, name, category, description FROM amenities ORDER BY id ASC');
    return res.json({
      amenities: AMENITIES,
      amenityDetails: amRes.rows,
      addons: ADDONS,
      cities: CITIES,
      locations: LOCATIONS
    });
  } catch {
    return res.json({
      amenities: AMENITIES,
      amenityDetails: [],
      addons: ADDONS,
      cities: CITIES,
      locations: LOCATIONS
    });
  }
});

router.get('/', async (req, res, next) => {
  try {
    const {
      city = 'all',
      tier = 'all',
      location = 'all',
      provider = 'all',
      persons = '0',
      minArea = '0',
      maxBudget = '0',
      onlyAvailable = 'false',
      amenities = '',
      search = '',
      sort = 'rating-desc'
    } = req.query;

    const conditions = ['verified = TRUE'];
    const params = [];

    if (city && city !== 'all') {
      params.push(city);
      conditions.push(`city = $${params.length}`);
    }
    if (tier && tier !== 'all') {
      params.push(tier);
      conditions.push(`tier = $${params.length}`);
    }
    if (location && location !== 'all') {
      params.push(location);
      conditions.push(`location = $${params.length}`);
    }
    if (provider && provider !== 'all') {
      params.push(provider);
      conditions.push(`provider_name = $${params.length}`);
    }
    if (onlyAvailable === 'true') {
      conditions.push('available_units > 0');
    }

    const parsedPersons = Number(persons);
    if (parsedPersons > 0) {
      params.push(parsedPersons);
      conditions.push(`persons_max >= $${params.length}`);
    }
    const parsedMinArea = Number(minArea);
    if (parsedMinArea > 0) {
      params.push(parsedMinArea);
      conditions.push(`area_sq_ft >= $${params.length}`);
    }
    const parsedMaxBudget = Number(maxBudget);
    if (parsedMaxBudget > 0 && parsedMaxBudget < 700000) {
      params.push(parsedMaxBudget);
      conditions.push(`monthly_price <= $${params.length}`);
    }

    const requiredAmenities = String(amenities).split(',').map((s) => s.trim()).filter(Boolean);
    if (requiredAmenities.length > 0) {
      params.push(requiredAmenities);
      conditions.push(`amenities @> $${params.length}::text[]`);
    }

    if (search && String(search).trim()) {
      params.push(`%${String(search).trim()}%`);
      const idx = params.length;
      conditions.push(
        `(name ILIKE $${idx} OR provider_name ILIKE $${idx} OR city ILIKE $${idx} OR location ILIKE $${idx} OR address ILIKE $${idx} OR highlights ILIKE $${idx})`
      );
    }

    const sortMap = {
      'price-asc': 'monthly_price ASC',
      'price-desc': 'monthly_price DESC',
      'area-desc': 'area_sq_ft DESC',
      'capacity-desc': 'persons_max DESC',
      'rating-desc': 'rating DESC, review_count DESC'
    };
    const orderBy = sortMap[sort] || sortMap['rating-desc'];

    const sql = `SELECT * FROM spaces WHERE ${conditions.join(' AND ')} ORDER BY ${orderBy}`;
    const result = await query(sql, params);
    const spaces = result.rows.map(mapSpaceRow);
    return res.json({ count: spaces.length, spaces });
  } catch (err) {
    return next(err);
  }
});

router.post('/match', optionalAuth, async (req, res, next) => {
  try {
    const profile = {
      orgType: req.body.orgType || 'startup',
      city: req.body.city || 'any',
      location: req.body.location || 'any',
      persons: Number(req.body.persons) || 1,
      area: Number(req.body.area) || 150,
      budget: Number(req.body.budget) || 3000,
      workStyle: req.body.workStyle || 'any',
      amenities: Array.isArray(req.body.amenities) ? req.body.amenities : [],
      expectations: req.body.expectations || {}
    };

    const result = await query('SELECT * FROM spaces WHERE verified = TRUE');
    const ranked = result.rows
      .map(mapSpaceRow)
      .map((space) => ({
        ...space,
        match: computeSmartMatch(space, profile)
      }))
      .sort((a, b) => b.match.score - a.match.score);

    if (ranked.length > 0) {
      await query(
        `INSERT INTO smart_match_logs (
          user_id, org_type, preferred_location, persons, target_area,
          budget, work_style, required_amenities, top_space_id, top_score
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [
          req.user?.id || null,
          profile.orgType,
          profile.location,
          profile.persons,
          profile.area,
          profile.budget,
          profile.workStyle,
          profile.amenities,
          ranked[0].id,
          ranked[0].match.score
        ]
      ).catch(() => {});
    }

    return res.json({ profile, count: ranked.length, spaces: ranked });
  } catch (err) {
    return next(err);
  }
});

router.post(
  '/',
  requireAuth,
  [
    body('name').trim().isLength({ min: 3, max: 160 }),
    body('providerName').trim().isLength({ min: 2, max: 120 }),
    body('tier').isIn(['individual', 'startup', 'enterprise']),
    body('location').trim().notEmpty(),
    body('address').trim().notEmpty(),
    body('personsMin').isInt({ min: 1 }),
    body('personsMax').isInt({ min: 1 }),
    body('areaSqFt').isInt({ min: 50 }),
    body('monthlyPrice').isInt({ min: 50 }),
    body('totalUnits').isInt({ min: 1 })
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: errors.array()[0].msg });
      }
      if (!isOwnerRole(req.user.role)) {
        return res.status(403).json({ error: 'Only Owners or Admins can publish listings.' });
      }

      const {
        name, providerName, city = 'Bengaluru', tier, location, address, personsMin, personsMax,
        areaSqFt, monthlyPrice, dayPassPrice, totalUnits, workStyle = 'collaborative',
        imageUrl = '/images/companies/foundry.jpg', amenities = [], highlights = 'Turnkey flexible workspace.'
      } = req.body;

      const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32) + '-' + crypto.randomBytes(2).toString('hex');
      const units = Number(totalUnits);

      const inserted = await query(
        `INSERT INTO spaces (
          id, name, provider_name, owner_id, city, tier, location, address, persons_min, persons_max,
          area_sq_ft, monthly_price, day_pass_price, total_units, available_units, utilization_pct,
          rating, review_count, availability, limited, verified, work_style, ceiling_height, natural_light,
          image_url, palette, zones, amenities, highlights
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
          $11, $12, $13, $14, $14, 0,
          5.0, 0, $15, $16, TRUE, $17, '11.5 ft', 'Floor-to-ceiling daylight',
          $18, $19::jsonb, $20::jsonb, $21, $22
        ) RETURNING *`,
        [
          id, name, providerName, req.user.id, city, tier, location, address,
          Number(personsMin), Math.max(Number(personsMin), Number(personsMax)),
          Number(areaSqFt), Number(monthlyPrice),
          Number(dayPassPrice) || Math.round(Number(monthlyPrice) / 14),
          units, `${units} Units Open`, units <= 2, workStyle, imageUrl,
          JSON.stringify({ bg: '#E7ECE8', primary: '#224A3E', accent: '#C85A32' }),
          JSON.stringify(['Primary Work Zone', 'Meeting Room', 'Acoustic Call Booth', 'Pantry Lounge']),
          Array.isArray(amenities) ? amenities : [], highlights
        ]
      );

      const mapped = mapSpaceRow(inserted.rows[0]);
      broadcastEvent('space_created', mapped);
      return res.status(201).json({ space: mapped });
    } catch (err) {
      return next(err);
    }
  }
);

router.put('/:id', requireAuth, async (req, res, next) => {
  try {
    if (!isOwnerRole(req.user.role)) {
      return res.status(403).json({ error: 'Owner or Admin role required.' });
    }
    const { name, monthlyPrice, areaSqFt, personsMax, highlights } = req.body;
    const updated = await query(
      `UPDATE spaces
       SET name = COALESCE($1, name),
           monthly_price = COALESCE($2, monthly_price),
           area_sq_ft = COALESCE($3, area_sq_ft),
           persons_max = COALESCE($4, persons_max),
           highlights = COALESCE($5, highlights)
       WHERE id = $6
       RETURNING *`,
      [name || null, monthlyPrice ? Number(monthlyPrice) : null, areaSqFt ? Number(areaSqFt) : null, personsMax ? Number(personsMax) : null, highlights || null, req.params.id]
    );
    if (updated.rows.length === 0) {
      return res.status(404).json({ error: 'Workspace not found.' });
    }
    return res.json({ space: mapSpaceRow(updated.rows[0]) });
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id/availability', requireAuth, [body('availableUnits').isInt({ min: 0 })], async (req, res, next) => {
  try {
    if (!isOwnerRole(req.user.role)) {
      return res.status(403).json({ error: 'Owner role required.' });
    }
    const spaceRes = await query('SELECT * FROM spaces WHERE id = $1', [req.params.id]);
    if (spaceRes.rows.length === 0) {
      return res.status(404).json({ error: 'Workspace not found.' });
    }

    const row = spaceRes.rows[0];
    const total = Math.max(1, Number(req.body.totalUnits) || row.total_units);
    const avail = Math.min(total, Math.max(0, Number(req.body.availableUnits)));
    const util = Math.round(((total - avail) / total) * 100);
    const label = avail === 0 ? 'Waitlist Only' : avail <= 2 ? `${avail} ${avail === 1 ? 'Unit' : 'Units'} Left` : `${avail} Units Open`;

    const updated = await query(
      `UPDATE spaces
       SET total_units = $1, available_units = $2, utilization_pct = $3,
           availability = $4, limited = $5
       WHERE id = $6
       RETURNING *`,
      [total, avail, util, label, avail <= 2, req.params.id]
    );

    const mapped = mapSpaceRow(updated.rows[0]);
    broadcastEvent('availability', {
      spaceId: mapped.id,
      availableUnits: mapped.availableUnits,
      totalUnits: mapped.totalUnits,
      utilizationPct: mapped.utilizationPct,
      availability: mapped.availability,
      limited: mapped.limited
    });
    return res.json({ space: mapped });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    if (!isOwnerRole(req.user.role)) {
      return res.status(403).json({ error: 'Owner or Admin role required.' });
    }
    const del = await query('DELETE FROM spaces WHERE id = $1 RETURNING id', [req.params.id]);
    if (del.rows.length === 0) {
      return res.status(404).json({ error: 'Workspace not found.' });
    }
    return res.json({ deleted: req.params.id });
  } catch (err) {
    return next(err);
  }
});

router.get('/:id/availability', async (req, res, next) => {
  try {
    const schedules = await query(
      `SELECT id, space_id, schedule_date, time_slot, available_units, status, updated_at
       FROM availability_schedules
       WHERE space_id = $1 AND schedule_date >= CURRENT_DATE
       ORDER BY schedule_date ASC, time_slot ASC
       LIMIT 21`,
      [req.params.id]
    );
    return res.json({
      schedules: schedules.rows.map((r) => ({
        id: r.id,
        spaceId: r.space_id,
        scheduleDate: r.schedule_date,
        timeSlot: r.time_slot,
        availableUnits: r.available_units,
        status: r.status
      }))
    });
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id/schedule', requireAuth, async (req, res, next) => {
  try {
    if (!isOwnerRole(req.user.role)) {
      return res.status(403).json({ error: 'Owner or Admin role required.' });
    }
    const { scheduleId, status } = req.body;
    if (!['available', 'booked'].includes(status)) {
      return res.status(400).json({ error: 'status must be available or booked' });
    }
    const updated = await query(
      `UPDATE availability_schedules
       SET status = $1, available_units = CASE WHEN $1 = 'booked' THEN 0 ELSE 1 END, updated_at = NOW()
       WHERE id = $2 AND space_id = $3
       RETURNING *`,
      [status, scheduleId, req.params.id]
    );
    if (updated.rows.length === 0) {
      return res.status(404).json({ error: 'Schedule slot not found.' });
    }
    return res.json({ schedule: updated.rows[0] });
  } catch (err) {
    return next(err);
  }
});

router.get('/kpis', async (_req, res, next) => {
  try {
    const kpis = await getPlatformKpis();
    return res.json({ kpis });
  } catch (err) {
    return next(err);
  }
});

router.post('/search-log', optionalAuth, async (req, res, next) => {
  try {
    const { searchQuery = '', city = 'all', tier = 'all', persons = 0, maxBudget = 0, resultsCount = 0 } = req.body || {};
    await query(
      `INSERT INTO search_events (user_id, search_query, city, tier, persons, max_budget, results_count)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        req.user?.id || null,
        String(searchQuery).slice(0, 200),
        String(city).slice(0, 80),
        String(tier).slice(0, 24),
        Math.max(0, Number(persons) || 0),
        Math.max(0, Number(maxBudget) || 0),
        Math.max(0, Number(resultsCount) || 0)
      ]
    );
    const kpis = await getPlatformKpis();
    return res.status(201).json({ kpis });
  } catch (err) {
    return next(err);
  }
});

router.post(
  '/:id/reviews',
  optionalAuth,
  [
    body('score').isFloat({ min: 1, max: 5 }),
    body('text').trim().isLength({ min: 4, max: 800 }),
    body('author').optional().trim().isLength({ min: 2, max: 100 }),
    body('role').optional().trim().isLength({ min: 2, max: 100 })
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: 'Please select a star rating and enter your feedback.', details: errors.array() });
      }

      const spaceCheck = await query('SELECT id, name FROM spaces WHERE id = $1', [req.params.id]);
      if (spaceCheck.rows.length === 0) {
        return res.status(404).json({ error: 'Workspace not found.' });
      }

      const author = req.body.author || req.user?.name || 'Verified Member';
      const role = req.body.role || req.user?.job_title || req.user?.company || 'Workspace Member';
      const score = Number(Number(req.body.score).toFixed(1));
      const text = req.body.text.trim();

      const inserted = await query(
        `INSERT INTO reviews (space_id, author, role, score, text)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, author, role, score, text, created_at`,
        [req.params.id, author, role, score, text]
      );

      const agg = await query(
        `SELECT ROUND(AVG(score)::numeric, 1)::float AS avg_rating, COUNT(*)::int AS cnt
         FROM reviews WHERE space_id = $1`,
        [req.params.id]
      );

      const newRating = agg.rows[0]?.avg_rating ?? score;
      const newCount = agg.rows[0]?.cnt ?? 1;

      await query(
        `UPDATE spaces
         SET rating = $1, review_count = GREATEST(review_count, $2)
         WHERE id = $3`,
        [newRating, newCount, req.params.id]
      );

      const kpis = await getPlatformKpis();
      const rev = inserted.rows[0];
      return res.status(201).json({
        review: { ...rev, score: Number(rev.score) },
        space: { id: req.params.id, rating: newRating, reviewCount: newCount },
        kpis
      });
    } catch (err) {
      return next(err);
    }
  }
);

router.get('/:id', async (req, res, next) => {
  try {
    const spaceResult = await query('SELECT * FROM spaces WHERE id = $1', [req.params.id]);
    if (spaceResult.rows.length === 0) {
      return res.status(404).json({ error: 'Workspace not found.' });
    }
    const reviewsResult = await query(
      'SELECT id, author, role, score, text, created_at FROM reviews WHERE space_id = $1 ORDER BY created_at DESC',
      [req.params.id]
    );
    const space = mapSpaceRow(spaceResult.rows[0]);
    space.reviews = reviewsResult.rows.map((r) => ({ ...r, score: Number(r.score) }));
    return res.json({ space });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
