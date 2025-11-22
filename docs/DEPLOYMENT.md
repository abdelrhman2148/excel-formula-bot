# Deployment Guide

## Overview

This guide covers deploying the Excel Formula Bot application to production.

---

## Prerequisites

- Node.js 18+ installed
- Vercel account
- Supabase project
- OpenAI API key
- Upstash Redis instance
- Stripe account

---

## Environment Setup

### 1. Supabase Setup

1. Create a new Supabase project
2. Run the database schema:
   ```bash
   # Copy contents of supabase-schema.sql
   # Paste into Supabase SQL Editor
   # Execute
   ```
3. Enable Google OAuth in Authentication settings
4. Get your Supabase URL and keys

### 2. OpenAI Setup

1. Create OpenAI account
2. Generate API key
3. Add billing information
4. Note your API key

### 3. Upstash Setup

1. Create Upstash account
2. Create Redis database
3. Get REST URL and token

### 4. Stripe Setup

1. Create Stripe account
2. Create product for premium ($19 lifetime)
3. Get API keys
4. Set up webhook endpoint

---

## Vercel Deployment

### Step 1: Connect Repository

1. Go to [Vercel Dashboard](https://vercel.com)
2. Click "New Project"
3. Import your GitHub repository
4. Select the repository

### Step 2: Configure Project

**Framework Preset:** Next.js  
**Root Directory:** `./`  
**Build Command:** `npm run build`  
**Output Directory:** `.next`

### Step 3: Environment Variables

Add all required environment variables in Vercel dashboard:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# OpenAI
OPENAI_API_KEY=sk-...

# Upstash Redis
UPSTASH_REDIS_REST_URL=https://...
UPSTASH_REDIS_REST_TOKEN=...

# Stripe
STRIPE_SECRET_KEY=sk_live_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

# App
NEXT_PUBLIC_APP_URL=https://your-domain.com

# Sentry (optional)
SENTRY_DSN=https://...
NEXT_PUBLIC_SENTRY_DSN=https://...
```

### Step 4: Deploy

1. Click "Deploy"
2. Wait for build to complete
3. Verify deployment

---

## Database Migration

### Initial Setup

1. Connect to Supabase SQL Editor
2. Run `supabase-schema.sql`
3. Verify tables created

### Running Migrations

1. Go to Supabase SQL Editor
2. Copy migration SQL
3. Execute migration
4. Verify changes

---

## Stripe Webhook Configuration

### Step 1: Get Webhook URL

Your webhook URL will be:
```
https://your-domain.com/api/webhooks/stripe
```

### Step 2: Configure in Stripe

1. Go to Stripe Dashboard → Webhooks
2. Click "Add endpoint"
3. Enter webhook URL
4. Select events:
   - `checkout.session.completed`
5. Copy webhook signing secret

### Step 3: Add to Environment Variables

Add `STRIPE_WEBHOOK_SECRET` to Vercel environment variables.

---

## Post-Deployment Checklist

### Database
- [ ] Tables created
- [ ] RLS policies enabled
- [ ] Functions created
- [ ] Triggers active

### Authentication
- [ ] Google OAuth configured
- [ ] Redirect URLs set
- [ ] Test login flow

### Payments
- [ ] Stripe webhook configured
- [ ] Test payment flow
- [ ] Verify webhook processing

### Monitoring
- [ ] Sentry configured
- [ ] Error tracking active
- [ ] Analytics enabled

### Performance
- [ ] Cache working
- [ ] Rate limiting active
- [ ] Health checks passing

---

## Staging Environment

### Setup

1. Create separate Vercel project for staging
2. Use separate Supabase project
3. Use Stripe test mode
4. Configure environment variables

### Testing

1. Deploy to staging
2. Run full test suite
3. Test all user flows
4. Verify integrations

---

## Rollback Procedure

### Vercel Rollback

1. Go to Vercel Dashboard
2. Select project
3. Go to "Deployments"
4. Find previous deployment
5. Click "..." → "Promote to Production"

### Database Rollback

1. Go to Supabase SQL Editor
2. Run rollback migration
3. Verify data integrity

---

## Monitoring

### Health Checks

Monitor these endpoints:
- `GET /api/health` - Service status
- `GET /api/ready` - Readiness

### Metrics to Watch

- API response times
- Error rates
- Cache hit rates
- Rate limit hits
- Payment success rate

---

## Troubleshooting

### Build Failures

1. Check build logs in Vercel
2. Verify environment variables
3. Check Node.js version
4. Review dependency issues

### Runtime Errors

1. Check Vercel function logs
2. Review Sentry errors
3. Check database connectivity
4. Verify API keys

### Performance Issues

1. Check cache hit rates
2. Review database queries
3. Monitor external API calls
4. Check bundle size

---

## Security Checklist

- [ ] Environment variables secured
- [ ] API keys rotated regularly
- [ ] Database RLS enabled
- [ ] Rate limiting active
- [ ] Input validation working
- [ ] Error messages sanitized
- [ ] HTTPS enforced
- [ ] CORS configured

---

## Maintenance

### Regular Tasks

1. **Weekly:**
   - Review error logs
   - Check performance metrics
   - Review security alerts

2. **Monthly:**
   - Update dependencies
   - Review usage analytics
   - Check database size

3. **Quarterly:**
   - Security audit
   - Performance review
   - Cost optimization

---

## Support

For deployment issues:
- Check Vercel documentation
- Review Supabase guides
- Contact support: dev@your-domain.com

---

## Resources

- [Vercel Documentation](https://vercel.com/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [Next.js Deployment](https://nextjs.org/docs/deployment)


