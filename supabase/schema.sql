-- PostgreSQL / Supabase Ready Schema — Stabilimento Balneare Dario Padovani

CREATE TYPE row_zone AS ENUM ('VIP', 'STANDARD', 'RELAX');
CREATE TYPE payment_status AS ENUM ('PAID', 'PENDING', 'CANCELLED');
CREATE TYPE booking_kind AS ENUM ('STANDARD', 'SPLIT_STAY', 'MAINTENANCE');

CREATE TABLE umbrellas (
  id TEXT PRIMARY KEY,
  number INTEGER UNIQUE NOT NULL CHECK (number BETWEEN 1 AND 60),
  code TEXT UNIQUE NOT NULL,
  row_num INTEGER NOT NULL CHECK (row_num BETWEEN 1 AND 5),
  col_num INTEGER NOT NULL CHECK (col_num BETWEEN 1 AND 12),
  zone row_zone NOT NULL,
  zone_label TEXT NOT NULL,
  base_rate_cents INTEGER NOT NULL,
  included_items JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_blocked BOOLEAN NOT NULL DEFAULT FALSE,
  block_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE bookings (
  id TEXT PRIMARY KEY,
  group_code TEXT NOT NULL,
  umbrella_id TEXT NOT NULL REFERENCES umbrellas(id) ON DELETE CASCADE,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  guests INTEGER NOT NULL DEFAULT 2 CHECK (guests BETWEEN 1 AND 8),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL CHECK (end_date >= start_date),
  total_cents INTEGER NOT NULL CHECK (total_cents >= 0),
  payment_status payment_status NOT NULL DEFAULT 'PENDING',
  kind booking_kind NOT NULL DEFAULT 'STANDARD',
  segment_index INTEGER NOT NULL DEFAULT 1,
  segment_total INTEGER NOT NULL DEFAULT 1,
  extras_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  notes TEXT,
  privacy_accepted BOOLEAN NOT NULL DEFAULT TRUE,
  privacy_timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_bookings_umbrella_dates ON bookings (umbrella_id, start_date, end_date);
CREATE INDEX idx_bookings_group_code ON bookings (group_code);
CREATE INDEX idx_bookings_date_range ON bookings (start_date, end_date);
