# Local Testing Guide

This guide helps you test the Excel Formula Bot application locally.

## Prerequisites

Before testing, ensure you have:
- Node.js 18+ installed
- npm or yarn package manager
- A Supabase account (free tier works)
- An OpenAI API key
- An Upstash account (free tier works)
- A Stripe account (for payment testing)

## Quick Test (5 minutes)

### 1. Install Dependencies

```bash
npm install
```

### 2. Create `.env.local`

Create a `.env.local` file with minimum required variables:

```env
# Required for basic functionality
OPENAI_API_KEY=sk-...
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Optional but recommended
UPSTASH_REDIS_REST_URL=https://...
UPSTASH_REDIS_REST_TOKEN=...
```

### 3. Start Development Server

```bash
npm run dev
```

### 4. Test Basic Flow

1. Open http://localhost:3000
2. Enter: "How to calculate sum of column A?"
3. Select "Excel"
4. Click "Generate Formula"
5. You should see a formula appear!

## Full Testing Setup

### Step 1: Environment Variables

Create `.env.local` with all variables:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# OpenAI
OPENAI_API_KEY=sk-...

# Upstash Redis
UPSTASH_REDIS_REST_URL=https://...
UPSTASH_REDIS_REST_TOKEN=...

# Stripe (for payment testing)
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Step 2: Database Setup

1. Go to Supabase Dashboard > SQL Editor
2. Open `supabase-schema.sql`
3. Copy entire contents and paste into SQL Editor
4. Click "Run" to create tables and functions

### Step 3: Test Guest User Flow

```bash
npm run dev
```

1. Open http://localhost:3000 in incognito/private window
2. **Test 1**: Generate 3 formulas
   - Each should work
   - No sign-in required
3. **Test 2**: Try 4th formula
   - Should see error: "Daily limit reached. Sign up to get 5 more formulas!"
   - Status code: 429

### Step 4: Test Authentication

1. **Setup Google OAuth**:
   - Go to Supabase Dashboard > Authentication > Providers
   - Enable "Google"
   - Add redirect URL: `http://localhost:3000/auth/callback`
   - Save Google OAuth credentials

2. **Test Sign In**:
   - Click "Sign in with Google"
   - Complete OAuth flow
   - Should redirect back and show your email

3. **Test Logout**:
   - Click "Logout"
   - Should return to guest state

### Step 5: Test Free User Flow

1. **After signing in**, verify:
   - Email shown in header
   - Usage counter: "Formulas used today: 0/5"

2. **Generate formulas**:
   - Generate 5 formulas
   - Counter should increment: 1/5, 2/5, etc.
   - All 5 should work

3. **Test limit**:
   - Try 6th formula
   - Should see: "Daily limit reached. Upgrade to premium for unlimited formulas!"
   - Status code: 402

4. **Test daily reset** (manual):
   - Go to Supabase Dashboard > Table Editor > profiles
   - Find your user row
   - Edit `last_reset` to 25 hours ago
   - Generate another formula
   - Counter should reset to 1/5

### Step 6: Test Premium Upgrade

1. **Install Stripe CLI**:
```bash
# macOS
brew install stripe/stripe-cli/stripe

# Or download from: https://stripe.com/docs/stripe-cli
```

2. **Login to Stripe**:
```bash
stripe login
```

3. **Forward webhooks** (in a separate terminal):
```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

This outputs a webhook secret. Update `.env.local`:
```env
STRIPE_WEBHOOK_SECRET=whsec_...
```

4. **Restart dev server**:
```bash
npm run dev
```

5. **Test checkout**:
   - Click "Upgrade to Premium" button
   - Use test card: `4242 4242 4242 4242`
   - Expiry: Any future date
   - CVC: Any 3 digits
   - ZIP: Any 5 digits
   - Complete payment

6. **Verify upgrade**:
   - Webhook should trigger (check Stripe CLI terminal)
   - Refresh page
   - Should see: "Premium: Unlimited formulas"
   - Generate 10+ formulas - all should work!

### Step 7: Test SEO Pages

Visit these URLs:
- http://localhost:3000/formula/how-to-calculate-age-from-dob
- http://localhost:3000/formula/how-to-vlookup
- http://localhost:3000/formula/how-to-sum-if

Verify:
- Pages load correctly
- Formula displays
- Explanation shows
- Links work

## Testing Checklist

### Basic Functionality
- [ ] App loads at http://localhost:3000
- [ ] Can generate formula as guest
- [ ] Formula displays correctly
- [ ] Copy button works
- [ ] Platform toggle works

### Rate Limiting
- [ ] Guest: 3 formulas work
- [ ] Guest: 4th formula blocked
- [ ] Free user: 5 formulas work
- [ ] Free user: 6th formula blocked

### Authentication
- [ ] Can sign in with Google
- [ ] Email displays after login
- [ ] Can logout
- [ ] Usage counter appears when logged in

### Payments
- [ ] Upgrade button visible
- [ ] Stripe checkout opens
- [ ] Test payment works
- [ ] User upgraded after payment
- [ ] Premium badge appears

### Edge Cases
- [ ] Invalid formula requests handled
- [ ] Network errors handled gracefully
- [ ] Loading states show correctly
- [ ] Error messages are clear

## Common Issues

### "Failed to generate formula"
- **Solution**: Check OpenAI API key, verify credits

### "Daily limit reached" too early
- **Solution**: Check Upstash credentials, verify Redis connection

### Authentication redirect loop
- **Solution**: Verify redirect URL in Supabase matches exactly: `http://localhost:3000/auth/callback`

### Webhook not triggering
- **Solution**: Ensure Stripe CLI is running and forwarding to correct port

### Database errors
- **Solution**: Run SQL schema again, check RLS policies are enabled

## Test Cards (Stripe)

Use these test cards in Stripe checkout:

**Success:**
- Card: `4242 4242 4242 4242`
- Any future expiry, any CVC

**Requires 3D Secure:**
- Card: `4000 0025 0000 3155`

**Declined:**
- Card: `4000 0000 0000 0002`

## Next Steps

After local testing passes:
1. Deploy to Vercel
2. Update environment variables in Vercel dashboard
3. Configure production webhooks
4. Test production deployment


