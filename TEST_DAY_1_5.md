# Testing Guide: Day 1-5 Changes

This guide helps you test all the improvements made in Days 1-5.

## Prerequisites

1. **Environment Setup**
   - Ensure `.env.local` has all required variables
   - Supabase database is set up
   - Run the updated `supabase-schema.sql` in Supabase SQL Editor

2. **Start Development Server**
   ```bash
   npm run dev
   ```

---

## Test 1: Security Hardening (Day 1-2)

### 1.1 Input Validation
**Test:** Invalid input should be rejected

```bash
# Test with empty input
curl -X POST http://localhost:3000/api/generate \
  -H "Content-Type: application/json" \
  -d '{"input": "", "platform": "excel"}'

# Expected: 400 error with validation message
```

**Browser Test:**
1. Go to http://localhost:3000
2. Leave input empty
3. Click "Generate Formula"
4. ✅ Should show validation error

### 1.2 Request Size Limits
**Test:** Large requests should be rejected

```bash
# Create large input (over 10KB)
LARGE_INPUT=$(python3 -c "print('a' * 11000)")
curl -X POST http://localhost:3000/api/generate \
  -H "Content-Type: application/json" \
  -d "{\"input\": \"$LARGE_INPUT\", \"platform\": \"excel\"}"

# Expected: 413 error (Request too large)
```

### 1.3 Rate Limiting
**Test:** Rate limits should be enforced

```bash
# Make 4 requests quickly (guest limit is 3)
for i in {1..4}; do
  curl -X POST http://localhost:3000/api/generate \
    -H "Content-Type: application/json" \
    -d '{"input": "sum column A", "platform": "excel"}'
  echo ""
done

# Expected: First 3 succeed, 4th returns 429
```

**Browser Test:**
1. Generate 3 formulas as guest
2. Try 4th formula
3. ✅ Should see "Daily limit reached" message

### 1.4 Health Check
**Test:** Health endpoint should work

```bash
curl http://localhost:3000/api/health

# Expected: 200 with health status
```

**Browser Test:**
1. Visit http://localhost:3000/api/health
2. ✅ Should see JSON with health status

### 1.5 IP Extraction
**Test:** IP should be extracted correctly

Check server logs - you should see IP addresses in request logs.

---

## Test 2: Error Handling & Logging (Day 3-4)

### 2.1 Structured Logging
**Test:** Logs should be structured

1. Make a request to `/api/generate`
2. Check terminal/console output
3. ✅ Should see structured logs with:
   - Request ID
   - Method, path, IP
   - Duration
   - Status code

**Example log output:**
```json
{
  "level": "info",
  "requestId": "abc-123",
  "method": "POST",
  "path": "/api/generate",
  "msg": "Incoming request"
}
```

### 2.2 Error Classification
**Test:** User errors vs system errors

**User Error (should NOT go to Sentry):**
```bash
# Validation error
curl -X POST http://localhost:3000/api/generate \
  -H "Content-Type: application/json" \
  -d '{"input": "", "platform": "excel"}'

# Expected: 400 error, user-friendly message
```

**System Error (should go to Sentry if configured):**
- Temporarily break OpenAI API key
- Make a request
- ✅ Should see error in logs
- ✅ Should be sent to Sentry (if configured)

### 2.3 Error Boundary
**Test:** React error boundary should catch errors

1. Open browser console
2. Manually trigger a React error (if possible)
3. ✅ Should see error boundary UI instead of blank page

### 2.4 Retry Logic
**Test:** OpenAI calls should retry on failure

1. Check server logs during OpenAI call
2. If there's a network error, you should see retry attempts
3. ✅ Should retry up to 3 times

### 2.5 Circuit Breaker
**Test:** Circuit breaker should prevent cascading failures

1. Temporarily break OpenAI API
2. Make multiple requests
3. After 5 failures, circuit should open
4. ✅ Subsequent requests should fail fast

---

## Test 3: Data Integrity (Day 5)

### 3.1 Race Condition Prevention
**Test:** Concurrent updates should not lose data

**Manual Test:**
1. Open two browser tabs
2. In both tabs, generate formulas quickly
3. Check usage count
4. ✅ Should increment correctly (no lost counts)

**Automated Test (if you have a script):**
```bash
# Simulate concurrent requests
for i in {1..10}; do
  curl -X POST http://localhost:3000/api/generate \
    -H "Content-Type: application/json" \
    -d '{"input": "sum column A", "platform": "excel"}' &
done
wait

# Check usage count - should be correct
```

### 3.2 Optimistic Locking
**Test:** Version conflicts should be handled

1. Make a request that updates profile
2. Check database - version should increment
3. ✅ Concurrent updates should retry on version mismatch

### 3.3 Timezone Handling
**Test:** Usage reset should work consistently

1. Check `last_reset` in database
2. Wait 24+ hours (or manually update `last_reset` to 25 hours ago)
3. Generate a formula
4. ✅ Usage should reset to 0
5. ✅ Reset should happen at same UTC time regardless of user timezone

