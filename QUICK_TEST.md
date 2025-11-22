# Quick Test Guide

## 🚀 Server Status

The development server should be running at: **http://localhost:3000**

## ✅ Quick Test Checklist

### 1. Basic Functionality Test (2 minutes)

1. **Open the app:**
   - Go to http://localhost:3000 in your browser
   - You should see the "Excel Formula Bot" interface

2. **Test formula generation:**
   - Enter: "How to calculate the sum of column A?"
   - Select "Excel" (or "Google Sheets")
   - Click "Generate Formula"
   - ✅ You should see a formula appear!

3. **Test copy button:**
   - Click the copy icon next to the formula
   - ✅ Should show "Formula copied to clipboard!" toast

### 2. Test Rate Limiting (Guest User)

1. **Generate 3 formulas** (as a guest, no login required)
   - Each should work successfully
   - ✅ All 3 should generate formulas

2. **Try 4th formula:**
   - ✅ Should see error: "Daily limit reached. Sign up to get 5 more formulas per day!"

### 3. Test Platform Toggle

1. **Switch between Excel and Google Sheets:**
   - Click "Excel" button
   - Click "Google Sheets" button
   - ✅ Button should highlight the selected platform
   - Generate a formula for each
   - ✅ Formulas should be appropriate for the selected platform

### 4. Test Authentication (If Supabase is configured)

1. **Click "Sign in with Google":**
   - ✅ Should redirect to Google OAuth
   - Complete sign-in
   - ✅ Should redirect back and show your email

2. **Check usage counter:**
   - ✅ Should see "Formulas used today: 0/5"

3. **Generate 5 formulas:**
   - ✅ Counter should increment: 1/5, 2/5, etc.
   - All 5 should work

4. **Try 6th formula:**
   - ✅ Should see: "Daily limit reached. Upgrade to premium for unlimited formulas!"

### 5. Test SEO Pages

Visit these URLs:
- http://localhost:3000/formula/how-to-calculate-age-from-dob
- http://localhost:3000/formula/how-to-vlookup
- http://localhost:3000/formula/how-to-sum-if

✅ Each page should:
- Load correctly
- Show formula and explanation
- Have working "Back to Home" link
- Have working "Try Our AI Formula Generator" button

## 🐛 Troubleshooting

### Server won't start?
```bash
# Check if port 3000 is in use
lsof -ti:3000

# Kill process if needed
kill -9 $(lsof -ti:3000)

# Restart server
npm run dev
```

### "Failed to generate formula" error?
- Check OpenAI API key in `.env.local`
- Verify you have OpenAI API credits
- Check browser console for detailed errors

### Rate limiting not working?
- If you have Upstash configured, check credentials
- For registered users, check Supabase database

### Authentication not working?
- Verify Supabase URL and keys in `.env.local`
- Check redirect URL in Supabase dashboard matches: `http://localhost:3000/auth/callback`

## 📝 What to Test Next

After basic testing works:
1. Set up Supabase for full auth testing
2. Set up Upstash for rate limiting
3. Set up Stripe for payment testing (requires Stripe CLI)

See `TESTING.md` for complete testing guide.


