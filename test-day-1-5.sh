#!/bin/bash

# Test script for Day 1-5 changes
# Usage: ./test-day-1-5.sh

BASE_URL="${BASE_URL:-http://localhost:3000}"
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo "🧪 Testing Day 1-5 Changes"
echo "=========================="
echo ""

# Test 1: Health Check
echo "1️⃣  Testing Health Check..."
HEALTH_RESPONSE=$(curl -s -w "\n%{http_code}" "$BASE_URL/api/health")
HEALTH_CODE=$(echo "$HEALTH_RESPONSE" | tail -n 1)
HEALTH_BODY=$(echo "$HEALTH_RESPONSE" | sed '$d')

if [ "$HEALTH_CODE" = "200" ]; then
  echo -e "${GREEN}✅ Health check passed${NC}"
  echo "$HEALTH_BODY" | jq '.' 2>/dev/null || echo "$HEALTH_BODY"
else
  echo -e "${RED}❌ Health check failed (HTTP $HEALTH_CODE)${NC}"
fi
echo ""

# Test 2: Input Validation
echo "2️⃣  Testing Input Validation..."
VALIDATION_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/generate" \
  -H "Content-Type: application/json" \
  -d '{"input": "", "platform": "excel"}')
VALIDATION_CODE=$(echo "$VALIDATION_RESPONSE" | tail -n 1)
VALIDATION_BODY=$(echo "$VALIDATION_RESPONSE" | sed '$d')

if [ "$VALIDATION_CODE" = "400" ]; then
  echo -e "${GREEN}✅ Validation working (correctly rejected empty input)${NC}"
  echo "$VALIDATION_BODY" | jq '.error' 2>/dev/null || echo "$VALIDATION_BODY"
else
  echo -e "${RED}❌ Validation test failed (expected 400, got $VALIDATION_CODE)${NC}"
fi
echo ""

# Test 3: Invalid Platform
echo "3️⃣  Testing Platform Validation..."
PLATFORM_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/generate" \
  -H "Content-Type: application/json" \
  -d '{"input": "sum column A", "platform": "invalid"}')
PLATFORM_CODE=$(echo "$PLATFORM_RESPONSE" | tail -n 1)
PLATFORM_BODY=$(echo "$PLATFORM_RESPONSE" | sed '$d')

if [ "$PLATFORM_CODE" = "400" ]; then
  echo -e "${GREEN}✅ Platform validation working${NC}"
else
  echo -e "${YELLOW}⚠️  Platform validation may not be working (got $PLATFORM_CODE)${NC}"
fi
echo ""

# Test 4: Rate Limiting (Guest)
echo "4️⃣  Testing Rate Limiting (Guest - 3 requests)..."
echo "Making 4 requests (limit is 3)..."
RATE_LIMIT_PASSED=0
RATE_LIMIT_BLOCKED=0

for i in {1..4}; do
  RATE_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/generate" \
    -H "Content-Type: application/json" \
    -d "{\"input\": \"sum column A test $i\", \"platform\": \"excel\"}")
  RATE_CODE=$(echo "$RATE_RESPONSE" | tail -n 1)
  RATE_BODY=$(echo "$RATE_RESPONSE" | sed '$d')
  
  if [ "$RATE_CODE" = "200" ]; then
    RATE_LIMIT_PASSED=$((RATE_LIMIT_PASSED + 1))
    echo "  Request $i: ✅ Passed"
  elif [ "$RATE_CODE" = "429" ]; then
    RATE_LIMIT_BLOCKED=$((RATE_LIMIT_BLOCKED + 1))
    echo "  Request $i: 🚫 Rate limited (expected)"
  else
    echo "  Request $i: ⚠️  Got HTTP $RATE_CODE"
  fi
  sleep 0.5
done

if [ "$RATE_LIMIT_PASSED" -le 3 ] && [ "$RATE_LIMIT_BLOCKED" -ge 1 ]; then
  echo -e "${GREEN}✅ Rate limiting working (passed: $RATE_LIMIT_PASSED, blocked: $RATE_LIMIT_BLOCKED)${NC}"
else
  echo -e "${YELLOW}⚠️  Rate limiting may not be working as expected${NC}"
fi
echo ""

# Test 5: Valid Request
echo "5️⃣  Testing Valid Request..."
VALID_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/api/generate" \
  -H "Content-Type: application/json" \
  -d '{"input": "How to calculate the sum of column A?", "platform": "excel"}')
VALID_CODE=$(echo "$VALID_RESPONSE" | tail -n 1)
VALID_BODY=$(echo "$VALID_RESPONSE" | sed '$d')

if [ "$VALID_CODE" = "200" ]; then
  echo -e "${GREEN}✅ Valid request succeeded${NC}"
  echo "$VALID_BODY" | jq '{formula, complexity}' 2>/dev/null || echo "$VALID_BODY"
else
  echo -e "${RED}❌ Valid request failed (HTTP $VALID_CODE)${NC}"
  echo "$VALID_BODY" | jq '.error' 2>/dev/null || echo "$VALID_BODY"
fi
echo ""

# Test 6: Readiness Check
echo "6️⃣  Testing Readiness Check..."
READY_RESPONSE=$(curl -s -w "\n%{http_code}" "$BASE_URL/api/ready")
READY_CODE=$(echo "$READY_RESPONSE" | tail -n 1)
READY_BODY=$(echo "$READY_RESPONSE" | sed '$d')

if [ "$READY_CODE" = "200" ]; then
  echo -e "${GREEN}✅ Readiness check passed${NC}"
  echo "$READY_BODY" | jq '.' 2>/dev/null || echo "$READY_BODY"
else
  echo -e "${YELLOW}⚠️  Readiness check returned $READY_CODE${NC}"
  echo "$READY_BODY"
fi
echo ""

echo "=========================="
echo "✅ Testing Complete!"
echo ""
echo "📋 Manual Tests to Perform:"
echo "  - Check browser console for logs"
echo "  - Test error boundary (if possible)"
echo "  - Verify usage history in database"
echo "  - Test concurrent requests"
echo ""

