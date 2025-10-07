-- This file contains the SQL migration script for setting up the Alert Management System database
-- Run this manually if you need to set up the database outside of Prisma migrations

-- Create enums
DO $$ BEGIN
  CREATE TYPE severity AS ENUM ('INFO', 'WARNING', 'CRITICAL');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE delivery_type AS ENUM ('IN_APP', 'EMAIL', 'SMS');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE visibility_scope AS ENUM ('ORGANIZATION', 'TEAM', 'USER');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE alert_status AS ENUM ('ACTIVE', 'EXPIRED', 'ARCHIVED');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Create teams table
CREATE TABLE IF NOT EXISTS teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  team_id UUID REFERENCES teams(id) ON DELETE SET NULL,
  is_admin BOOLEAN DEFAULT false NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Create alerts table
CREATE TABLE IF NOT EXISTS alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  severity severity NOT NULL,
  delivery_type delivery_type DEFAULT 'IN_APP' NOT NULL,
  reminder_frequency INTEGER DEFAULT 120 NOT NULL,
  start_time TIMESTAMPTZ NOT NULL,
  expiry_time TIMESTAMPTZ,
  status alert_status DEFAULT 'ACTIVE' NOT NULL,
  created_by_id UUID REFERENCES users(id) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_alerts_status_times ON alerts(status, start_time, expiry_time);

-- Create organization_alerts table
CREATE TABLE IF NOT EXISTS organization_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  alert_id UUID UNIQUE REFERENCES alerts(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Create team_alerts table
CREATE TABLE IF NOT EXISTS team_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  alert_id UUID REFERENCES alerts(id) ON DELETE CASCADE NOT NULL,
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  UNIQUE(alert_id, team_id)
);

-- Create user_alerts table
CREATE TABLE IF NOT EXISTS user_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  alert_id UUID REFERENCES alerts(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  UNIQUE(alert_id, user_id)
);

-- Create user_alert_preferences table
CREATE TABLE IF NOT EXISTS user_alert_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  alert_id UUID REFERENCES alerts(id) ON DELETE CASCADE NOT NULL,
  is_read BOOLEAN DEFAULT false NOT NULL,
  is_snoozed BOOLEAN DEFAULT false NOT NULL,
  snooze_until TIMESTAMPTZ,
  last_reminder_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  UNIQUE(user_id, alert_id)
);

CREATE INDEX IF NOT EXISTS idx_user_alert_prefs_snooze ON user_alert_preferences(is_snoozed, snooze_until);

-- Create notification_deliveries table
CREATE TABLE IF NOT EXISTS notification_deliveries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  alert_id UUID REFERENCES alerts(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  delivery_type delivery_type NOT NULL,
  delivered_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  success BOOLEAN DEFAULT true NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_notification_deliveries_alert_user ON notification_deliveries(alert_id, user_id, delivered_at);

-- Note: RLS policies have been omitted as they require Supabase auth
-- If using Supabase, apply the RLS policies from the migration file
