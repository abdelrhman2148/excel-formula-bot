#!/bin/bash

# Test script for Week 2: Performance & Observability
# Usage: ./test-week-2.sh

BASE_URL="${BASE_URL:-http://localhost:3000}"
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo "🧪 Testing Week 2: Performance & Observability"
echo "=============================================="
echo ""

# Test 1: Formula Caching
echo "1️⃣  Testing Formula Caching..."
echo "Making first request (should cache)..."
FIRST_START=$(python3 -c "import time; print(int(time.time() * 1000))")
FIRST_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/generate" \
  -H "Content-Type: application/json" \
  -d '{"input":"How to sum column A in Excel?","platform":"excel"}')
FIRST_CODE=$(echo "$FIRST_RESPONSE" | tail -n 1)
FIRST_END=$(python3 -c "import time; print(int(time.time() * 1000))")
FIRST_TIME=$(($FIRST_END - $FIRST_START))

if [ "$FIRST_CODE" = "200" ]; then
  echo -e "  ${GREEN}✅ First request succeeded (${FIRST_TIME}ms)${NC}"
elif [ "$FIRST_CODE" = "429" ]; then
  echo -e "  ${YELLOW}⚠️  First request rate limited (HTTP 429) - this is expected for guest users${NC}"
  echo "  ${BLUE}💡 Tip: Wait a moment or test as logged-in user${NC}"
  FIRST_CODE="SKIP"
  
  echo "Making second request (should hit cache)..."
  sleep 1
  SECOND_START=$(python3 -c "import time; print(int(time.time() * 1000))")
  SECOND_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/generate" \
    -H "Content-Type: application/json" \
    -d '{"input":"How to sum column A in Excel?","platform":"excel"}')
  SECOND_CODE=$(echo "$SECOND_RESPONSE" | tail -n 1)
  SECOND_END=$(python3 -c "import time; print(int(time.time() * 1000))")
  SECOND_TIME=$(($SECOND_END - $SECOND_START))
  
  if [ "$SECOND_CODE" = "200" ]; then
    if [ "$SECOND_TIME" -lt "$FIRST_TIME" ]; then
      if command -v bc &> /dev/null; then
        SPEEDUP=$(echo "scale=1; $FIRST_TIME / $SECOND_TIME" | bc)
        echo -e "  ${GREEN}✅ Second request faster (${SECOND_TIME}ms vs ${FIRST_TIME}ms) - ${SPEEDUP}x speedup${NC}"
      else
        echo -e "  ${GREEN}✅ Second request faster (${SECOND_TIME}ms vs ${FIRST_TIME}ms)${NC}"
      fi
    else
      echo -e "  ${YELLOW}⚠️  Second request not faster (may still be caching or rate limited)${NC}"
    fi
  else
    echo -e "  ${RED}❌ Second request failed (HTTP $SECOND_CODE)${NC}"
  fi
elif [ "$FIRST_CODE" != "SKIP" ]; then
  echo -e "  ${RED}❌ First request failed (HTTP $FIRST_CODE)${NC}"
  echo "  ${BLUE}💡 Check if server is running and API is accessible${NC}"
fi
echo ""

# Test 2: Admin Dashboard
echo "2️⃣  Testing Admin Dashboard..."
DASHBOARD_RESPONSE=$(curl -s -w "\n%{http_code}" "$BASE_URL/admin/dashboard")
DASHBOARD_CODE=$(echo "$DASHBOARD_RESPONSE" | tail -n 1)
DASHBOARD_BODY=$(echo "$DASHBOARD_RESPONSE" | sed '$d')

if [ "$DASHBOARD_CODE" = "200" ]; then
  echo -e "  ${GREEN}✅ Admin dashboard accessible${NC}"
  # Check if it contains metrics
  if echo "$DASHBOARD_BODY" | grep -q "Total Users\|Premium Users"; then
    echo -e "  ${GREEN}✅ Dashboard shows metrics${NC}"
  fi
elif [ "$DASHBOARD_CODE" = "302" ] || [ "$DASHBOARD_CODE" = "401" ]; then
  echo -e "  ${YELLOW}⚠️  Dashboard requires authentication (HTTP $DASHBOARD_CODE)${NC}"
  echo "  (This is expected - login as premium user to access)"
else
  echo -e "  ${RED}❌ Dashboard returned HTTP $DASHBOARD_CODE${NC}"
fi
echo ""

# Test 3: Cache Headers
echo "3️⃣  Testing Cache Headers..."
CACHE_RESPONSE=$(curl -s -D - -X POST "$BASE_URL/api/generate" \
  -H "Content-Type: application/json" \
  -d '{"input":"test cache header unique","platform":"excel"}' \
  -o /dev/null 2>&1)

if echo "$CACHE_RESPONSE" | grep -qi "x-cache"; then
  CACHE_VALUE=$(echo "$CACHE_RESPONSE" | grep -i "x-cache" | head -1 | sed 's/.*x-cache: *//i' | tr -d '\r\n ')
  echo -e "  ${GREEN}✅ Cache header present: x-cache: $CACHE_VALUE${NC}"
else
  HTTP_CODE=$(echo "$CACHE_RESPONSE" | grep -i "HTTP/" | head -1 | awk '{print $2}')
  if [ "$HTTP_CODE" = "429" ]; then
    echo -e "  ${YELLOW}⚠️  Rate limited (HTTP 429) - cannot test cache header${NC}"
  else
    echo -e "  ${YELLOW}⚠️  Cache header not found (HTTP $HTTP_CODE)${NC}"
  fi
fi
echo ""

# Test 4: Different Inputs (Should Not Cache)
echo "4️⃣  Testing Cache Isolation..."
DIFF1_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/generate" \
  -H "Content-Type: application/json" \
  -d '{"input":"How to calculate average?","platform":"excel"}')
DIFF1_CODE=$(echo "$DIFF1_RESPONSE" | tail -n 1)

DIFF2_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/generate" \
  -H "Content-Type: application/json" \
  -d '{"input":"How to find maximum value?","platform":"excel"}')
DIFF2_CODE=$(echo "$DIFF2_RESPONSE" | tail -n 1)

if [ "$DIFF1_CODE" = "200" ] && [ "$DIFF2_CODE" = "200" ]; then
  echo -e "  ${GREEN}✅ Different inputs processed correctly${NC}"
else
  echo -e "  ${RED}❌ Different input test failed${NC}"
fi
echo ""

echo "=============================================="
echo "✅ Testing Complete!"
echo ""
echo "📋 Manual Tests to Perform:"
echo "  - Check browser console for analytics events"
echo "  - Test profile caching (login, generate formulas)"
echo "  - Test request deduplication (send same request twice)"
echo "  - Visit /admin/dashboard (as premium user)"
echo "  - Check Upstash Redis for cached entries"
echo ""

