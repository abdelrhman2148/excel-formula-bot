# Operations Runbook

## Overview

This runbook provides procedures for common operational tasks and incident response.

---

## Common Operations

### Check Application Health

```bash
curl https://your-domain.com/api/health
```

Expected response:
```json
{
  "status": "healthy",
  "services": {
    "openai": "up",
    "supabase": "up",
    "redis": "up"
  }
}
```

### Check Application Readiness

```bash
curl https://your-domain.com/api/ready
```

Expected: `200 OK`

### View Recent Errors

1. Go to Sentry Dashboard
2. Check "Issues" tab
3. Filter by environment: production
4. Review error details

### Check Cache Status

1. Go to Upstash Dashboard
2. View Redis metrics
3. Check cache hit rate
4. Review key count

---

## Incident Response

### Service Down

**Symptoms:**
- Health check returns 503
- Users reporting errors
- High error rate in Sentry

**Steps:**
1. Check Vercel deployment status
2. Review function logs
3. Check external service status:
   - OpenAI status page
   - Supabase status page
   - Upstash status page
4. If Vercel issue: Check deployment logs
5. If external service down: Wait for resolution or enable fallback
6. Communicate status to users

### High Error Rate

**Symptoms:**
- Error rate > 5%
- Multiple error types
- User complaints

**Steps:**
1. Check Sentry for error patterns
2. Review recent deployments
3. Check database connectivity
4. Verify API keys are valid
5. Check rate limiting isn't too aggressive
6. Review application logs
7. Rollback if recent deployment caused issue

### Payment Issues

**Symptoms:**
- Users reporting payment failures
- Webhook errors
- Stripe dashboard shows issues

**Steps:**
1. Check Stripe dashboard for failed payments
2. Review webhook logs in Stripe
3. Check webhook endpoint logs
4. Verify webhook secret is correct
5. Check database for webhook events
6. Manually process if needed

### Performance Degradation

**Symptoms:**
- Slow API responses
- High latency
- Timeout errors

**Steps:**
1. Check cache hit rate (should be > 30%)
2. Review database query performance
3. Check OpenAI API response times
4. Review Vercel function logs
5. Check for memory/CPU limits
6. Scale if needed

---

## Database Operations

### Backup Database

1. Go to Supabase Dashboard
2. Navigate to Database → Backups
3. Create manual backup
4. Download backup file

### Restore Database

1. Go to Supabase SQL Editor
2. Upload backup file
3. Execute restore
4. Verify data integrity

### Run Migration

1. Go to Supabase SQL Editor
2. Copy migration SQL
3. Execute migration
4. Verify changes applied
5. Test application

### Check Database Size

1. Go to Supabase Dashboard
2. Navigate to Database → Settings
3. View database size
4. Check growth trends

---

## Cache Operations

### Clear Cache

**Clear all formula cache:**
```bash
# Via Upstash Dashboard
# Or via API (if implemented)
```

**Clear user profile cache:**
- Cache auto-expires after 5 minutes
- Or invalidate on profile update

### Check Cache Performance

1. Go to Upstash Dashboard
2. View metrics:
   - Hit rate (target: > 30%)
   - Memory usage
   - Request count
3. Review trends

---

## User Support

### Check User Profile

1. Go to Supabase Dashboard
2. Navigate to Table Editor → profiles
3. Search by email or ID
4. Review profile data

### Reset User Usage

1. Go to Supabase SQL Editor
2. Run:
   ```sql
   UPDATE profiles
   SET usage_count = 0,
       last_reset = NOW()
   WHERE id = 'user-id';
   ```

### Upgrade User to Premium

1. Go to Supabase SQL Editor
2. Run:
   ```sql
   UPDATE profiles
   SET is_premium = true
   WHERE id = 'user-id';
   ```

### Check User Usage History

1. Go to Supabase Dashboard
2. Navigate to Table Editor → usage_history
3. Filter by user_id
4. Review usage patterns

