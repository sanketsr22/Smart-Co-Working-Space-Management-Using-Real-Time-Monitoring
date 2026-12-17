-- WorkAtlas PostgreSQL Schema

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(120) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  phone VARCHAR(32),
  password_hash TEXT,
  company VARCHAR(160),
  job_title VARCHAR(120),
  team_size INTEGER DEFAULT 1,
  bio TEXT,
  role VARCHAR(32) NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'member', 'owner', 'provider', 'admin')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  avatar_url TEXT,
  saved_preferences JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS oauth_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider VARCHAR(40) NOT NULL,
  provider_user_id VARCHAR(180) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (provider, provider_user_id)
);

CREATE TABLE IF NOT EXISTS spaces (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  provider_name VARCHAR(120) NOT NULL DEFAULT 'WorkAtlas Partner',
  owner_id UUID REFERENCES users(id) ON DELETE SET NULL,
  city VARCHAR(80) NOT NULL DEFAULT 'Bengaluru',
  tier VARCHAR(24) NOT NULL CHECK (tier IN ('individual', 'startup', 'enterprise')),
  location VARCHAR(120) NOT NULL,
  address VARCHAR(200) NOT NULL,
  persons_min INTEGER NOT NULL CHECK (persons_min >= 1),
  persons_max INTEGER NOT NULL CHECK (persons_max >= persons_min),
  area_sq_ft INTEGER NOT NULL CHECK (area_sq_ft > 0),
  monthly_price INTEGER NOT NULL CHECK (monthly_price > 0),
  day_pass_price INTEGER NOT NULL CHECK (day_pass_price > 0),
  total_units INTEGER NOT NULL DEFAULT 5 CHECK (total_units >= 1),
  available_units INTEGER NOT NULL DEFAULT 3 CHECK (available_units >= 0),
  utilization_pct INTEGER NOT NULL DEFAULT 40 CHECK (utilization_pct >= 0 AND utilization_pct <= 100),
  rating NUMERIC(2, 1) NOT NULL DEFAULT 4.8,
  review_count INTEGER NOT NULL DEFAULT 0,
  availability VARCHAR(64) NOT NULL DEFAULT 'Available Now',
  limited BOOLEAN NOT NULL DEFAULT FALSE,
  verified BOOLEAN NOT NULL DEFAULT TRUE,
  work_style VARCHAR(32) NOT NULL CHECK (work_style IN ('focus', 'collaborative', 'executive')),
  ceiling_height VARCHAR(32) NOT NULL,
  natural_light VARCHAR(160) NOT NULL,
  image_url TEXT,
  palette JSONB NOT NULL,
  zones JSONB NOT NULL,
  amenities TEXT[] NOT NULL DEFAULT '{}',
  highlights TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE spaces ADD COLUMN IF NOT EXISTS image_url TEXT;

CREATE INDEX IF NOT EXISTS idx_spaces_city_tier_price ON spaces (city, tier, monthly_price) WHERE verified = TRUE;
CREATE INDEX IF NOT EXISTS idx_spaces_tier ON spaces (tier);
CREATE INDEX IF NOT EXISTS idx_spaces_city ON spaces (city);
CREATE INDEX IF NOT EXISTS idx_spaces_location ON spaces (location);
CREATE INDEX IF NOT EXISTS idx_spaces_provider ON spaces (provider_name);
CREATE INDEX IF NOT EXISTS idx_spaces_persons ON spaces (persons_min, persons_max);
CREATE INDEX IF NOT EXISTS idx_spaces_area ON spaces (area_sq_ft);
CREATE INDEX IF NOT EXISTS idx_spaces_price ON spaces (monthly_price);
CREATE INDEX IF NOT EXISTS idx_spaces_amenities ON spaces USING GIN (amenities);

CREATE TABLE IF NOT EXISTS amenities (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(64) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL UNIQUE,
  category VARCHAR(64) NOT NULL DEFAULT 'Workspace',
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS space_amenities (
  space_id VARCHAR(64) NOT NULL REFERENCES spaces(id) ON DELETE CASCADE,
  amenity_id INTEGER NOT NULL REFERENCES amenities(id) ON DELETE CASCADE,
  included BOOLEAN NOT NULL DEFAULT TRUE,
  notes VARCHAR(160),
  PRIMARY KEY (space_id, amenity_id)
);

CREATE TABLE IF NOT EXISTS reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  space_id VARCHAR(64) NOT NULL REFERENCES spaces(id) ON DELETE CASCADE,
  author VARCHAR(100) NOT NULL,
  role VARCHAR(100) NOT NULL,
  score NUMERIC(2, 1) NOT NULL CHECK (score >= 1 AND score <= 5),
  text TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ref_id VARCHAR(24) NOT NULL UNIQUE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  space_id VARCHAR(64) NOT NULL REFERENCES spaces(id) ON DELETE CASCADE,
  booking_type VARCHAR(20) NOT NULL CHECK (booking_type IN ('booking', 'instant', 'tour', 'inquiry')),
  contact_name VARCHAR(120) NOT NULL,
  contact_email VARCHAR(255) NOT NULL,
  contact_phone VARCHAR(32),
  company VARCHAR(160) NOT NULL DEFAULT 'Independent',
  headcount INTEGER NOT NULL CHECK (headcount >= 1),
  start_date DATE NOT NULL,
  booking_time VARCHAR(48) DEFAULT '09:00 AM - 06:00 PM',
  term VARCHAR(20),
  tour_time VARCHAR(40),
  addons JSONB NOT NULL DEFAULT '[]'::jsonb,
  expectations JSONB NOT NULL DEFAULT '{}'::jsonb,
  provider_response TEXT,
  notes TEXT,
  total_due INTEGER NOT NULL DEFAULT 0,
  status VARCHAR(24) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'declined', 'completed', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE bookings ADD COLUMN IF NOT EXISTS booking_time VARCHAR(48) DEFAULT '09:00 AM - 06:00 PM';

CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings (user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_space ON bookings (space_id);

CREATE TABLE IF NOT EXISTS availability_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  space_id VARCHAR(64) NOT NULL REFERENCES spaces(id) ON DELETE CASCADE,
  schedule_date DATE NOT NULL,
  time_slot VARCHAR(48) NOT NULL,
  available_units INTEGER NOT NULL DEFAULT 1 CHECK (available_units >= 0),
  status VARCHAR(20) NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'booked')),
  booking_id UUID REFERENCES bookings(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (space_id, schedule_date, time_slot)
);

CREATE INDEX IF NOT EXISTS idx_avail_space_date ON availability_schedules (space_id, schedule_date);

CREATE TABLE IF NOT EXISTS inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ref_id VARCHAR(24) NOT NULL UNIQUE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  space_id VARCHAR(64) NOT NULL REFERENCES spaces(id) ON DELETE CASCADE,
  contact_name VARCHAR(120) NOT NULL,
  contact_email VARCHAR(255) NOT NULL,
  contact_phone VARCHAR(32),
  company VARCHAR(160) NOT NULL DEFAULT 'Independent',
  team_size INTEGER NOT NULL DEFAULT 1 CHECK (team_size >= 1),
  preferred_date DATE,
  preferred_time VARCHAR(48),
  expectations JSONB NOT NULL DEFAULT '{}'::jsonb,
  message TEXT NOT NULL,
  owner_reply TEXT,
  status VARCHAR(24) NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'reviewed', 'converted', 'closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_inquiries_user ON inquiries (user_id);
CREATE INDEX IF NOT EXISTS idx_inquiries_space ON inquiries (space_id);

CREATE TABLE IF NOT EXISTS connections_meetings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id UUID REFERENCES users(id) ON DELETE SET NULL,
  requester_name VARCHAR(120) NOT NULL,
  requester_email VARCHAR(255) NOT NULL,
  target_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  target_name VARCHAR(120) NOT NULL,
  space_id VARCHAR(64) REFERENCES spaces(id) ON DELETE SET NULL,
  request_kind VARCHAR(24) NOT NULL CHECK (request_kind IN ('connection', 'meeting')),
  meeting_type VARCHAR(64),
  proposed_date DATE,
  proposed_time VARCHAR(40),
  agenda TEXT NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined', 'completed')),
  response_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  channel VARCHAR(12) NOT NULL CHECK (channel IN ('email', 'sms')),
  recipient VARCHAR(255) NOT NULL,
  event_type VARCHAR(64) NOT NULL,
  subject VARCHAR(200),
  message TEXT NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'sent',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS smart_match_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  org_type VARCHAR(24) NOT NULL,
  preferred_location VARCHAR(120) NOT NULL,
  persons INTEGER NOT NULL,
  target_area INTEGER NOT NULL,
  budget INTEGER NOT NULL,
  work_style VARCHAR(32) NOT NULL,
  required_amenities TEXT[] NOT NULL DEFAULT '{}',
  top_space_id VARCHAR(64) REFERENCES spaces(id) ON DELETE SET NULL,
  top_score INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS search_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  search_query TEXT,
  city VARCHAR(80),
  tier VARCHAR(24),
  persons INTEGER DEFAULT 0,
  max_budget INTEGER DEFAULT 0,
  results_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS support_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_ref VARCHAR(24) NOT NULL UNIQUE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  space_id VARCHAR(64) REFERENCES spaces(id) ON DELETE SET NULL,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(32),
  category VARCHAR(64) NOT NULL DEFAULT 'Booking Support',
  priority VARCHAR(20) NOT NULL DEFAULT 'normal' CHECK (priority IN ('normal', 'urgent')),
  subject VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  resolution_note TEXT,
  status VARCHAR(24) NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_support_user ON support_tickets (user_id);
