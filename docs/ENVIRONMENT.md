# Environment Variables Guide

## Overview

This guide documents all environment variables used in the Excel Formula Bot application.

---

## Required Variables

### Supabase

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```

**Description:**
- `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL (public, safe to expose)
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Supabase anonymous key (public, safe to expose)
- `SUPABASE_SERVICE_ROLE_KEY` - Supabase service role key (secret, server-side only)

**Where to find:**
- Supabase Dashboard → Settings → API

---

### OpenAI

```env
OPENAI_API_KEY=sk-...
```

**Description:**
- API key for OpenAI GPT-4o-mini model

**Where to find:**
- OpenAI Dashboard → API Keys

**Security:**
- ⚠️ **SECRET** - Never expose in client-side code
- Server-side only

---

### Upstash Redis

```env
UPSTASH_REDIS_REST_URL=https://xxx.upstash.io
UPSTASH_REDIS_REST_TOKEN=xxx
```

**Description:**
- Redis REST URL and token for caching and rate limiting

**Where to find:**
- Upstash Dashboard → Your Database → REST API

**Security:**
- ⚠️ **SECRET** - Server-side only

---

### Stripe

```env
STRIPE_SECRET_KEY=sk_live_... (production) or sk_test_... (staging)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_... (production) or pk_test_... (staging)
STRIPE_WEBHOOK_SECRET=whsec_...
```

**Description:**
- Stripe API keys for payment processing
- Webhook secret for verifying webhook signatures

**Where to find:**
- Stripe Dashboard → Developers → API Keys
- Stripe Dashboard → Developers → Webhooks → Signing secret

**Security:**
- `STRIPE_SECRET_KEY` - ⚠️ **SECRET** - Server-side only
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` - Public (safe to expose)
- `STRIPE_WEBHOOK_SECRET` - ⚠️ **SECRET** - Server-side only

---

### Application

```env
NEXT_PUBLIC_APP_URL=https://your-domain.com
```

**Description:**
- Your application's public URL
- Used for OAuth redirects and webhooks

**Examples:**
- Production: `https://excelformulabot.com`
- Staging: `https://staging.excelformulabot.com`
- Local: `http://localhost:3000`

---

## Optional Variables

### Sentry (Error Tracking)

```env
SENTRY_DSN=https://xxx@sentry.io/xxx
NEXT_PUBLIC_SENTRY_DSN=https://xxx@sentry.io/xxx
SENTRY_AUTH_TOKEN=xxx
```

**Description:**
- Sentry DSN for error tracking
- Auth token for releases

**Where to find:**
- Sentry Dashboard → Settings → Projects → Client Keys

**Security:**
- `SENTRY_DSN` - Public (safe to expose)
- `SENTRY_AUTH_TOKEN` - ⚠️ **SECRET** - Server-side only

---

### Logging

```env
LOG_LEVEL=info
```

**Description:**
- Logging level: `debug`, `info`, `warn`, `error`
- Default: `info` (production), `debug` (development)

**Options:**
- `debug` - All logs (development)
- `info` - Info and above (production)
- `warn` - Warnings and errors only
- `error` - Errors only

---

### Node Environment

```env
NODE_ENV=production
```

**Description:**
- Node.js environment
- Automatically set by Vercel/deployment platform

**Options:**
- `development` - Local development
- `staging` - Staging environment
- `production` - Production environment

---

## Environment-Specific Configurations

### Development (.env.local)

```env
# Use test/development keys
NODE_ENV=development
LOG_LEVEL=debug
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

### Staging (.env.staging)

```env
# Use staging/test keys
NODE_ENV=staging
LOG_LEVEL=debug
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
NEXT_PUBLIC_APP_URL=https://staging.yourapp.com
```

### Production (.env.production)

```env
# Use production keys
NODE_ENV=production
LOG_LEVEL=info
STRIPE_SECRET_KEY=sk_live_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
NEXT_PUBLIC_APP_URL=https://yourapp.com
```

---

## Security Best Practices

### 1. Never Commit Secrets

- ✅ Add `.env.local` to `.gitignore`
- ✅ Use `.env.example` for templates
- ✅ Use environment variables in CI/CD

### 2. Rotate Keys Regularly

- Rotate API keys quarterly
- Rotate after security incidents
- Use different keys per environment

### 3. Use Least Privilege

- Use `anon` key for client-side
- Use `service_role` key only server-side
- Limit API key permissions

### 4. Monitor Key Usage

- Monitor API key usage
- Set up alerts for unusual activity
- Review access logs regularly

---

## Validation

The application validates environment variables on startup:

```typescript
// lib/config/startup-validation.ts
validateStartup()
```

**Checks:**
- All required variables present
- Format validation
- Warnings for missing optional variables

---

## Setting Up in Vercel

### Step 1: Go to Project Settings

1. Vercel Dashboard → Your Project
2. Settings → Environment Variables

### Step 2: Add Variables

Add each variable:
- **Key:** Variable name (e.g., `OPENAI_API_KEY`)
- **Value:** Variable value
- **Environment:** Select environment(s)

### Step 3: Deploy

Variables are automatically available after deployment.

---

## Troubleshooting

### Variable Not Found

**Error:** `Missing required environment variable: XXX`

**Solution:**
1. Check variable name (case-sensitive)
2. Verify variable is set in Vercel
3. Redeploy after adding variable

### Wrong Value

**Error:** API calls failing

**Solution:**
1. Verify key is correct
2. Check key hasn't expired
3. Ensure correct environment (test vs live)

### Client-Side Access

**Error:** Variable undefined in browser

**Solution:**
- Only `NEXT_PUBLIC_*` variables are available client-side
- Use `NEXT_PUBLIC_` prefix for client variables
- Server variables are server-side only

---

## Quick Reference

| Variable | Required | Client | Secret | Description |
|----------|----------|--------|--------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | ✅ | ❌ | Supabase URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | ✅ | ❌ | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ | ❌ | ✅ | Supabase service key |
| `OPENAI_API_KEY` | ✅ | ❌ | ✅ | OpenAI API key |
| `UPSTASH_REDIS_REST_URL` | ✅ | ❌ | ✅ | Redis URL |
| `UPSTASH_REDIS_REST_TOKEN` | ✅ | ❌ | ✅ | Redis token |
| `STRIPE_SECRET_KEY` | ✅ | ❌ | ✅ | Stripe secret key |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | ✅ | ✅ | ❌ | Stripe publishable key |
| `STRIPE_WEBHOOK_SECRET` | ✅ | ❌ | ✅ | Webhook secret |
| `NEXT_PUBLIC_APP_URL` | ✅ | ✅ | ❌ | App URL |
| `SENTRY_DSN` | ❌ | ✅ | ❌ | Sentry DSN |
| `LOG_LEVEL` | ❌ | ❌ | ❌ | Log level |

---

## Resources

- [Next.js Environment Variables](https://nextjs.org/docs/basic-features/environment-variables)
- [Vercel Environment Variables](https://vercel.com/docs/concepts/projects/environment-variables)
- [Supabase Environment Variables](https://supabase.com/docs/guides/getting-started/local-development#environment-variables)

---

## Support

For environment variable issues:
- Check variable names (case-sensitive)
- Verify values are correct
- Check environment (dev/staging/prod)
- Contact: dev@your-domain.com


