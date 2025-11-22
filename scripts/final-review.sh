#!/bin/bash

# Final Review Script
# Comprehensive verification of all features and environment setup

set -e

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Counters
PASSED=0
FAILED=0
WARNINGS=0

echo "🔍 Final Review - Comprehensive Verification"
echo "============================================"
echo ""

# Function to check result
check_result() {
  if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ PASSED${NC}: $1"
    ((PASSED++))
    return 0
  else
    echo -e "${RED}❌ FAILED${NC}: $1"
    ((FAILED++))
    return 1
  fi
}

warn() {
  echo -e "${YELLOW}⚠️  WARNING${NC}: $1"
  ((WARNINGS++))
}

# 1. Environment Variables Check
echo -e "${BLUE}1. Checking Environment Variables...${NC}"

REQUIRED_VARS=(
  "NEXT_PUBLIC_SUPABASE_URL"
  "NEXT_PUBLIC_SUPABASE_ANON_KEY"
  "SUPABASE_SERVICE_ROLE_KEY"
  "OPENAI_API_KEY"
  "NEXT_PUBLIC_APP_URL"
)

MISSING_VARS=()

for var in "${REQUIRED_VARS[@]}"; do
  if [ -z "${!var}" ]; then
    MISSING_VARS+=("$var")
  fi
done

