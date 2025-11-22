# Database Migrations Guide

## Overview

This guide covers how to run database migrations for the Excel Formula Bot application.

---

## Migration Files

Migrations are stored in `supabase/migrations/`:

- `001_initial_schema.sql` - Initial database schema
- `002_add_features.sql` - Additional features (optimistic locking, usage history)

---

## Running Migrations

### Method 1: Supabase Dashboard (Recommended)

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Navigate to **SQL Editor**
4. Click **New Query**
5. Copy the contents of the migration file
6. Paste into the SQL Editor
7. Click **Run** (or press `Cmd/Ctrl + Enter`)
8. Verify the migration completed successfully

### Method 2: Supabase CLI

```bash
# Install Supabase CLI (if not installed)
npm install -g supabase

# Link to your project
supabase link --project-ref your-project-ref

# Run migration
supabase db push
```

### Method 3: Migration Script

```bash
# Make script executable (first time only)
chmod +x scripts/migrate.sh

# Run migration
./scripts/migrate.sh supabase/migrations/001_initial_schema.sql
```

---

## Migration Order

Migrations should be run in order:

1. **001_initial_schema.sql** - Run first (creates base schema)
2. **002_add_features.sql** - Run second (adds features)

**Note:** Migrations are idempotent - safe to run multiple times.

---

## Creating New Migrations

### Step 1: Create Migration File

Create a new file in `supabase/migrations/`:

```bash
touch supabase/migrations/003_your_feature.sql
```

### Step 2: Write Migration

Use this template:

```sql
-- Migration: 003_your_feature.sql
-- Description: Brief description of what this migration does
-- Created: YYYY-MM-DD

-- Your SQL here
-- Make it idempotent (safe to run multiple times)

DO $$ 
BEGIN
  -- Example: Add column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'profiles' AND column_name = 'new_column'
  ) THEN
    ALTER TABLE profiles ADD COLUMN new_column TEXT;
  END IF;
END $$;
```

### Step 3: Test Migration

1. Test on local/staging first
2. Verify migration is idempotent
3. Test rollback (if needed)

### Step 4: Run Migration

Follow the steps in "Running Migrations" above.

---

## Migration Best Practices

### 1. Idempotency

Always make migrations idempotent (safe to run multiple times):

```sql
-- ✅ Good: Checks if column exists
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'profiles' AND column_name = 'new_column'
  ) THEN
    ALTER TABLE profiles ADD COLUMN new_column TEXT;
  END IF;
END $$;

-- ❌ Bad: Will fail if run twice
ALTER TABLE profiles ADD COLUMN new_column TEXT;
```

### 2. Transactions

Wrap migrations in transactions when possible:

```sql
BEGIN;

-- Your migration SQL here

COMMIT;
```

### 3. Backwards Compatibility

Ensure migrations don't break existing functionality:

- Add columns as nullable first
- Add defaults for new required columns
- Test with existing data

### 4. Rollback Planning

Consider rollback procedures:

```sql
-- Migration
ALTER TABLE profiles ADD COLUMN new_column TEXT;

-- Rollback (if needed)
ALTER TABLE profiles DROP COLUMN new_column;
```

---

## Verifying Migrations

### Check Tables

```sql
-- List all tables
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public';

-- Check specific table structure
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'profiles';
```

### Check Functions

```sql
-- List all functions
SELECT routine_name 
FROM information_schema.routines 
WHERE routine_schema = 'public';
```

### Check Policies

```sql
-- List RLS policies
SELECT schemaname, tablename, policyname 
FROM pg_policies 
WHERE schemaname = 'public';
```

---

## Troubleshooting

### Migration Fails

**Error: "relation already exists"**
- Migration is not idempotent
- Add `IF NOT EXISTS` checks

**Error: "column already exists"**
- Column was added in previous migration
- Add existence check

**Error: "permission denied"**
- Check RLS policies
- Verify service role key

### Rollback

If a migration causes issues:

1. **Option 1:** Create a rollback migration
2. **Option 2:** Restore from backup
3. **Option 3:** Manually fix in SQL Editor

---

## Migration Checklist

Before running a migration:

- [ ] Migration is idempotent
- [ ] Tested on staging first
- [ ] Backup database (production)
- [ ] Reviewed SQL for safety
- [ ] Documented changes
- [ ] Rollback plan ready

After running a migration:

- [ ] Verify tables/columns created
- [ ] Test application functionality
- [ ] Check for errors in logs
- [ ] Monitor performance
- [ ] Update documentation

---

## Production Migrations

### Pre-Migration

1. **Backup database**
   - Go to Supabase Dashboard
   - Create manual backup
   - Download backup file

2. **Test on staging**
   - Run migration on staging first
   - Verify everything works
   - Test rollback if needed

3. **Schedule maintenance window** (if needed)
   - Notify users
   - Plan downtime (if required)

### During Migration

1. Run migration in Supabase SQL Editor
2. Monitor for errors
3. Verify migration completed

### Post-Migration

1. Verify application works
2. Check error logs
3. Monitor performance
4. Remove maintenance mode (if enabled)

---

## Common Migrations

### Add Column

```sql
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'profiles' AND column_name = 'new_column'
  ) THEN
    ALTER TABLE profiles ADD COLUMN new_column TEXT;
  END IF;
END $$;
```

### Add Index

```sql
CREATE INDEX IF NOT EXISTS idx_profiles_new_column 
ON profiles(new_column);
```

### Add Constraint

```sql
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE table_name = 'profiles' 
    AND constraint_name = 'profiles_new_check'
  ) THEN
    ALTER TABLE profiles ADD CONSTRAINT profiles_new_check 
      CHECK (new_column IS NOT NULL);
  END IF;
END $$;
```

### Add Function

```sql
CREATE OR REPLACE FUNCTION new_function()
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  -- Function body
END;
$$;
```

---

## Resources

- [Supabase Migrations](https://supabase.com/docs/guides/cli/local-development#database-migrations)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Supabase SQL Editor](https://supabase.com/dashboard/project/_/sql)

---

## Support

For migration issues:
- Check Supabase logs
- Review SQL syntax
- Contact: dev@your-domain.com


