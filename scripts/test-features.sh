#!/bin/bash

# Feature Testing Script
# Tests core functionality of the application

set -e

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

BASE_URL="${NEXT_PUBLIC_APP_URL:-http://localhost:3000}"

echo "🧪 Feature Testing"
echo "=================="
echo "Base URL: $BASE_URL"
echo ""

# Check if server is running
echo -e "${BLUE}Checking if server is running...${NC}"
if curl -s -f "$BASE_URL/api/health" > /dev/null 2>&1; then
  echo -e "${GREEN}✅ Server is running${NC}"
else
  echo -e "${RED}❌ Server is not running. Please start the dev server first:${NC}"
  echo "  npm run dev"
  exit 1
fi
echo ""

# Test Health Endpoint
echo -e "${BLUE}1. Testing Health Endpoint...${NC}"
HEALTH_RESPONSE=$(curl -s "$BASE_URL/api/health")
if echo "$HEALTH_RESPONSE" | grep -q "status"; then
  echo -e "${GREEN}✅ Health endpoint working${NC}"
  echo "Response: $HEALTH_RESPONSE"
else
  echo -e "${RED}❌ Health endpoint failed${NC}"
fi
echo ""

# Test Ready Endpoint
echo -e "${BLUE}2. Testing Ready Endpoint...${NC}"
if curl -s -f "$BASE_URL/api/ready" > /dev/null 2>&1; then
  echo -e "${GREEN}✅ Ready endpoint working${NC}"
else
  echo -e "${RED}❌ Ready endpoint failed${NC}"
fi
echo ""

# Test Generate Endpoint (Guest - should work)
echo -e "${BLUE}3. Testing Generate Endpoint (Guest)...${NC}"
GENERATE_RESPONSE=$(curl -s -X POST "$BASE_URL/api/generate" \
  -H "Content-Type: application/json" \
  -d '{"input":"calculate sum of column A","platform":"excel"}')

if echo "$GENERATE_RESPONSE" | grep -q "formula"; then
  echo -e "${GREEN}✅ Generate endpoint working (guest)${NC}"
  echo "Formula generated successfully"
elif echo "$GENERATE_RESPONSE" | grep -q "rate limit"; then
  echo -e "${YELLOW}⚠️  Rate limited (expected for guest after 3 requests)${NC}"
else
  echo -e "${RED}❌ Generate endpoint failed${NC}"
  echo "Response: $GENERATE_RESPONSE"
fi
echo ""

# Test Sitemap
echo -e "${BLUE}4. Testing Sitemap...${NC}"
if curl -s -f "$BASE_URL/sitemap.xml" > /dev/null 2>&1; then
  SITEMAP_COUNT=$(curl -s "$BASE_URL/sitemap.xml" | grep -o "<url>" | wc -l | tr -d ' ')
  echo -e "${GREEN}✅ Sitemap accessible (${SITEMAP_COUNT} URLs)${NC}"
else
  echo -e "${RED}❌ Sitemap not accessible${NC}"
fi
echo ""

# Test Robots.txt
echo -e "${BLUE}5. Testing Robots.txt...${NC}"
if curl -s -f "$BASE_URL/robots.txt" > /dev/null 2>&1; then
  echo -e "${GREEN}✅ Robots.txt accessible${NC}"
else
  echo -e "${RED}❌ Robots.txt not accessible${NC}"
fi
echo ""

# Test Privacy Page
echo -e "${BLUE}6. Testing Privacy Page...${NC}"
if curl -s -f "$BASE_URL/privacy" > /dev/null 2>&1; then
  echo -e "${GREEN}✅ Privacy page accessible${NC}"
else
  echo -e "${RED}❌ Privacy page not accessible${NC}"
fi
echo ""

# Test Terms Page
echo -e "${BLUE}7. Testing Terms Page...${NC}"
if curl -s -f "$BASE_URL/terms" > /dev/null 2>&1; then
  echo -e "${GREEN}✅ Terms page accessible${NC}"
else
  echo -e "${RED}❌ Terms page not accessible${NC}"
fi
echo ""

# Test SEO Formula Page
echo -e "${BLUE}8. Testing SEO Formula Page...${NC}"
if curl -s -f "$BASE_URL/formula/how-to-calculate-age-from-dob" > /dev/null 2>&1; then
  echo -e "${GREEN}✅ SEO formula page accessible${NC}"
else
  echo -e "${RED}❌ SEO formula page not accessible${NC}"
fi
echo ""

# Test Home Page
echo -e "${BLUE}9. Testing Home Page...${NC}"
if curl -s -f "$BASE_URL" > /dev/null 2>&1; then
  echo -e "${GREEN}✅ Home page accessible${NC}"
  
  # Check for structured data
  if curl -s "$BASE_URL" | grep -q "application/ld+json"; then
    echo -e "${GREEN}✅ Structured data present${NC}"
  else
    echo -e "${YELLOW}⚠️  Structured data not found${NC}"
  fi
else
  echo -e "${RED}❌ Home page not accessible${NC}"
fi
echo ""

# Test Input Validation
echo -e "${BLUE}10. Testing Input Validation...${NC}"
VALIDATION_RESPONSE=$(curl -s -X POST "$BASE_URL/api/generate" \
  -H "Content-Type: application/json" \
  -d '{"input":"","platform":"excel"}')

if echo "$VALIDATION_RESPONSE" | grep -q "error\|required\|invalid"; then
  echo -e "${GREEN}✅ Input validation working${NC}"
else
  echo -e "${RED}❌ Input validation may not be working${NC}"
  echo "Response: $VALIDATION_RESPONSE"
fi
echo ""

echo "============================================"
echo -e "${GREEN}✅ Feature testing complete!${NC}"
echo ""
echo "Note: Some features require authentication or specific conditions."
echo "Please test manually:"
echo "  - User authentication (Google OAuth)"
echo "  - Payment flow (Stripe Checkout)"
echo "  - Rate limiting (multiple requests)"
echo "  - Caching (duplicate requests)"
echo ""