if [ ${#MISSING_VARS[@]} -eq 0 ]; then
  check_result "All required environment variables are set"
else
  echo -e "${RED}❌ FAILED${NC}: Missing environment variables:"
  for var in "${MISSING_VARS[@]}"; do
    echo "  - $var"
  done
  ((FAILED++))
fi

# Check for placeholder values
if [[ "$NEXT_PUBLIC_SUPABASE_URL" == *"your-"* ]] || [[ "$NEXT_PUBLIC_SUPABASE_URL" == *"xxx"* ]]; then
  warn "NEXT_PUBLIC_SUPABASE_URL appears to be a placeholder"
fi

if [[ "$OPENAI_API_KEY" == *"your-"* ]] || [[ "$OPENAI_API_KEY" == *"sk-dummy"* ]]; then
  warn "OPENAI_API_KEY appears to be a placeholder"
fi

echo ""

# 2. TypeScript Check
echo -e "${BLUE}2. Running TypeScript Check...${NC}"
if npx tsc --noEmit 2>&1 | grep -q "error"; then
  echo -e "${RED}❌ FAILED${NC}: TypeScript errors found"
  npx tsc --noEmit 2>&1 | grep "error" | head -5
  ((FAILED++))
else
  check_result "TypeScript check passed (no errors)"
fi
echo ""

# 3. Linting Check
echo -e "${BLUE}3. Running Linter...${NC}"
if npm run lint 2>&1 | grep -q "error"; then
  echo -e "${RED}❌ FAILED${NC}: Linting errors found"
  npm run lint 2>&1 | grep "error" | head -5
  ((FAILED++))
else
  check_result "Linting passed"
fi
echo ""

# 4. Build Check
echo -e "${BLUE}4. Testing Build...${NC}"
if npm run build > /dev/null 2>&1; then
  check_result "Build successful"
else
  echo -e "${RED}❌ FAILED${NC}: Build failed"
  npm run build 2>&1 | tail -10
  ((FAILED++))
fi
echo ""

# 5. Test Suite
echo -e "${BLUE}5. Running Test Suite...${NC}"
if npm test -- --passWithNoTests 2>&1 | grep -q "FAIL"; then
  echo -e "${RED}❌ FAILED${NC}: Some tests failed"
  npm test -- --passWithNoTests 2>&1 | grep -A 5 "FAIL"
  ((FAILED++))
else
  check_result "All tests passed"
fi
echo ""

# 6. Check for 'any' types
echo -e "${BLUE}6. Checking for 'any' types...${NC}"
ANY_COUNT=$(grep -r ":\s*any" --include="*.ts" --include="*.tsx" lib/ app/ components/ 2>/dev/null | grep -v "node_modules" | wc -l | tr -d ' ')
if [ "$ANY_COUNT" -eq 0 ]; then
  check_result "No 'any' types found (0 remaining)"
else
  warn "Found $ANY_COUNT 'any' types (should be 0)"
fi
echo ""

# 7. Check Documentation
echo -e "${BLUE}7. Verifying Documentation...${NC}"
DOCS=(
  "README.md"
  "docs/API.md"
  "docs/ARCHITECTURE.md"
  "docs/DEPLOYMENT.md"
  "docs/RUNBOOK.md"
  "docs/LAUNCH_CHECKLIST.md"
)

MISSING_DOCS=()
for doc in "${DOCS[@]}"; do
  if [ ! -f "$doc" ]; then
    MISSING_DOCS+=("$doc")
  fi
done

if [ ${#MISSING_DOCS[@]} -eq 0 ]; then
  check_result "All documentation files present"
else
  echo -e "${RED}❌ FAILED${NC}: Missing documentation files:"
  for doc in "${MISSING_DOCS[@]}"; do
    echo "  - $doc"
  done
  ((FAILED++))
fi
echo ""

# 8. Check Database Migrations
echo -e "${BLUE}8. Verifying Database Migrations...${NC}"
if [ -d "supabase/migrations" ] && [ "$(ls -A supabase/migrations/*.sql 2>/dev/null | wc -l)" -gt 0 ]; then
  check_result "Database migrations present"
else
  warn "No database migrations found"
fi
echo ""

# 9. Check CI/CD Workflows
echo -e "${BLUE}9. Verifying CI/CD Workflows...${NC}"
WORKFLOWS=(
  ".github/workflows/ci.yml"
  ".github/workflows/deploy.yml"
  ".github/workflows/test.yml"
)

MISSING_WORKFLOWS=()
for workflow in "${WORKFLOWS[@]}"; do
  if [ ! -f "$workflow" ]; then
    MISSING_WORKFLOWS+=("$workflow")
  fi
done

if [ ${#MISSING_WORKFLOWS[@]} -eq 0 ]; then
  check_result "All CI/CD workflows present"
else
  warn "Missing CI/CD workflows: ${MISSING_WORKFLOWS[*]}"
fi
echo ""

# 10. Check Legal Pages
echo -e "${BLUE}10. Verifying Legal Pages...${NC}"
if [ -f "app/privacy/page.tsx" ] && [ -f "app/terms/page.tsx" ]; then
  check_result "Legal pages present"
else
  warn "Legal pages missing"
fi
echo ""

# 11. Check SEO Files
echo -e "${BLUE}11. Verifying SEO Files...${NC}"
if [ -f "app/sitemap.ts" ] && [ -f "app/robots.ts" ]; then
  check_result "SEO files present"
else
  warn "SEO files missing"
fi
echo ""

# 12. Check for Environment Files
echo -e "${BLUE}12. Verifying Environment Templates...${NC}"
if [ -f ".env.staging.example" ] && [ -f ".env.production.example" ]; then
  check_result "Environment templates present"
else
  warn "Environment templates missing"
fi
echo ""

# Summary
echo ""
echo "============================================"
echo -e "${BLUE}📊 Summary${NC}"
echo "============================================"
echo -e "${GREEN}✅ Passed:${NC} $PASSED"
echo -e "${RED}❌ Failed:${NC} $FAILED"
echo -e "${YELLOW}⚠️  Warnings:${NC} $WARNINGS"
echo ""

if [ $FAILED -eq 0 ]; then
  if [ $WARNINGS -eq 0 ]; then
    echo -e "${GREEN}🎉 All checks passed! Ready for launch! 🚀${NC}"
    exit 0
  else
    echo -e "${YELLOW}⚠️  All critical checks passed, but there are warnings. Review before launch.${NC}"
    exit 0
  fi
else
  echo -e "${RED}❌ Some checks failed. Please fix issues before launch.${NC}"
  exit 1
fi


