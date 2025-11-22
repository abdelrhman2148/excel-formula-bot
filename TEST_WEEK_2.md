# Testing Guide: Week 2 - Performance & Observability

This guide helps you test all the performance optimizations and analytics features added in Week 2.

## Prerequisites

1. **Environment Setup**
   - Ensure Upstash Redis is configured (for caching)
   - Dev server running: `npm run dev`

2. **Test Data**
   - Have at least one user account (for profile caching test)
   - Generate some formulas to populate cache

---

## Test 1: Formula Caching (Day 6-7)

### 1.1 Cache Hit Test
**Test:** Same formula should be cached and return instantly

```bash
# Generate a formula
curl -X POST http://localhost:3000/api/generate \
  -H "Content-Type: application/json" \
  -d '{"input":"How to sum column A?","platform":"excel"}'

# Generate the SAME formula again (should be cached)
curl -X POST http://localhost:3000/api/generate \
  -H "Content-Type: application/json" \
  -d '{"input":"How to sum column A?","platform":"excel"}'
```

**Browser Test:**
1. Go to http://localhost:3000
2. Enter: "How to sum column A?"
3. Select "Excel"
4. Generate formula (note the time)
5. Generate the SAME formula again
6. ✅ Second request should be much faster (< 100ms vs 2-3s)
7. ✅ Check response headers for `x-cache: HIT` or `x-cache: MISS`

**Expected:**
- First request: `x-cache: MISS` (takes 2-3 seconds)
- Second request: `x-cache: HIT` (takes < 100ms)

### 1.2 Cache Verification
**Test:** Verify cache is working in Redis

1. Check Upstash dashboard
2. Look for keys starting with `excel-formula-bot:formula:`
3. ✅ Should see cached formula entries

### 1.3 Different Inputs
**Test:** Different inputs should not be cached together

```bash
# Different input (should not hit cache)
curl -X POST http://localhost:3000/api/generate \
  -H "Content-Type: application/json" \
  -d '{"input":"How to calculate average?","platform":"excel"}'
```

✅ Should be a cache miss (new OpenAI call)

---

## Test 2: Profile Caching (Day 6-7)

### 2.1 Profile Cache Test
**Test:** Profile lookups should be cached

**Prerequisites:** Be logged in as a user

1. Generate a formula (triggers profile lookup)
2. Check server logs - first lookup should query database
3. Generate another formula quickly
4. ✅ Second lookup should be from cache (faster)

**Manual Check:**
- Check Upstash for keys: `excel-formula-bot:profile:*`
- ✅ Should see profile cache entries

### 2.2 Cache Invalidation
**Test:** Profile cache should invalidate on update

1. Generate a formula (caches profile)
2. Update profile (e.g., upgrade to premium)
3. Generate another formula
4. ✅ Should fetch fresh profile from database
5. ✅ New profile should be cached

---

## Test 3: Request Deduplication (Day 6-7)

### 3.1 Duplicate Request Test
**Test:** Duplicate requests should be deduplicated

**Browser Test:**
1. Open two browser tabs
2. In both tabs, enter the SAME formula
3. Click "Generate" in BOTH tabs at the same time
4. ✅ One should process, one should return cached result or wait
5. ✅ Should not make duplicate OpenAI calls

**API Test:**
```bash
# Send same request twice quickly
curl -X POST http://localhost:3000/api/generate \
  -H "Content-Type: application/json" \
  -d '{"input":"test formula","platform":"excel"}' &

curl -X POST http://localhost:3000/api/generate \
  -H "Content-Type: application/json" \
  -d '{"input":"test formula","platform":"excel"}'
```

✅ Second request should either:
- Return cached result immediately
- Return 409 (conflict) if still processing
- Wait for first to complete

---

## Test 4: SEO Page Caching (Day 6-7)

### 4.1 ISR Test
**Test:** SEO pages should be cached

