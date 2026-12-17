require('dotenv').config();
const bcrypt = require('bcryptjs');
const { pool } = require('./pool');
const migrate = require('./migrate');
const { SPACES, AMENITIES } = require('../data/spacesCatalog');

const AMENITY_CATALOG = [
  { name: 'High-Speed Fiber Wi-Fi', category: 'Connectivity', description: 'Dual-ISP symmetrical fiber broadband' },
  { name: 'Meeting Rooms', category: 'Collaboration', description: 'Glass boardrooms & AV huddle rooms' },
  { name: '24/7 Access', category: 'Security', description: 'Biometric & RFID keycard round-the-clock entry' },
  { name: 'Ergonomic Seating', category: 'Workspace', description: 'Lumbar-support chairs & spacious desks' },
  { name: 'Filter Coffee & Chai Pantry', category: 'Hospitality', description: 'Fresh filter coffee, masala chai & pantry' },
  { name: 'Acoustic Phone Booths', category: 'Workspace', description: 'Soundproof call & video pods' },
  { name: 'Dedicated Parking', category: 'Transit', description: 'Reserved 2-wheeler & 4-wheeler basement bays' },
  { name: 'Event & Demo Space', category: 'Collaboration', description: 'Townhall & workshop amphitheater access' },
  { name: 'Enterprise VLAN & IT Support', category: 'Connectivity', description: 'Dedicated VLAN, static IP & on-site IT SLA' },
  { name: 'Printing & Scanning', category: 'Workspace', description: 'Cloud multi-function printers & scanners' },
  { name: 'Pet-Friendly', category: 'Culture', description: 'Welcoming pet-friendly studio zones' },
  { name: 'Wellness & Showers', category: 'Wellness', description: 'Lockers, shower suites & wellness rooms' }
];

