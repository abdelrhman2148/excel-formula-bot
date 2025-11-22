# Architecture Documentation

## Overview

Excel Formula Bot is a Next.js 14 application that generates Excel and Google Sheets formulas using OpenAI's GPT-4o-mini model.

---

## System Architecture

```
┌─────────────┐
│   Client    │
│  (Browser)   │
└──────┬──────┘
       │
       │ HTTPS
       │
┌──────▼─────────────────────────────────────┐
│         Next.js 14 (App Router)            │
│  ┌──────────────────────────────────────┐ │
│  │  Frontend (React + TypeScript)        │ │
│  └──────────────────────────────────────┘ │
│  ┌──────────────────────────────────────┐ │
│  │  API Routes (Server Actions)         │ │
│  └──────────────────────────────────────┘ │
└──────┬─────────────────────────────────────┘
       │
       ├──────────┬──────────┬──────────┐
       │          │          │          │
┌──────▼──┐ ┌─────▼────┐ ┌──▼─────┐ ┌─▼──────┐
│ OpenAI  │ │ Supabase │ │ Upstash│ │ Stripe │
│   API   │ │   (DB)   │ │ Redis  │ │Payment │
└─────────┘ └──────────┘ └─────────┘ └────────┘
```

---

## Technology Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **shadcn/ui** - UI components
- **React 19** - UI library

### Backend
- **Next.js API Routes** - Server-side API
- **Server Actions** - Server-side mutations
- **Supabase** - Database and authentication
- **OpenAI API** - AI formula generation
- **Upstash Redis** - Caching and rate limiting
- **Stripe** - Payment processing

### Infrastructure
- **Vercel** - Hosting and deployment
- **Supabase** - PostgreSQL database
- **Upstash** - Redis cache
- **Sentry** - Error tracking

---

## Application Structure

```
excel-formula-bot/
├── app/                    # Next.js App Router
│   ├── api/                # API routes
│   ├── admin/              # Admin dashboard
│   ├── formula/            # SEO formula pages
│   └── page.tsx            # Main page
├── components/             # React components
│   ├── ui/                 # shadcn/ui components
│   └── ...                 # Custom components
├── lib/                    # Library code
│   ├── supabase/           # Supabase utilities
│   ├── cache/              # Caching logic
│   ├── validation/         # Input validation
│   ├── errors/             # Error handling
│   ├── analytics/          # Analytics
│   └── ...                 # Other utilities
├── types/                  # TypeScript types
├── docs/                   # Documentation
└── tests/                  # Tests
```

---

## Data Flow

### Formula Generation Flow

```
1. User submits request
   ↓
2. API Route validates input
   ↓
3. Check rate limits (Redis)
   ↓
4. Check cache (Redis)
   ├─ Cache HIT → Return cached result
   └─ Cache MISS → Continue
   ↓
5. Check user usage (Supabase)
   ├─ Limit reached → Return 402
   └─ Within limit → Continue
   ↓
6. Call OpenAI API
   ↓
7. Parse and validate response
   ↓
8. Cache result (Redis)
   ↓
9. Update usage count (Supabase)
   ↓
10. Return result to user
```

### Authentication Flow

```
1. User clicks "Sign in with Google"
   ↓
2. Redirect to Supabase OAuth
   ↓
3. User authenticates with Google
   ↓
4. Supabase creates/updates user
   ↓
5. Trigger creates profile (if new user)
   ↓
6. Redirect back to app
   ↓
7. Session established
```

### Payment Flow

```
1. User clicks "Upgrade"
   ↓
2. Create Stripe Checkout session
   ↓
3. User completes payment
   ↓
4. Stripe webhook received
   ↓
5. Verify webhook signature
   ↓
6. Check idempotency (database)
   ↓
7. Update user profile (is_premium = true)
   ↓
8. Invalidate cache
   ↓
9. Return success
```

---

## Database Schema

### Profiles Table

```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  email TEXT NOT NULL,
  is_premium BOOLEAN DEFAULT false,
  usage_count INTEGER DEFAULT 0,
  last_reset TIMESTAMP DEFAULT now(),
  stripe_customer_id TEXT,
  version INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);
```

