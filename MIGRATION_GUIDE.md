# Database Migration Guide - Day 5

This guide walks you through running the database migration in Supabase to enable usage history tracking and data integrity features.

## Prerequisites

- Supabase project created
- Access to Supabase Dashboard
- SQL Editor access

## Step-by-Step Migration

### Step 1: Open Supabase SQL Editor

1. Go to [supabase.com](https://supabase.com) and sign in
2. Select your project
3. Click **SQL Editor** in the left sidebar
4. Click **New query**

### Step 2: Run the Migration

1. Open the file `migration-day-5.sql` in this project
2. Copy the entire contents
3. Paste into Supabase SQL Editor
4. Click **Run** (or press Cmd/Ctrl + Enter)

### Step 3: Verify Migration

After running, verify the migration succeeded:

```sql
-- Check if version column exists
SELECT column_name, data_type, column_default 
FROM information_schema.columns 
WHERE table_name = 'profiles' AND column_name = 'version';

-- Check if usage_history table exists
SELECT table_name 
FROM information_schema.tables 
WHERE table_name = 'usage_history';

-- Check if functions exist
SELECT routine_name 
FROM information_schema.routines 
WHERE routine_name IN ('record_usage', 'increment_usage');
```

**Expected Results:**
- `version` column should exist in `profiles` table
- `usage_history` table should exist
- Both functions should exist

### Step 4: Test the Migration

1. **Test version column:**
```sql
SELECT id, email, usage_count, version 
FROM profiles 
LIMIT 5;
```
All rows should have `version = 0` (or higher if already updated)

2. **Test usage_history table:**
```sql
SELECT COUNT(*) FROM usage_history;
```
Should return 0 (or number of existing records)

3. **Test record_usage function:**
```sql
-- Replace 'your-user-id' with an actual user ID from profiles table
SELECT record_usage(
  'your-user-id'::uuid,
  'test formula',
  'excel',
  'Basic'
);

-- Check if it was recorded
SELECT * FROM usage_history ORDER BY created_at DESC LIMIT 1;
```

## What This Migration Adds

### 1. Version Column
- **Table:** `profiles`
- **Purpose:** Enables optimistic locking to prevent race conditions
- **Default:** 0
- **Constraint:** Must be >= 0

### 2. Usage History Table
- **Purpose:** Tracks every formula generation for analytics
- **Columns:**
  - `id` - Primary key
  - `user_id` - Foreign key to profiles
  - `formula_input` - The user's input (truncated to 500 chars)
  - `platform` - 'excel' or 'google-sheets'
  - `complexity` - 'Basic', 'Intermediate', or 'Advanced'
  - `created_at` - Timestamp

### 3. Enhanced Functions

**`record_usage()`**
- Records formula usage in history
- Non-blocking (won't fail the request if it errors)
- Used automatically after each formula generation

**`increment_usage()` (Enhanced)**
- Now increments version field
- Atomic operation at database level
- Prevents race conditions

## Rollback (If Needed)

If you need to rollback this migration:

```sql
-- Remove usage_history table
DROP TABLE IF EXISTS usage_history CASCADE;

-- Remove version column
ALTER TABLE profiles DROP COLUMN IF EXISTS version;

-- Remove constraint
ALTER TABLE profiles DROP CONSTRAINT IF EXISTS check_version_positive;
ALTER TABLE profiles DROP CONSTRAINT IF EXISTS check_usage_count_positive;

-- Restore original increment_usage function
CREATE OR REPLACE FUNCTION increment_usage(user_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE profiles
  SET usage_count = usage_count + 1
  WHERE id = user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

## Troubleshooting

### Error: "column already exists"
- The migration uses `IF NOT EXISTS` checks, so this is safe
- The migration will skip steps that are already done

### Error: "permission denied"
- Make sure you're using the SQL Editor (has admin permissions)
- Check that you're logged in as project owner

### Error: "relation does not exist"
- Make sure the `profiles` table exists first
- Run the base `supabase-schema.sql` if you haven't already

### Version column shows NULL
- Run: `UPDATE profiles SET version = 0 WHERE version IS NULL;`
- This shouldn't happen with the migration, but if it does, this fixes it

## Post-Migration Testing

After migration, test in your app:

1. **Generate a formula** (as a logged-in user)
2. **Check usage_history table:**
```sql
SELECT * FROM usage_history ORDER BY created_at DESC LIMIT 5;
```
Should show the formula you just generated

3. **Check version increment:**
```sql
SELECT id, usage_count, version FROM profiles WHERE id = 'your-user-id';
```
Version should increment when usage_count increases

## Verification Checklist

- [ ] Migration ran without errors
- [ ] `version` column exists in `profiles` table
- [ ] `usage_history` table exists
- [ ] `record_usage` function exists
- [ ] Enhanced `increment_usage` function exists
- [ ] Test formula generation records in `usage_history`
- [ ] Version increments on usage updates

## Next Steps

After successful migration:

1. ✅ Test formula generation in the app
2. ✅ Verify usage_history is being populated
3. ✅ Check that version increments correctly
4. ✅ Test analytics functions (if you create an admin endpoint)

---

## Quick Reference

**Migration File:** `migration-day-5.sql`

**What it does:**
- Adds `version` column for optimistic locking
- Creates `usage_history` table for analytics
- Updates `increment_usage` to include versioning
- Creates `record_usage` function

**Time to run:** ~30 seconds

**Risk level:** Low (uses IF NOT EXISTS checks)


