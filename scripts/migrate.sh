#!/bin/bash

# Database Migration Script
# Usage: ./scripts/migrate.sh [migration-file.sql]

set -e

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo "🗄️  Database Migration Script"
echo "=============================="
echo ""

# Check if Supabase CLI is installed
if ! command -v supabase &> /dev/null; then
  echo -e "${YELLOW}⚠️  Supabase CLI not found.${NC}"
  echo "Installing Supabase CLI..."
  npm install -g supabase
fi

# Check if migration file is provided
if [ -z "$1" ]; then
  echo -e "${YELLOW}⚠️  No migration file specified.${NC}"
  echo ""
  echo "Available migrations:"
  ls -1 supabase/migrations/*.sql 2>/dev/null || echo "  No migrations found"
  echo ""
  echo "Usage: ./scripts/migrate.sh [migration-file.sql]"
  echo "Example: ./scripts/migrate.sh supabase/migrations/001_initial_schema.sql"
  exit 1
fi

MIGRATION_FILE="$1"

# Check if file exists
if [ ! -f "$MIGRATION_FILE" ]; then
  echo -e "${RED}❌ Migration file not found: $MIGRATION_FILE${NC}"
  exit 1
fi

echo "📄 Migration file: $MIGRATION_FILE"
echo ""

# Check for Supabase project
if [ -z "$SUPABASE_PROJECT_REF" ]; then
  echo -e "${YELLOW}⚠️  SUPABASE_PROJECT_REF not set.${NC}"
  echo "Please set your Supabase project reference:"
  echo "  export SUPABASE_PROJECT_REF=your-project-ref"
  echo ""
  echo "Or run migrations manually in Supabase SQL Editor:"
  echo "  1. Go to Supabase Dashboard"
  echo "  2. Navigate to SQL Editor"
  echo "  3. Copy contents of $MIGRATION_FILE"
  echo "  4. Execute"
  exit 1
fi

echo "🔗 Connecting to Supabase project: $SUPABASE_PROJECT_REF"
echo ""

# Run migration
echo "🚀 Running migration..."
supabase db push --db-url "postgresql://postgres:[YOUR-PASSWORD]@db.$SUPABASE_PROJECT_REF.supabase.co:5432/postgres" < "$MIGRATION_FILE"

if [ $? -eq 0 ]; then
  echo -e "${GREEN}✅ Migration completed successfully!${NC}"
else
  echo -e "${RED}❌ Migration failed!${NC}"
  echo ""
  echo "To run manually:"
  echo "  1. Go to Supabase Dashboard → SQL Editor"
  echo "  2. Copy contents of $MIGRATION_FILE"
  echo "  3. Execute"
  exit 1
fi