### Usage History Table

```sql
CREATE TABLE usage_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id),
  input TEXT NOT NULL,
  platform TEXT NOT NULL,
  complexity TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT now()
);
```

### Webhook Events Table

```sql
CREATE TABLE webhook_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id TEXT UNIQUE NOT NULL,
  event_type TEXT NOT NULL,
  processed BOOLEAN DEFAULT false,
  metadata JSONB,
  created_at TIMESTAMP DEFAULT now()
);
```

---

## Caching Strategy

### Formula Cache
- **TTL:** 24 hours
- **Key:** Hash of (input + platform)
- **Storage:** Redis
- **Purpose:** Reduce OpenAI API calls

### Profile Cache
- **TTL:** 5 minutes
- **Key:** User ID
- **Storage:** Redis
- **Purpose:** Reduce database queries
- **Invalidation:** On profile update

### Request Deduplication
- **TTL:** 30 seconds
- **Key:** Hash of (input + platform + userId)
- **Storage:** Redis
- **Purpose:** Prevent duplicate processing

---

## Security

### Input Validation
- Zod schema validation
- Input sanitization
- Length limits (2000 chars)
- Type checking

### Rate Limiting
- IP-based for guests (Upstash)
- User-based for authenticated (Database)
- Sliding window algorithm

### Authentication
- Supabase Auth (Google OAuth)
- Row Level Security (RLS)
- Session management

### API Security
- Request size limits
- Content-type validation
- Error message sanitization
- Request ID tracking

---

## Error Handling

### Error Types

1. **ValidationError** (400) - Invalid input
2. **RateLimitError** (429) - Rate limit exceeded
3. **PaymentRequiredError** (402) - Premium required
4. **ExternalServiceError** (502) - External API failure
5. **InternalServerError** (500) - Server error

### Error Flow

```
Error occurs
  ↓
Classify error type
  ↓
Log error (structured logging)
  ↓
Send to Sentry (if production)
  ↓
Return user-friendly message
  ↓
Include request ID for debugging
```

---

## Monitoring & Observability

### Logging
- **Structured logging** with Pino
- **Request IDs** for tracing
- **Log levels:** error, warn, info, debug

### Error Tracking
- **Sentry** for error monitoring
- **Error classification**
- **Alert thresholds**

### Analytics
- **Event tracking** for user actions
- **Business metrics** dashboard
- **Performance metrics**

### Health Checks
- `/api/health` - Service status
- `/api/ready` - Readiness check

---

## Performance Optimizations

### Caching
- Formula caching (24h)
- Profile caching (5m)
- Response caching (ISR)

### Database
- Optimistic locking
- Indexed queries
- Connection pooling

### API
- Request deduplication
- Streaming responses (future)
- Compression

### Frontend
- Code splitting
- Lazy loading
- Image optimization

---

## Deployment

### Environments

1. **Development** - Local
2. **Staging** - Preview deployments
3. **Production** - Main deployment

### CI/CD

- **GitHub Actions** for CI
- **Vercel** for deployment
- **Automated testing**
- **Pre-deployment checks**

---

## Scalability

### Current Capacity
- Handles ~1000 requests/day
- Single region deployment
- Vertical scaling

### Future Improvements
- Horizontal scaling
- Multi-region deployment
- CDN for static assets
- Database read replicas

---

## Security Considerations

1. **Input Sanitization** - All user inputs validated
2. **Rate Limiting** - Prevents abuse
3. **Authentication** - Secure session management
4. **Row Level Security** - Database-level access control
5. **Error Handling** - No sensitive data in errors
6. **Webhook Security** - Signature verification
7. **Environment Variables** - Secure secret management

---

## Future Enhancements

1. **Streaming Responses** - Real-time formula generation
2. **Formula History** - User formula library
3. **Formula Sharing** - Share formulas with others
4. **Advanced Analytics** - Usage insights
5. **Multi-language Support** - Internationalization
6. **Mobile App** - Native mobile experience

---

## Decision Records

See `docs/ADRs/` for architecture decision records.

---

## Contact

For architecture questions, contact: dev@your-domain.com


