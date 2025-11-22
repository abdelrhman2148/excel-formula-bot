-- Migration: Day 5 - Data Integrity & Usage History (Safe Version)
-- This version only adds NEW features, doesn't recreate existing ones
-- Run this in Supabase SQL Editor

-- Step 1: Add version column to profiles table (if it doesn't exist)
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'profiles' AND column_name = 'version'
  ) THEN
    ALTER TABLE profiles ADD COLUMN version INTEGER DEFAULT 0;
    ALTER TABLE profiles ADD CONSTRAINT check_version_positive CHECK (version >= 0);
    -- Update existing rows to have version 0
    UPDATE profiles SET version = 0 WHERE version IS NULL;
    RAISE NOTICE '✅ Added version column to profiles table';
  ELSE
    RAISE NOTICE 'ℹ️  Version column already exists';
  END IF;
END $$;

-- Step 2: Add usage_count constraint (if it doesn't exist)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE table_name = 'profiles' AND constraint_name = 'check_usage_count_positive'
  ) THEN
    ALTER TABLE profiles ADD CONSTRAINT check_usage_count_positive CHECK (usage_count >= 0);
    RAISE NOTICE '✅ Added usage_count constraint';
  ELSE
    RAISE NOTICE 'ℹ️  Usage_count constraint already exists';
  END IF;
END $$;

-- Step 3: Create usage_history table (if it doesn't exist)
CREATE TABLE IF NOT EXISTS usage_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  formula_input TEXT,
  platform TEXT CHECK (platform IN ('excel', 'google-sheets')),
  complexity TEXT CHECK (complexity IN ('Basic', 'Intermediate', 'Advanced')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Step 4: Create indexes for usage_history (if they don't exist)
CREATE INDEX IF NOT EXISTS usage_history_user_id_idx ON usage_history(user_id);
CREATE INDEX IF NOT EXISTS usage_history_created_at_idx ON usage_history(created_at);
CREATE INDEX IF NOT EXISTS usage_history_platform_idx ON usage_history(platform);

-- Step 5: Create record_usage function (will replace if exists)
CREATE OR REPLACE FUNCTION record_usage(
  p_user_id UUID,
  p_formula_input TEXT,
  p_platform TEXT,
  p_complexity TEXT
)
RETURNS void AS $$
BEGIN
  INSERT INTO usage_history (user_id, formula_input, platform, complexity)
  VALUES (p_user_id, p_formula_input, p_platform, p_complexity);
EXCEPTION
  WHEN OTHERS THEN
    -- Log error but don't fail (non-critical operation)
    RAISE WARNING 'Failed to record usage: %', SQLERRM;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Step 6: Update increment_usage function with versioning (will replace if exists)
CREATE OR REPLACE FUNCTION increment_usage(user_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE profiles
  SET 
    usage_count = usage_count + 1,
    version = COALESCE(version, 0) + 1,
    updated_at = NOW()
  WHERE id = user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Step 7: Grant necessary permissions (idempotent)
GRANT SELECT, INSERT ON usage_history TO authenticated;
GRANT EXECUTE ON FUNCTION record_usage TO authenticated;
GRANT EXECUTE ON FUNCTION increment_usage TO authenticated;

-- Step 8: Enable RLS on usage_history (idempotent)
ALTER TABLE usage_history ENABLE ROW LEVEL SECURITY;

-- Step 9: Create RLS policy for usage_history (only if it doesn't exist)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
    AND tablename = 'usage_history' 
    AND policyname = 'Users can view own usage history'
  ) THEN
    CREATE POLICY "Users can view own usage history"
      ON usage_history
      FOR SELECT
      USING (auth.uid() = user_id);
    RAISE NOTICE '✅ Created usage_history RLS policy';
  ELSE
    RAISE NOTICE 'ℹ️  Usage_history RLS policy already exists';
  END IF;
END $$;

-- Verification: Check what was created
DO $$
DECLARE
  version_exists BOOLEAN;
  usage_history_exists BOOLEAN;
  record_usage_exists BOOLEAN;
  increment_usage_exists BOOLEAN;
BEGIN
  -- Check version column
  SELECT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'profiles' AND column_name = 'version'
  ) INTO version_exists;
  
  -- Check usage_history table
  SELECT EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_name = 'usage_history'
  ) INTO usage_history_exists;
  
  -- Check functions
  SELECT EXISTS (
    SELECT 1 FROM information_schema.routines 
    WHERE routine_name = 'record_usage'
  ) INTO record_usage_exists;
  
  SELECT EXISTS (
    SELECT 1 FROM information_schema.routines 
    WHERE routine_name = 'increment_usage'
  ) INTO increment_usage_exists;
  
  RAISE NOTICE '========================================';
  RAISE NOTICE 'Migration Verification:';
  RAISE NOTICE '========================================';
  RAISE NOTICE 'Version column: %', CASE WHEN version_exists THEN '✅ EXISTS' ELSE '❌ MISSING' END;
  RAISE NOTICE 'Usage_history table: %', CASE WHEN usage_history_exists THEN '✅ EXISTS' ELSE '❌ MISSING' END;
  RAISE NOTICE 'record_usage function: %', CASE WHEN record_usage_exists THEN '✅ EXISTS' ELSE '❌ MISSING' END;
  RAISE NOTICE 'increment_usage function: %', CASE WHEN increment_usage_exists THEN '✅ EXISTS' ELSE '❌ MISSING' END;
  RAISE NOTICE '========================================';
END $$;