1. Visit: http://localhost:3000/formula/how-to-calculate-age-from-dob
2. ✅ Page should load quickly
3. Check response headers (in browser DevTools → Network)
4. ✅ Should see caching headers

**Note:** ISR works best in production. In development, pages are generated on-demand.

---

## Test 5: Analytics Tracking (Day 8-9)

### 5.1 Event Tracking
**Test:** Events should be tracked

1. Open browser console (F12)
2. Generate a formula
3. ✅ Should see `[Analytics] formula_generated` in console
4. Copy a formula
5. ✅ Should see analytics event (if implemented)

**Check Console:**
```javascript
// Should see logs like:
[Analytics] formula_generated { platform: 'excel', complexity: 'Basic', ... }
```

### 5.2 Page View Tracking
**Test:** Page views should be tracked

1. Navigate between pages
2. Check browser console
3. ✅ Should see `[Analytics] page_viewed` events

### 5.3 Analytics Provider
**Test:** Analytics provider should work

1. Check that AnalyticsProvider is in layout
2. Navigate to different pages
3. ✅ Page views should be tracked automatically

---

## Test 6: Business Metrics (Day 8-9)

### 6.1 Admin Dashboard
**Test:** Admin dashboard should display metrics

**Prerequisites:** 
- Be logged in as premium user
- Have generated some formulas

1. Visit: http://localhost:3000/admin/dashboard
2. ✅ Should see:
   - Total users
   - Premium users
   - Total formulas generated
   - Revenue
   - Platform breakdown
   - Complexity breakdown

### 6.2 Metrics Accuracy
**Test:** Metrics should be accurate

1. Generate a few formulas
2. Check admin dashboard
3. ✅ Counts should match actual data
4. Check `usage_history` table in Supabase
5. ✅ Dashboard should reflect database data

---

## Test 7: Performance Improvements

### 7.1 Response Time Comparison
**Test:** Cached vs uncached response times

**Cached Request:**
```bash
time curl -X POST http://localhost:3000/api/generate \
  -H "Content-Type: application/json" \
  -d '{"input":"How to sum column A?","platform":"excel"}'
```

**Expected:** < 100ms (if cached)

**Uncached Request:**
```bash
time curl -X POST http://localhost:3000/api/generate \
  -H "Content-Type: application/json" \
  -d '{"input":"How to calculate something new?","platform":"excel"}'
```

**Expected:** 2-3 seconds (OpenAI call)

### 7.2 Cache Hit Rate
**Test:** Monitor cache hit rate

1. Generate multiple requests (some duplicates)
2. Check cache hit rate in metrics
3. ✅ Should see cache hits being tracked

---

## Test 8: Integration Tests

### 8.1 Full Flow with Caching
**Test:** Complete user journey with caching

1. **As Guest:**
   - Generate formula → Should cache
   - Generate same formula → Should hit cache
   - ✅ Response time should be much faster

2. **Sign In:**
   - Profile should be cached
   - Generate formula → Should use cached profile
   - ✅ Profile lookups should be fast

3. **Multiple Requests:**
   - Generate 5 different formulas
   - Generate 3 of them again
   - ✅ 3 should hit cache, 2 should be new

### 8.2 Cache Invalidation Flow
**Test:** Cache invalidation on updates

1. Generate formula (caches profile)
2. Upgrade to premium (updates profile)
3. Generate another formula
4. ✅ Should fetch fresh profile (cache invalidated)
5. ✅ New profile should be cached

---

## Automated Test Script

Create `test-week-2.sh`:

