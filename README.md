# Excel Formula Bot

AI-powered Excel and Google Sheets formula generator. Get instant formulas for your spreadsheet problems.

## Features

- 🤖 **AI-Powered**: Uses GPT-4o-mini to generate accurate formulas
- 📊 **Multi-Platform**: Supports both Excel and Google Sheets
- 🔐 **Authentication**: Google OAuth via Supabase
- 💳 **Payments**: Stripe integration for lifetime premium access
- 🚀 **Rate Limiting**: Upstash Redis for guest users, database tracking for registered users
- 📈 **SEO Optimized**: Programmatic SEO pages for common formulas
- 🎨 **Modern UI**: Built with Tailwind CSS and shadcn/ui

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + shadcn/ui
- **Backend/Auth/DB**: Supabase
- **AI Provider**: OpenAI (GPT-4o-mini)
- **Payments**: Stripe Checkout
- **Rate Limiting**: Upstash (Redis)
- **Deployment**: Vercel

## Setup Instructions

### 1. Clone and Install

```bash
npm install
```

### 2. Environment Variables

Create a `.env.local` file in the root directory with the following variables:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# OpenAI
OPENAI_API_KEY=your_openai_api_key

# Upstash Redis
UPSTASH_REDIS_REST_URL=your_upstash_redis_url
UPSTASH_REDIS_REST_TOKEN=your_upstash_redis_token

# Stripe
STRIPE_SECRET_KEY=your_stripe_secret_key
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret

# App URL (for webhooks and redirects)
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Supabase Setup

1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Go to SQL Editor and run the SQL from `supabase-schema.sql`
3. Enable Google OAuth in Authentication > Providers
4. Add your redirect URL: `http://localhost:3000/auth/callback` (for local) and your production URL
5. Copy your project URL and anon key to `.env.local`

### 4. OpenAI Setup