---

## Monitoring

### Key Metrics to Monitor

1. **API Response Time**
   - Target: < 2s (p95)
   - Alert if: > 5s

2. **Error Rate**
   - Target: < 1%
   - Alert if: > 5%

3. **Cache Hit Rate**
   - Target: > 30%
   - Alert if: < 10%

4. **Rate Limit Hits**
   - Monitor for abuse patterns
   - Alert if: Sudden spike

5. **Payment Success Rate**
   - Target: > 95%
   - Alert if: < 90%

### Setting Up Alerts

1. **Sentry Alerts:**
   - Error rate threshold
   - New error types
   - Performance degradation

2. **Vercel Alerts:**
   - Function errors
   - Build failures
   - Deployment issues

3. **Upstash Alerts:**
   - Memory usage
   - Connection errors
   - High latency

---

## Maintenance Windows

### Scheduled Maintenance

1. **Weekly:**
   - Review error logs
   - Check performance metrics
   - Update dependencies (if needed)

2. **Monthly:**
   - Security updates
   - Dependency updates
   - Database optimization

3. **Quarterly:**
   - Full security audit
   - Performance review
   - Cost optimization

### Maintenance Procedure

1. Notify users (if needed)
2. Put app in maintenance mode (if needed)
3. Perform maintenance tasks
4. Verify application health
5. Remove maintenance mode
6. Monitor for issues

---

## Emergency Contacts

- **Development Team:** dev@your-domain.com
- **Infrastructure:** infra@your-domain.com
- **On-Call:** +1-XXX-XXX-XXXX

---

## Escalation Path

1. **Level 1:** Check runbook, try common fixes
2. **Level 2:** Contact development team
3. **Level 3:** Escalate to infrastructure team
4. **Level 4:** Contact external service support

---

## Useful Commands

### Check API Status
```bash
curl https://your-domain.com/api/health
```

### Test Formula Generation
```bash
curl -X POST https://your-domain.com/api/generate \
  -H "Content-Type: application/json" \
  -d '{"input":"test","platform":"excel"}'
```

### Check Database Connection
```bash
# Via Supabase Dashboard SQL Editor
SELECT COUNT(*) FROM profiles;
```

---

## Troubleshooting Guide

### Issue: API Returns 500

**Possible Causes:**
- Database connection issue
- OpenAI API error
- Redis connection issue
- Code error

**Steps:**
1. Check Sentry for error details
2. Review Vercel function logs
3. Check external service status
4. Verify environment variables

### Issue: Users Can't Login

**Possible Causes:**
- Supabase OAuth misconfigured
- Redirect URL incorrect
- Session issue

**Steps:**
1. Check Supabase Auth settings
2. Verify redirect URLs
3. Check browser console for errors
4. Test OAuth flow manually

### Issue: Payments Not Processing

**Possible Causes:**
- Webhook not configured
- Webhook secret incorrect
- Database issue

**Steps:**
1. Check Stripe webhook logs
2. Verify webhook endpoint
3. Check webhook secret
4. Review database for events

---

## Recovery Procedures

### Full Application Recovery

1. Verify all services are up
2. Check database integrity
3. Clear caches if needed
4. Restart Vercel functions
5. Verify health checks
6. Test critical paths

### Database Recovery

1. Restore from backup
2. Verify data integrity
3. Test application
4. Monitor for issues

---

## Post-Incident

After resolving an incident:

1. **Document:**
   - What happened
   - Root cause
   - Resolution steps
   - Prevention measures

2. **Review:**
   - Incident timeline
   - Response time
   - Communication

3. **Improve:**
   - Update runbook
   - Add monitoring
   - Improve procedures

---

## Resources

- [Vercel Status](https://www.vercel-status.com)
- [Supabase Status](https://status.supabase.com)
- [OpenAI Status](https://status.openai.com)
- [Stripe Status](https://status.stripe.com)


