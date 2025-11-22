# Where to Find API Keys and Configuration Values

This guide shows you exactly where to find each value needed for `.env.local`.

## Lines 2-5: Supabase Values

### Line 2: `NEXT_PUBLIC_SUPABASE_URL`
**Where to find:**
1. Go to [supabase.com](https://supabase.com) and sign in
2. Select your project (or create a new one)
3. Go to **Settings** (gear icon in left sidebar)
4. Click **API** in the settings menu
5. Under **Project URL**, copy the URL
   - Example: `https://xxxxxxxxxxxxx.supabase.co`

### Line 3: `NEXT_PUBLIC_SUPABASE_ANON_KEY`
**Where to find:**
1. Same location as above (Settings > API)
2. Under **Project API keys**
3. Copy the **`anon` `public`** key (not the service_role key)
   - This is the key labeled "anon public"
   - Example: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`

### Line 4: `SUPABASE_SERVICE_ROLE_KEY`
**Where to find:**
1. Same location (Settings > API)
2. Under **Project API keys**
3. Copy the **`service_role` `secret`** key
   - ⚠️ **WARNING**: This key has admin access. Keep it secret!
   - Click "Reveal" to show it
   - Example: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`

**Visual Guide:**
```
Supabase Dashboard
└── Your Project
    └── Settings (⚙️)
        └── API
            ├── Project URL → NEXT_PUBLIC_SUPABASE_URL
            └── Project API keys
                ├── anon public → NEXT_PUBLIC_SUPABASE_ANON_KEY
                └── service_role secret → SUPABASE_SERVICE_ROLE_KEY
```

---

## Line 7: OpenAI API Key

### `OPENAI_API_KEY`
**Where to find:**
1. Go to [platform.openai.com](https://platform.openai.com)
2. Sign in or create an account
3. Click your profile icon (top right)
4. Select **API keys**
5. Click **Create new secret key**
6. Give it a name (e.g., "Excel Formula Bot")
7. Copy the key immediately (you won't see it again!)
   - Example: `sk-proj-xxxxxxxxxxxxxxxxxxxxx`

**Note:** You need to add billing/payment method to use the API.

---

## Lines 10-11: Upstash Redis Values

### Line 10: `UPSTASH_REDIS_REST_URL`
### Line 11: `UPSTASH_REDIS_REST_TOKEN`
**Where to find:**
1. Go to [upstash.com](https://upstash.com) and sign in
2. Click **Create Database** (or select existing)
3. Choose **Redis** database type
4. Select **Global** or **Regional** (free tier available)
5. Click **Create**
6. Once created, you'll see:
   - **REST URL** → Copy to `UPSTASH_REDIS_REST_URL`
     - Example: `https://xxxxx.upstash.io`
   - **REST TOKEN** → Copy to `UPSTASH_REDIS_REST_TOKEN`
     - Example: `AXxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`

**Visual Guide:**
```
Upstash Dashboard
└── Your Database
    └── Details
        ├── REST URL → UPSTASH_REDIS_REST_URL
        └── REST TOKEN → UPSTASH_REDIS_REST_TOKEN
```

---

## Lines 14-16: Stripe Values

### Line 14: `STRIPE_SECRET_KEY`
### Line 15: `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
**Where to find:**
1. Go to [stripe.com](https://stripe.com) and sign in
2. Make sure you're in **Test mode** (toggle in top right)
3. Go to **Developers** > **API keys**
4. You'll see:
   - **Publishable key** → Copy to `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
     - Example: `pk_test_xxxxxxxxxxxxxxxxxxxxx`
   - **Secret key** → Click "Reveal test key" → Copy to `STRIPE_SECRET_KEY`
     - Example: `sk_test_xxxxxxxxxxxxxxxxxxxxx`

### Line 16: `STRIPE_WEBHOOK_SECRET`
**Where to find (for local testing):**
1. Install Stripe CLI: `brew install stripe/stripe-cli/stripe`
2. Login: `stripe login`
3. Forward webhooks: `stripe listen --forward-to localhost:3000/api/webhooks/stripe`
4. Copy the webhook secret that appears (starts with `whsec_`)

**For production:**
1. Stripe Dashboard > Developers > Webhooks
2. Add endpoint: `https://yourdomain.com/api/webhooks/stripe`
3. Select event: `checkout.session.completed`
4. Copy the **Signing secret**

---

## Line 19: App URL

### `NEXT_PUBLIC_APP_URL`
**For local development:**
```
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**For production:**
```
NEXT_PUBLIC_APP_URL=https://yourdomain.com
```

---

## Quick Setup Checklist

### Minimum Setup (Basic Testing)
- [ ] OpenAI API Key (Line 7) - **REQUIRED**
- [ ] NEXT_PUBLIC_APP_URL (Line 19) - Set to `http://localhost:3000`

### Full Setup (All Features)
- [ ] Supabase URL (Line 2)
- [ ] Supabase Anon Key (Line 3)
- [ ] Supabase Service Role Key (Line 4)
- [ ] OpenAI API Key (Line 7)
- [ ] Upstash REST URL (Line 10)
- [ ] Upstash REST Token (Line 11)
- [ ] Stripe Secret Key (Line 14)
- [ ] Stripe Publishable Key (Line 15)
- [ ] Stripe Webhook Secret (Line 16) - Get from Stripe CLI
- [ ] App URL (Line 19)

---

## Need Help?

- **Supabase**: [docs.supabase.com](https://docs.supabase.com)
- **OpenAI**: [platform.openai.com/docs](https://platform.openai.com/docs)
- **Upstash**: [docs.upstash.com](https://docs.upstash.com)
- **Stripe**: [stripe.com/docs](https://stripe.com/docs)