1. Get your API key from [OpenAI Platform](https://platform.openai.com/api-keys)
2. Add it to `.env.local`

### 5. Upstash Setup

1. Create a free Redis database at [upstash.com](https://upstash.com)
2. Copy the REST URL and token to `.env.local`

### 6. Stripe Setup

1. Create a Stripe account at [stripe.com](https://stripe.com)
2. Get your API keys from the Dashboard
3. Create a webhook endpoint pointing to: `https://yourdomain.com/api/webhooks/stripe`
4. Listen for `checkout.session.completed` events
5. Copy the webhook secret to `.env.local`

### 7. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Local Testing Guide

### Quick Start (Minimum Setup)

To test locally, you'll need at minimum:
1. **OpenAI API Key** - Required for formula generation
2. **Supabase** - For database and auth (you can test guest mode without auth)
3. **Upstash** - For guest rate limiting (optional, but recommended)

**Note**: Stripe and full auth can be tested after basic functionality works.

### Step-by-Step Testing

#### 1. Basic Functionality Test (Guest Mode)

1. **Set up minimum environment variables** in `.env.local`:
```env
OPENAI_API_KEY=your_openai_key
UPSTASH_REDIS_REST_URL=your_upstash_url
UPSTASH_REDIS_REST_TOKEN=your_upstash_token
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

2. **Start the development server**:
```bash
npm run dev
```

3. **Test formula generation**:
   - Open http://localhost:3000
   - Enter a formula question (e.g., "How to calculate age from date of birth?")
   - Select Excel or Google Sheets
   - Click "Generate Formula"
   - You should see a generated formula

4. **Test rate limiting**:
   - Generate 3 formulas as a guest
   - On the 4th attempt, you should see: "Daily limit reached. Sign up to get 5 more formulas!"

#### 2. Testing Authentication

1. **Set up Supabase** (if not already done):
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

2. **Run the database schema**:
   - Go to Supabase Dashboard > SQL Editor
   - Copy and paste the contents of `supabase-schema.sql`
   - Click "Run"

3. **Configure Google OAuth**:
   - Go to Supabase Dashboard > Authentication > Providers
   - Enable Google provider
   - Add redirect URL: `http://localhost:3000/auth/callback`
   - Save your Google OAuth credentials

4. **Test login flow**:
   - Click "Sign in with Google"
   - Complete OAuth flow
   - You should be redirected back and see your email in the header

#### 3. Testing Free User Limits

1. **After logging in**, you should see:
   - Your email in the header
   - Usage counter: "Formulas used today: 0/5"

2. **Generate 5 formulas**:
   - Each generation increments the counter
   - On the 6th attempt, you should see: "Daily limit reached. Upgrade to premium for unlimited formulas!"

3. **Test daily reset**:
   - In Supabase, manually update `last_reset` in the profiles table to 25 hours ago
   - Generate another formula - the counter should reset

#### 4. Testing Premium Upgrade (Stripe)

For local testing of Stripe, you'll need to use Stripe CLI for webhooks:

1. **Install Stripe CLI**:
```bash
# macOS
brew install stripe/stripe-cli/stripe

# Or download from: https://stripe.com/docs/stripe-cli
```

2. **Login to Stripe CLI**:
```bash
stripe login
```

3. **Set up Stripe environment variables**:
```env
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

4. **Forward webhooks to local server**:
```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

This will output a webhook secret like `whsec_...`. Add it to `.env.local`:
```env
STRIPE_WEBHOOK_SECRET=whsec_...
```

5. **Test checkout flow**:
   - Click "Upgrade to Premium" button
   - Complete checkout with test card: `4242 4242 4242 4242`
   - Use any future expiry date, any CVC, any ZIP
   - After payment, webhook should fire and upgrade your account
   - Refresh the page - you should see "Premium: Unlimited formulas"

6. **Trigger webhook manually** (if needed):
```bash
# After completing checkout, trigger the webhook
stripe trigger checkout.session.completed
```

#### 5. Testing SEO Pages

1. **Visit formula pages**:
   - http://localhost:3000/formula/how-to-calculate-age-from-dob
   - http://localhost:3000/formula/how-to-vlookup
   - http://localhost:3000/formula/how-to-sum-if

2. **Verify**:
   - Pages load correctly
   - Formula and explanation display
   - "Back to Home" link works
   - "Try Our AI Formula Generator" button works

### Testing Checklist

- [ ] Guest user can generate formulas (3/day limit)
- [ ] Guest rate limit message appears after 3 formulas
- [ ] User can sign in with Google
- [ ] Free user sees usage counter
- [ ] Free user can generate 5 formulas per day
- [ ] Free user sees limit message after 5 formulas
- [ ] Stripe checkout opens when clicking upgrade
- [ ] Payment completes successfully
- [ ] User is upgraded to premium after payment
- [ ] Premium user sees "Unlimited formulas"
- [ ] Premium user can generate unlimited formulas
- [ ] Formula pages (SEO) load correctly
- [ ] Copy button works
- [ ] Platform toggle (Excel/Google Sheets) works

### Troubleshooting

**"Failed to generate formula" error:**
- Check OpenAI API key is correct
- Verify you have API credits
- Check browser console for detailed errors

**Authentication not working:**
- Verify Supabase URL and keys in `.env.local`
- Check redirect URL matches in Supabase dashboard
- Ensure database schema is run (profiles table exists)

**Rate limiting not working:**
- Verify Upstash credentials are correct
- Check Upstash dashboard for request logs
- For registered users, check Supabase profiles table

**Stripe webhook not working:**
- Ensure Stripe CLI is forwarding webhooks
- Check webhook secret matches the one from `stripe listen`
- Verify webhook endpoint is accessible (no auth required)

**Database errors:**
- Run the SQL schema in Supabase SQL Editor
- Check RLS policies are enabled
- Verify service role key has proper permissions

### Testing with Different Scenarios

**Test as Guest:**
- Clear cookies or use incognito mode
- Should see 3 formula limit

**Test as Free User:**
- Sign in with Google
- Should see 5 formula limit
- Counter should update after each generation

**Test Premium:**
- Complete Stripe checkout
- Should see unlimited access
- Counter should show "Premium: Unlimited formulas"

## Database Schema

The application uses a single `profiles` table in Supabase:

- `id`: UUID (linked to Supabase Auth)
- `email`: Text
- `is_premium`: Boolean (default: false)
- `usage_count`: Integer (default: 0)
- `last_reset`: Timestamp (default: now)
- `stripe_customer_id`: Text (nullable)

## Rate Limiting

- **Guest users**: 3 formulas per day (IP-based via Upstash)
- **Free users**: 5 formulas per day (database tracked)
- **Premium users**: Unlimited

Usage resets daily (24 hours from last reset).

## Deployment

### Vercel

1. Push your code to GitHub
2. Import project in Vercel
3. Add all environment variables
4. Deploy

### Webhook Configuration

For Stripe webhooks to work in production:
1. In Stripe Dashboard, add webhook endpoint: `https://yourdomain.com/api/webhooks/stripe`
2. Select event: `checkout.session.completed`
3. Copy the webhook signing secret to `STRIPE_WEBHOOK_SECRET`

## Project Structure

```
/app
  /api
    /generate/route.ts          # Main formula generation API
    /usage/route.ts              # User usage stats
    /create-checkout/route.ts   # Stripe checkout
    /webhooks/stripe/route.ts   # Stripe webhook handler
    /auth/login/route.ts        # Auth login
    /auth/logout/route.ts        # Auth logout
  /auth/callback/route.ts       # OAuth callback
  /formula/[slug]/page.tsx      # SEO formula pages
  /page.tsx                     # Main application page
/components
  /ui/                          # shadcn/ui components
  /auth-button.tsx              # Authentication button
  /upgrade-button.tsx           # Premium upgrade button
/lib
  /supabase/                    # Supabase client utilities
  /openai.ts                    # OpenAI integration
  /stripe.ts                    # Stripe client
  /ratelimit.ts                 # Rate limiting setup
```

## License

MIT