async function seed() {
  await migrate();

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const demoPasswordHash = await bcrypt.hash('DemoPass123!', 10);

    const userRes = await client.query(
      `INSERT INTO users (name, email, phone, password_hash, company, job_title, team_size, bio, role)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT (email) DO UPDATE SET role = 'user'
       RETURNING id`,
      [
        'Sanket Rathod',
        '40sanketrathod@gmail.com',
        '+91 98201 11001',
        demoPasswordHash,
        'TechnoSpark India',
        'Head of Operations',
        12,
        'Scaling a 12-person product and engineering team in Bengaluru.',
        'user'
      ]
    );
    const demoUserId = userRes.rows[0]?.id || null;

    const managerRes = await client.query(
      `INSERT INTO users (name, email, phone, password_hash, company, job_title, team_size, bio, role)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT (email) DO UPDATE SET role = 'owner'
       RETURNING id`,
      [
        'Kavya Nair',
        'kavya@workatlas.in',
        '+91 98201 22002',
        demoPasswordHash,
        'Foundry Collective India',
        'Community & Space Director',
        8,
        'Managing startup and enterprise suites across Bengaluru and Hyderabad.',
        'owner'
      ]
    );
    const managerId = managerRes.rows[0]?.id || null;

    await client.query(
      `INSERT INTO users (name, email, phone, password_hash, company, job_title, team_size, bio, role)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT (email) DO UPDATE SET role = 'admin'`,
      [
        'Vikram Deshmukh',
        'admin@workatlas.in',
        '+91 98201 99999',
        demoPasswordHash,
        'WorkAtlas India',
        'Platform Administrator',
        5,
        'Overseeing space verification, user governance, and notification SLAs across India.',
        'admin'
      ]
    );

    const amenityIdByName = new Map();
    for (const am of AMENITY_CATALOG) {
      const slug = am.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const amRes = await client.query(
        `INSERT INTO amenities (slug, name, category, description)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (name) DO UPDATE SET category = EXCLUDED.category, description = EXCLUDED.description
         RETURNING id`,
        [slug, am.name, am.category, am.description]
      );
      amenityIdByName.set(am.name, amRes.rows[0].id);
    }

    const scheduleSlots = ['09:00 AM - 01:00 PM', '02:00 PM - 06:00 PM', 'Full Day (09:00 AM - 06:00 PM)'];

    for (const space of SPACES) {
      await client.query(
        `INSERT INTO spaces (
          id, name, provider_name, owner_id, city, tier, location, address, persons_min, persons_max,
          area_sq_ft, monthly_price, day_pass_price, total_units, available_units, utilization_pct,
          rating, review_count, availability, limited, verified, work_style, ceiling_height, natural_light,
          image_url, palette, zones, amenities, highlights
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
          $11, $12, $13, $14, $15, $16,
          $17, $18, $19, $20, TRUE, $21, $22, $23,
          $24, $25::jsonb, $26::jsonb, $27, $28
        )
        ON CONFLICT (id) DO UPDATE SET
          name = EXCLUDED.name,
          provider_name = EXCLUDED.provider_name,
          city = EXCLUDED.city,
          tier = EXCLUDED.tier,
          location = EXCLUDED.location,
          address = EXCLUDED.address,
          persons_min = EXCLUDED.persons_min,
          persons_max = EXCLUDED.persons_max,
          area_sq_ft = EXCLUDED.area_sq_ft,
          monthly_price = EXCLUDED.monthly_price,
          day_pass_price = EXCLUDED.day_pass_price,
          total_units = EXCLUDED.total_units,
          available_units = EXCLUDED.available_units,
          utilization_pct = EXCLUDED.utilization_pct,
          rating = EXCLUDED.rating,
          review_count = EXCLUDED.review_count,
          availability = EXCLUDED.availability,
          limited = EXCLUDED.limited,
          work_style = EXCLUDED.work_style,
          ceiling_height = EXCLUDED.ceiling_height,
          natural_light = EXCLUDED.natural_light,
          image_url = EXCLUDED.image_url,
          palette = EXCLUDED.palette,
          zones = EXCLUDED.zones,
          amenities = EXCLUDED.amenities,
          highlights = EXCLUDED.highlights`,
        [
          space.id,
          space.name,
          space.providerName,
          managerId,
          space.city || 'Bengaluru',
          space.tier,
          space.location,
          space.address,
          space.personsMin,
          space.personsMax,
          space.areaSqFt,
          space.monthlyPrice,
          space.dayPassPrice,
          space.totalUnits,
          space.availableUnits,
          space.utilizationPct,
          space.rating,
          space.reviewCount,
          space.availability,
          space.limited,
          space.workStyle,
          space.ceilingHeight,
          space.naturalLight,
          space.imageUrl || null,
          JSON.stringify(space.palette),
          JSON.stringify(space.zones),
          space.amenities,
          space.highlights
        ]
      );

      await client.query('DELETE FROM reviews WHERE space_id = $1', [space.id]);
      for (const review of space.reviews) {
        await client.query(
          `INSERT INTO reviews (space_id, author, role, score, text)
           VALUES ($1, $2, $3, $4, $5)`,
          [space.id, review.author, review.role, review.score, review.text]
        );
      }

      await client.query('DELETE FROM space_amenities WHERE space_id = $1', [space.id]);
      for (const amName of space.amenities) {
        const amId = amenityIdByName.get(amName);
        if (amId) {
          await client.query(
            `INSERT INTO space_amenities (space_id, amenity_id, included)
             VALUES ($1, $2, TRUE) ON CONFLICT DO NOTHING`,
            [space.id, amId]
          );
        }
      }

      for (let d = 0; d < 5; d++) {
        for (let sIdx = 0; sIdx < scheduleSlots.length; sIdx++) {
          const isBooked = space.limited && d === 0 && sIdx === 0;
          await client.query(
            `INSERT INTO availability_schedules (
              space_id, schedule_date, time_slot, available_units, status
            ) VALUES (
              $1, CURRENT_DATE + ($2 || ' days')::interval, $3, $4, $5
            ) ON CONFLICT (space_id, schedule_date, time_slot) DO NOTHING`,
            [space.id, d, scheduleSlots[sIdx], isBooked ? 0 : space.availableUnits, isBooked ? 'booked' : 'available']
          );
        }
      }
    }

    await client.query(
      `INSERT INTO bookings (
        ref_id, space_id, booking_type, contact_name, contact_email, contact_phone, company,
        headcount, start_date, booking_time, term, addons, expectations, provider_response, total_due, status
      ) VALUES (
        'WA-SEED01', 'foundry-suite-5', 'booking', 'Samira Patel', 'samira@orbitai.dev', '+91 98201 33003',
        'Orbit AI India', 12, CURRENT_DATE + INTERVAL '5 days', 'Full Day (09:00 AM - 06:00 PM)', '6m',
        '["vlan"]'::jsonb,
        '{"layoutPreference":"Open cluster + 1 whiteboard wall","networkNeeds":"Dedicated static IP & VLAN","accessHours":"24/7 keycard access","customNotes":"Need 2 monitors per workstation if available."}'::jsonb,
        'Confirmed! Your static IP block is reserved and 12 dual-arm mounts are staged for Day 1.',
        90640,
        'confirmed'
      )
      ON CONFLICT (ref_id) DO UPDATE SET user_id = NULL, contact_email = 'samira@orbitai.dev'`
    );

    await client.query(
      `INSERT INTO bookings (
        ref_id, user_id, space_id, booking_type, contact_name, contact_email, contact_phone, company,
        headcount, start_date, booking_time, term, addons, expectations, provider_response, total_due, status
      ) VALUES (
        'WA-SEED02', $1, 'solis-pod-1', 'booking', 'Sanket Rathod', '40sanketrathod@gmail.com', '+91 98201 11001',
        'TechnoSpark India', 2, CURRENT_DATE - INTERVAL '2 days', 'Full Day (09:00 AM - 06:00 PM)', '1m',
        '[]'::jsonb,
        '{"layoutPreference":"Quiet focus pod","networkNeeds":"High-speed fiber","accessHours":"24/7 keycard access"}'::jsonb,
        'Completed cleanly. Keycard access checked out.',
        11500,
        'completed'
      )
      ON CONFLICT (ref_id) DO NOTHING`,
      [demoUserId]
    );

    await client.query(
      `INSERT INTO bookings (
        ref_id, space_id, booking_type, contact_name, contact_email, contact_phone, company,
        headcount, start_date, booking_time, term, addons, expectations, provider_response, total_due, status
      ) VALUES (
        'WA-SEED03', 'northgate-baner-21', 'booking', 'Meera Deshpande', 'meera@finstack.in', '+91 98201 55005',
        'FinStack Pune', 45, CURRENT_DATE - INTERVAL '1 day', 'Full Day (09:00 AM - 06:00 PM)', '12m',
        '["parking","vlan"]'::jsonb,
        '{"layoutPreference":"Agile team cluster","networkNeeds":"Private VLAN","accessHours":"24/7 keycard access"}'::jsonb,
        'Onboarding completed for all 45 team members.',
        282500,
        'completed'
      )
      ON CONFLICT (ref_id) DO NOTHING`
    );

    await client.query(
      `INSERT INTO smart_match_logs (
        user_id, org_type, preferred_location, persons, target_area,
        budget, work_style, required_amenities, top_space_id, top_score
      )
      SELECT $1, v.org_type, v.preferred_location, v.persons, v.target_area, v.budget, v.work_style, v.amenities, v.top_space_id, v.top_score
      FROM (VALUES
        ('individual', 'Koramangala Tech Hub, Bengaluru', 1, 140, 12000, 'focus', ARRAY['High-Speed Fiber Wi-Fi','24/7 Access'], 'solis-pod-1', 94),
        ('startup', 'HITEC City, Hyderabad', 12, 1400, 95000, 'collaborative', ARRAY['High-Speed Fiber Wi-Fi','Meeting Rooms'], 'foundry-suite-5', 91),
        ('enterprise', 'Bandra-Kurla Complex (BKC), Mumbai', 60, 6500, 600000, 'executive', ARRAY['Enterprise VLAN & IT Support'], 'sovereign-10', 89),
        ('startup', 'Baner IT Park, Pune', 10, 1200, 80000, 'focus', ARRAY['High-Speed Fiber Wi-Fi','Dedicated Parking'], 'quietcraft-6', 88),
        ('individual', 'Cyber Hub, Gurugram (Delhi NCR)', 1, 155, 13000, 'focus', ARRAY['High-Speed Fiber Wi-Fi','Wellness & Showers'], 'verve-studio-14', 92),
        ('enterprise', 'Indiranagar 100ft Rd, Bengaluru', 42, 4600, 350000, 'collaborative', ARRAY['Meeting Rooms','Event & Demo Space'], 'nexus-grid-9', 87)
      ) AS v(org_type, preferred_location, persons, target_area, budget, work_style, amenities, top_space_id, top_score)
      WHERE NOT EXISTS (SELECT 1 FROM smart_match_logs)`,
      [demoUserId]
    );

    await client.query(
      `INSERT INTO search_events (user_id, search_query, city, tier, persons, max_budget, results_count)
      SELECT $1, v.q, v.city, v.tier, v.persons, v.budget, v.cnt
      FROM (VALUES
        ('Koramangala', 'Bengaluru', 'individual', 1, 15000, 3),
        ('HITEC City', 'Hyderabad', 'startup', 12, 100000, 2),
        ('BKC', 'Mumbai', 'enterprise', 60, 600000, 2),
        ('Baner', 'Pune', 'startup', 6, 60000, 3),
        ('Indiranagar', 'Bengaluru', 'startup', 15, 120000, 2),
        ('Cyber Hub', 'Delhi NCR', 'individual', 2, 15000, 2),
        ('Lower Parel', 'Mumbai', 'startup', 18, 160000, 2),
        ('Connaught Place', 'Delhi NCR', 'enterprise', 80, 550000, 2),
        ('Pune', 'Pune', 'enterprise', 50, 350000, 1),
        ('Bengaluru', 'Bengaluru', 'all', 10, 90000, 5),
        ('Hyderabad', 'Hyderabad', 'individual', 1, 12000, 1),
        ('Mumbai', 'Mumbai', 'all', 20, 180000, 4)
      ) AS v(q, city, tier, persons, budget, cnt)
      WHERE NOT EXISTS (SELECT 1 FROM search_events)`,
      [demoUserId]
    );

    await client.query(
      `INSERT INTO inquiries (
        ref_id, space_id, contact_name, contact_email, contact_phone, company,
        team_size, preferred_date, preferred_time, message, status
      ) VALUES (
        'INQ-SEED01', 'nexus-grid-9', 'Rohan Kulkarni', 'rohan@cloudscale.in', '+91 98201 44004',
        'CloudScale Systems', 35, CURRENT_DATE + INTERVAL '7 days', '11:00 AM',
        'Looking for a 35-seat Bengaluru wing with dedicated server closet and 24/7 biometric entry.',
        'open'
      )
      ON CONFLICT (ref_id) DO NOTHING`
    );

    await client.query(
      `INSERT INTO connections_meetings (
        requester_id, requester_name, requester_email, target_user_id, target_name,
        space_id, request_kind, meeting_type, proposed_date, proposed_time, agenda, status
      )
      SELECT $1, 'Sanket Rathod', '40sanketrathod@gmail.com', $2, 'Kavya Nair (Foundry Collective India)',
             'foundry-suite-5', 'meeting', 'Team Walkthrough & Network SLA',
             CURRENT_DATE + INTERVAL '3 days', '11:00 AM',
             'Review VLAN rack placement and acoustic booth availability for 12 engineers.', 'pending'
      WHERE NOT EXISTS (SELECT 1 FROM connections_meetings WHERE requester_email = '40sanketrathod@gmail.com')`,
      [demoUserId, managerId]
    );

    await client.query(
      `INSERT INTO support_tickets (
        ticket_ref, user_id, space_id, name, email, phone, category, priority,
        subject, message, resolution_note, status
      ) VALUES (
        'CC-SEED01', $1, 'solis-pod-1', 'Sanket Rathod', '40sanketrathod@gmail.com', '+91 98201 11001',
        'Booking Support', 'normal',
        'Extra monitor stand request for day pass',
        'Hi Care team, can we request an HDMI adapter at Koramangala Focus Pod reception?',
        'Confirmed with Koramangala front desk — USB-C to HDMI adapter is reserved under your name.',
        'resolved'
      )
      ON CONFLICT (ticket_ref) DO NOTHING`,
      [demoUserId]
    );

    await client.query('COMMIT');
    console.log(
      `Seeded ${SPACES.length} workspaces and accounts: 40sanketrathod@gmail.com (user), kavya@workatlas.in (owner), admin@workatlas.in (admin).`
    );
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

if (require.main === module) {
  seed()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}

module.exports = seed;