```bash
#!/bin/bash

BASE_URL="${BASE_URL:-http://localhost:3000}"
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo "🧪 Testing Week 2: Performance & Observability"
echo "=============================================="
echo ""

# Test 1: Cache Hit
echo "1️⃣  Testing Formula Caching..."
echo "First request (should be MISS):"
FIRST_RESPONSE=$(curl -s -w "\n%{http_code}\n%{time_total}" -X POST "$BASE_URL/api/generate" \
  -H "Content-Type: application/json" \
  -d '{"input":"How to sum column A?","platform":"excel"}')
FIRST_CODE=$(echo "$FIRST_RESPONSE" | tail -n 2 | head -n 1)
FIRST_TIME=$(echo "$FIRST_RESPONSE" | tail -n 1)

echo "Second request (should be HIT):"
sleep 1
SECOND_RESPONSE=$(curl -s -w "\n%{http_code}\n%{time_total}" -X POST "$BASE_URL/api/generate" \
  -H "Content-Type: application/json" \
  -d '{"input":"How to sum column A?","platform":"excel"}')
SECOND_CODE=$(echo "$SECOND_RESPONSE" | tail -n 2 | head -n 1)
SECOND_TIME=$(echo "$SECOND_RESPONSE" | tail -n 1)

if (( $(echo "$SECOND_TIME < $FIRST_TIME" | bc -l) )); then
  echo -e "${GREEN}✅ Caching working (second request faster: ${SECOND_TIME}s vs ${FIRST_TIME}s)${NC}"
else
  echo -e "${YELLOW}⚠️  Caching may not be working as expected${NC}"
fi
echo ""

# Test 2: Admin Dashboard
echo "2️⃣  Testing Admin Dashboard..."
DASHBOARD_RESPONSE=$(curl -s -w "\n%{http_code}" "$BASE_URL/admin/dashboard")
DASHBOARD_CODE=$(echo "$DASHBOARD_RESPONSE" | tail -n 1)

if [ "$DASHBOARD_CODE" = "200" ] || [ "$DASHBOARD_CODE" = "302" ]; then
  echo -e "${GREEN}✅ Admin dashboard accessible${NC}"
else
  echo -e "${YELLOW}⚠️  Admin dashboard returned $DASHBOARD_CODE (may require auth)${NC}"
fi
echo ""

echo "✅ Testing Complete!"
```

---

## Checklist

### Caching
- [ ] Formula caching works (second request faster)
- [ ] Profile caching works
- [ ] Cache invalidation on profile update
- [ ] Cache headers in responses

### Deduplication
- [ ] Duplicate requests are handled
- [ ] No duplicate OpenAI calls
- [ ] Lock expires correctly

### Analytics
- [ ] Events tracked in console (dev mode)
- [ ] Page views tracked
- [ ] Formula generation tracked
- [ ] Copy events tracked (if implemented)

### Business Metrics
- [ ] Admin dashboard accessible
- [ ] Metrics display correctly
- [ ] Data matches database
- [ ] Revenue calculation correct

### Performance
- [ ] Cached requests < 100ms
- [ ] Uncached requests 2-3s
- [ ] Profile lookups fast
- [ ] Compression working

---

## Troubleshooting

### Cache not working?
- Check Upstash Redis credentials
- Verify Redis connection
- Check cache TTL settings
- Look for errors in logs

### Analytics not showing?
- Check browser console
- Verify AnalyticsProvider is in layout
- Check if in development mode (logs to console)

### Admin dashboard not accessible?
- Must be logged in as premium user
- Check authentication
- Verify profile.is_premium is true

### Metrics showing zero?
- Generate some formulas first
- Check usage_history table has data
- Verify database connection

---

## Performance Benchmarks

### Expected Results

**Cached Formula:**
- Response time: < 100ms
- Cache header: `x-cache: HIT`

**Uncached Formula:**
- Response time: 2-3 seconds
- Cache header: `x-cache: MISS`

**Profile Lookup (Cached):**
- Response time: < 10ms

**Profile Lookup (Uncached):**
- Response time: ~100ms

---

## Next Steps

After testing:
1. Monitor cache hit rates
2. Review analytics events
3. Check admin dashboard regularly
4. Optimize cache TTLs if needed
5. Proceed to Day 10: Testing Infrastructure


