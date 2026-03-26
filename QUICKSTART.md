# SubTrack - Quick Start Guide

## 🚀 Prerequisites

- Node.js 18+ installed
- Supabase account (free)
- Google Cloud account (for OAuth)
- PayU account (for payments, optional for demo)

## ⚡ 5-Minute Setup

### 1. Install Dependencies

```bash
cd /home/openclaw/.openclaw/workspace/subtrack
npm install
```

### 2. Set Up Supabase (5 min)

1. Go to https://supabase.com
2. Click "New Project"
3. Create a free project (use any region)
4. Wait for setup (takes 1-2 min)
5. Go to **SQL Editor** (left sidebar)
6. Copy-paste content from `supabase-schema.sql`
7. Click **Run** (bottom-right)

### 3. Get Supabase Credentials

1. Go to **Settings** > **API** (left sidebar)
2. Copy these values:
   ```
   Project URL
   anon/public key
   service_role secret
   ```

### 4. Create Environment File

```bash
# Create .env.local file in subtrack folder
cp .env.example .env.local
```

Edit `.env.local` and add Supabase credentials:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=any_random_string_here
```

### 5. Run Development Server

```bash
npm run dev
```

Open browser: http://localhost:3000

## ✅ Test the App

### 1. Sign Up
1. Click "Get Started Free" or "/register"
2. Fill in name, email, password
3. Click "Create Account"
4. You'll be redirected to dashboard

### 2. Add Subscription
1. On dashboard, click "Add New"
2. Fill in:
   - Service name (e.g., "Netflix")
   - Amount (e.g., 499)
   - Billing cycle (monthly/yearly)
   - Next billing date
3. Click "Add Subscription"

### 3. Check Dashboard
- See your subscription in the list
- Check monthly spending stats
- View insights panel

### 4. Test Admin Dashboard
1. Set up admin by running this in Supabase SQL Editor:
```sql
UPDATE profiles 
SET role = 'admin' 
WHERE email = 'your_email@example.com';
```
2. Log out and log back in
3. Visit: http://localhost:3000/admin
4. See all users, block/unblock functionality, revenue stats

### 5. Test Payment Flow (Demo)
1. If on free plan, click "Upgrade to Pro" button
2. Visit /upgrade page
3. Click "Upgrade Now" on Pro plan
4. Payment will be simulated (demo mode)
5. You'll be upgraded to Pro

## 🔧 To Add Real Features

### Enable Google OAuth Login

1. Go to Google Cloud Console
2. Create OAuth 2.0 credentials
3. Add to Supabase:
   - Settings > Authentication > Providers > Google
   - Paste Client ID and Secret

### Enable PayU Real Payments

1. Get PayU credentials (dashboard.payu.in)
2. Add to `.env.local`:
```bash
PAYU_MERCHANT_KEY=your_key
PAYU_MERCHANT_SALT=your_salt
PAYU_BASE_URL=https://test.payu.in
```
3. Update payment routes (see README.md)

### Enable Gmail Integration

1. Enable Gmail API in Google Cloud Console
2. Add OAuth credentials
3. Create API routes (see README.md - Gmail Integration section)

## 📦 Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
```

## 🐛 Common Issues

### "Database connection failed"
- Check Supabase URL and keys in `.env.local`
- Make sure you ran `supabase-schema.sql`

### "Auth required" error
- Make sure you're logged in
- Check `.env.local` has correct Supabase config

### "Payment not found"
- Make sure payment was created via `/api/payment/create`
- Check database in Supabase > Table Editor > payments

## 🎨 Customization

### Change Colors

Edit `tailwind.config.js`:

```javascript
theme: {
  extend: {
    colors: {
      primary: '#3b82f6',  // Primary color
      background: '#0f172a',  // Dark background
      // ...
    }
  }
}
```

### Change Plans

Edit `app/upgrade/page.tsx` and update pricing:
```typescript
<span className="text-4xl font-bold">₹299</span>  // Change ₹199 to ₹299
```

## 📊 Database Tables

You can view data in Supabase:
- Go to https://supabase.com/dashboard
- Click your project
- Go to **Table Editor** (left sidebar)
- See tables: profiles, subscriptions, payments, etc.

## 🚀 Deploy to Vercel

When ready to deploy:

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

Follow prompts and Vercel will deploy your app!

Add environment variables in Vercel dashboard after deployment.

---

**Need help?** Check full README.md for detailed documentation.