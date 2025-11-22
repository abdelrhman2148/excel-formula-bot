-- Migration: 002_add_features.sql
-- Description: Add features from Day 1-5 (optimistic locking, usage history)
-- Created: 2024-01-02
-- Note: This migration is idempotent - safe to run multiple times

-- Add version column if it doesn't exist (for optimistic locking)
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'profiles' AND column_name = 'version'
  ) THEN
    ALTER TABLE profiles ADD COLUMN version INTEGER DEFAULT 0 CHECK (version >= 0);
  END IF;
END $$;

-- Ensure usage_history table exists with all columns
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_name = 'usage_history'
  ) THEN
    CREATE TABLE usage_history (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
      input TEXT NOT NULL,
      platform TEXT NOT NULL CHECK (platform IN ('excel', 'google-sheets')),
      complexity TEXT NOT NULL CHECK (complexity IN ('Basic', 'Intermediate', 'Advanced')),
      created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
    );
    
    CREATE INDEX IF NOT EXISTS idx_usage_history_user_id ON usage_history(user_id);
    CREATE INDEX IF NOT EXISTS idx_usage_history_created_at ON usage_history(created_at);
    
    ALTER TABLE usage_history ENABLE ROW LEVEL SECURITY;
    
    CREATE POLICY IF NOT EXISTS "Users can view own usage history"
      ON usage_history FOR SELECT
      USING (auth.uid() = user_id);
  END IF;
END $$;

-- Ensure record_usage function exists
CREATE OR REPLACE FUNCTION record_usage(
  p_user_id UUID,
  p_input TEXT,
  p_platform TEXT,
  p_complexity TEXT
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO usage_history (user_id, input, platform, complexity)
  VALUES (p_user_id, p_input, p_platform, p_complexity)
  ON CONFLICT DO NOTHING;
END;
$$;

-- Add constraint to ensure usage_count is non-negative
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE table_name = 'profiles' 
    AND constraint_name = 'profiles_usage_count_check'
  ) THEN
    ALTER TABLE profiles ADD CONSTRAINT profiles_usage_count_check 
      CHECK (usage_count >= 0);
  END IF;
END $$;

-- Add constraint to ensure version is non-negative
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE table_name = 'profiles' 
    AND constraint_name = 'profiles_version_check'
  ) THEN
    ALTER TABLE profiles ADD CONSTRAINT profiles_version_check 
      CHECK (version >= 0);
  END IF;
END $$;