### 3.4 Usage History
**Test:** Usage should be recorded

1. Generate a formula
2. Check `usage_history` table in Supabase
3. ✅ Should see new entry with:
   - user_id
   - formula_input (truncated if > 500 chars)
   - platform
   - complexity
   - created_at

### 3.5 Database Constraints
**Test:** Invalid data should be rejected

Try to insert invalid data directly in Supabase:
```sql
-- Should fail
INSERT INTO profiles (id, email, usage_count) 
VALUES ('test-id', 'test@test.com', -1);

-- Should fail
INSERT INTO usage_history (user_id, platform) 
VALUES ('test-id', 'invalid-platform');
```

✅ Both should be rejected by database constraints

---

## Test 4: Integration Tests

### 4.1 Full Flow Test
**Test:** Complete user journey

1. **As Guest:**
   - Generate 3 formulas ✅
   - Try 4th → Should be blocked ✅

2. **Sign In:**
   - Sign in with Google ✅
   - See usage counter (0/5) ✅

3. **As Free User:**
   - Generate 5 formulas ✅
   - Counter increments: 1/5, 2/5, etc. ✅
   - Try 6th → Should be blocked ✅

4. **Upgrade (if Stripe configured):**
   - Click upgrade button ✅
   - Complete payment ✅
   - Should see "Premium: Unlimited" ✅
   - Generate unlimited formulas ✅

### 4.2 Error Scenarios
**Test:** Error handling in real scenarios

1. **Network Error:**
   - Disconnect internet
   - Try to generate formula
   - ✅ Should show user-friendly error

2. **OpenAI Error:**
   - Use invalid API key
   - Try to generate formula
   - ✅ Should retry, then show error

3. **Database Error:**
   - Temporarily break Supabase connection
   - Try to generate formula
   - ✅ Should handle gracefully

---

## Test 5: Performance & Observability

### 5.1 Request Logging
**Test:** All requests should be logged

1. Make various API requests
2. Check logs
3. ✅ Should see:
   - Request ID in all logs
   - Request/response times
   - Status codes

### 5.2 Health Checks
**Test:** Health and readiness endpoints

```bash
# Health check
curl http://localhost:3000/api/health
# Expected: 200 with service statuses

# Readiness check
curl http://localhost:3000/api/ready
# Expected: 200 if env vars are set
```

### 5.3 Usage Analytics
**Test:** Analytics functions should work

If you have an admin endpoint or can test directly:
1. Generate several formulas
2. Call `getUserUsageStats()`
3. ✅ Should return:
   - Total formulas
   - By platform
   - By complexity
   - By day

---

## Automated Test Script

Create a test script to run all tests:

```bash
#!/bin/bash
# test-all.sh

BASE_URL="http://localhost:3000"

echo "🧪 Testing Day 1-5 Changes"
echo ""

echo "1. Testing Health Check..."
curl -s "$BASE_URL/api/health" | jq '.' || echo "❌ Health check failed"
echo ""

echo "2. Testing Input Validation..."
curl -s -X POST "$BASE_URL/api/generate" \
  -H "Content-Type: application/json" \
  -d '{"input": "", "platform": "excel"}' | jq '.' || echo "❌ Validation test failed"
echo ""

echo "3. Testing Rate Limiting..."
for i in {1..4}; do
  echo "Request $i:"
  curl -s -X POST "$BASE_URL/api/generate" \
    -H "Content-Type: application/json" \
    -d '{"input": "sum column A", "platform": "excel"}' | jq '.error // .formula' || echo "Failed"
  sleep 1
done
echo ""

echo "✅ Tests complete!"
```

---

## Checklist

### Security (Day 1-2)
- [ ] Input validation works
- [ ] Request size limits enforced
- [ ] Rate limiting works
- [ ] Health check endpoint works
- [ ] IP extraction correct

### Error Handling (Day 3-4)
- [ ] Structured logging works
- [ ] Error classification correct
- [ ] Error boundary catches errors
- [ ] Retry logic works
- [ ] Circuit breaker prevents cascading failures

### Data Integrity (Day 5)
- [ ] Race conditions prevented
- [ ] Optimistic locking works
- [ ] Timezone handling correct
- [ ] Usage history recorded
- [ ] Database constraints enforced

### Integration
- [ ] Full user flow works
- [ ] Error scenarios handled
- [ ] Logging comprehensive
- [ ] Analytics functions work

---

## Troubleshooting

### Logs not appearing?
- Check `LOG_LEVEL` in `.env.local`
- Ensure Pino is configured correctly

### Rate limiting not working?
- Check Upstash credentials
- Verify Redis connection

### Usage not recording?
- Check database migration ran
- Verify `record_usage` function exists
- Check RLS policies

### Errors not going to Sentry?
- Verify `NEXT_PUBLIC_SENTRY_DSN` is set
- Check Sentry initialization
- Verify error is system error (not user error)

---

## Next Steps

After testing:
1. Fix any issues found
2. Document any edge cases
3. Proceed to Week 2 (Performance & Observability)


