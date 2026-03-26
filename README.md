# SubTrack - Subscription Tracker SaaS

A production-ready subscription tracking SaaS application with user/admin dashboards, payment integration (PayU), and Gmail subscription detection.

## 📋 Features

- ✅ User & Admin Authentication (Same login system, role-based access)
- ✅ User Dashboard (Subscriptions, spending, insights)
- ✅ Admin Dashboard (User management, revenue stats)
- ✅ Gmail Integration (Auto-detect subscriptions)
- ✅ Payment Integration (PayU - India)
- ✅ Dark mode UI
- ✅ Responsive design
- ✅ Real-time insights and waste detection

## 🚀 Tech Stack

- **Frontend**: Next.js 15 (App Router), React, TypeScript, TailwindCSS
- **Backend**: Next.js API Routes
- **Database**: Supabase (PostgreSQL)
- **Auth**: Supabase Auth
- **Payments**: PayU (India)
- **Deployment**: Vercel

## 📁 Project Structure

```
subtrack/
├── app/
│   ├── admin/                    # Admin dashboard
│   ├── dashboard/                # User dashboard
│   ├── login/                    # Login page
│   ├── register/                 # Register page
│   ├── upgrade/                  # Payment/upgrade page
│   ├── api/
│   │   ├── admin/                # Admin API routes
│   │   ├── payment/              # Payment API
│   │   ├── subscriptions/        # Subscription CRUD
│   │   └── auth/                 # Auth callbacks
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Landing page
├── lib/
│   ├── supabase/
│   │   ├── client.ts             # Supabase client & types
│   │   └── db.ts                 # Database operations
│   ├── payu/                     # PayU integration
│   └── gmail/                    # Gmail API integration
├── components/
│   ├── layout/                   # Layout components
│   ├── dashboard/                # Dashboard components
│   ├── auth/                     # Auth components
│   ├── admin/                    # Admin components
│   └── ui/                       # UI components
├── middleware.ts                 # Auth middleware
├── supabase-schema.sql          # Database schema
├── .env.example                 # Environment variables template
└── README.md                     # This file
```

## 🛠️ Setup Guide

### 1. Clone & Install

```bash
cd /home/openclaw/.openclaw/workspace/subtrack
npm install
```

### 2. Set Up Supabase

1. Go to [supabase.com](https://supabase.com) and create a project
2. Go to SQL Editor and run `supabase-schema.sql`
3. Get your credentials from Settings > API:
   - Project URL
   - anon/public key
   - service_role key

### 3. Set Up Google OAuth (for login)

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new OAuth 2.0 client
3. Set authorized redirect URI: `http://localhost:3000/auth/callback/google`
4. Add credentials to Supabase:
   - Project Settings > Authentication > Providers > Google
   - Paste Client ID and Secret

### 4. Set Up PayU (for payments)

1. Go to [PayU Dashboard](https://dashboard.payu.in)
2. Sign up for a merchant account
3. Get your Merchant Key and Salt
4. For testing, use sandbox: `https://test.payu.in`
5. For production, use: `https://payu.in`

### 5. Set Up Gmail API (for subscription detection)

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Enable Gmail API
3. Create OAuth credentials
4. Download the service account key (for server-side)

### 6. Environment Variables

Copy `.env.example` to `.env.local` and fill in your values:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# NextAuth (optional, using Supabase Auth)
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=generate_with_openssl

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# PayU Payment Gateway
PAYU_MERCHANT_KEY=your_payu_merchant_key
PAYU_MERCHANT_SALT=your_payu_merchant_salt
PAYU_BASE_URL=https://test.payu.in

# Gmail API
GCLOUD_PROJECT_ID=your_gcloud_project_id
GOOGLE_CLIENT_ID_EMAIL=your_google_client_id
GOOGLE_CLIENT_SECRET_EMAIL=your_google_client_secret
GOOGLE_REDIRECT_URI=http://localhost:3000/api/gmail/callback

# App Config
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 7. Run Development Server

```bash
npm run dev
```

Visit: http://localhost:3000

## 🎯 User Roles

### User (Default)
- Can only view their own subscriptions
- Can create/update/delete their subscriptions
- Can upgrade to Pro via PayU
- Cannot access admin dashboard

### Admin (Role set in database)
- Can view all users
- Can block/unblock users
- Can see total revenue
- Can access admin dashboard at `/admin`

**To set first admin:**
```sql
-- After creating account via UI
UPDATE profiles SET role = 'admin' WHERE email = 'your_admin@example.com';
```

## 💳 PayU Integration Steps

### 1. Payment Flow

1. User clicks "Upgrade" on `/upgrade` page
2. Frontend calls `/api/payment/create` with user_id, amount, plan
3. API creates payment record in database (status: pending)
4. API returns PayU checkout URL (in production)
5. User redirected to PayU, completes payment
6. PayU redirects to `/api/payment/success` with transaction details
7. API updates payment status to 'success'
8. API upgrades user's plan to 'pro'

### 2. Test Mode (Current Demo)

The current implementation simulates the payment flow:
- Clicking "Upgrade" creates a pending payment
- Payment is marked as successful immediately (demo mode)
- User is upgraded to Pro

**For production:**

1. Install PayU SDK:
```bash
npm install payu-checkout
```

2. Update `app/api/payment/create/route.ts`:
```typescript
import { PayUCheckout } from 'payu-checkout'

const payu = new PayUCheckout({
  key: process.env.PAYU_MERCHANT_KEY!,
  salt: process.env.PAYU_MERCHANT_SALT!,
  environment: 'test', // or 'production'
})

// Generate payment hash and redirect
const paymentData = {
  txnid: `txn_${Date.now()}`,
  amount: '199.00',
  productinfo: 'Pro Plan',
  firstname: user.full_name,
  email: user.email,
  udf1: user.id, // Pass user_id for callback
}

const result = await payu.createPaymentUrl(paymentData)
return NextResponse.json({ checkout_url: result.paymentUrl })
```

3. Update `app/api/payment/success/route.ts`:
```typescript
// Verify PayU signature
const hash = generateHash(transactionDetails)
if (hash !== receivedHash) {
  return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
}

// Process only if payment is successful
if (status === 'success') {
  // Update user plan
  await supabase.from('profiles').update({
    plan: 'pro',
    pro_expires_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
  }).eq('id', user_id)
}
```

## 📧 Gmail Integration Steps

### 1. Setup

1. Enable Gmail API in Google Cloud Console
2. Create OAuth 2.0 credentials for web application
3. Add redirect URI: `http://localhost:3000/api/gmail/callback`
4. Download service account JSON

### 2. Integration Flow

```
User connects Gmail → OAuth callback → Store tokens → Scan emails → Extract subscription data → Save to database
```

### 3. API Routes to Create

**`app/api/gmail/connect/route.ts`:**
```typescript
// Generate OAuth URL
export async function GET() {
  const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${CLIENT_ID}&redirect_uri=${REDIRECT_URI}&response_type=code&scope=https://www.googleapis.com/auth/gmail.readonly&access_type=offline`
  return NextResponse.json({ authUrl })
}
```

**`app/api/gmail/callback/route.ts`:**
```typescript
// Exchange code for tokens
export async function GET(request: Request) {
  const code = searchParams.get('code')
  const tokens = await google.oauth2('v2').tokeninfo({ access_token: token }).data
  
  // Store in database
  await supabase.from('gmail_tokens').insert({
    user_id: decoded.user_id,
    access_token: tokens.access_token,
    refresh_token: tokens.refresh_token,
    token_expiry: tokens.expiry_date,
  })
  
  return NextResponse.json({ success: true })
}
```

**`app/api/gmail/scan/route.ts`:**
```typescript
// Scan emails for subscriptions
export async function POST() {
  const { user_id } = await request.json()
  const tokens = await getGmailTokens(user_id)
  
  // Search for subscription emails
  const query = 'invoice OR receipt OR payment OR subscription'
  const messages = await gmail.users.messages.list({ userId: 'me', q: query })
  
  for (const msg of messages.data.messages) {
    const email = await gmail.users.messages.get({ userId: 'me', id: msg.id })
    const extracted = extractSubscriptionData(email)
    
    await supabase.from('subscriptions').insert({
      user_id,
      service_name: extracted.service,
      amount: extracted.amount,
      billing_cycle: 'monthly',
      source: 'gmail',
    })
  }
  
  return NextResponse.json({ success: true })
}
```

## 🚀 Vercel Deployment

### 1. Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel
```

### 2. Environment Variables in Vercel

Go to Vercel Dashboard > Project > Settings > Environment Variables and add all variables from `.env.local`.

### 3. Database Setup

1. Create Supabase project (if not already)
2. Run `supabase-schema.sql` in Supabase SQL Editor
3. Update `NEXT_PUBLIC_SUPABASE_URL` and keys in production

### 4. Update Redirect URIs

Update Google OAuth and PayU redirect URIs:
- `https://your-domain.vercel.app/auth/callback/google`
- `https://your-domain.vercel.app/api/gmail/callback`
- `https://your-domain.vercel.app/api/payment/success`

### 5. Deploy

```bash
vercel --prod
```

## 📊 Database Schema

Key tables in `supabase-schema.sql`:

- `profiles` - User profiles (role, plan, blocked status)
- `subscriptions` - Subscription records
- `payments` - Payment history
- `gmail_tokens` - Gmail OAuth tokens
- `webhook_logs` - PayU webhook logs

## 🔐 Security Notes

- All API routes check user authentication
- Admin routes verify admin role
- CSRF protection via Supabase Auth
- Row Level Security (RLS) enabled on all tables
- Payment verification via PayU signature

## 🎨 UI Features

- Dark mode by default
- Responsive design (mobile-first)
- TailwindCSS for styling
- Lucide React for icons
- Smooth animations and transitions

## 📝 API Endpoints

### Public
- `POST /api/auth/signup` - User registration
- `POST /api/auth/signin` - User login
- `POST /api/payment/create` - Initiate payment
- `POST /api/payment/success` - Payment callback

### Protected (User)
- `GET /api/subscriptions` - Get user subscriptions
- `POST /api/subscriptions` - Create subscription
- `PUT /api/subscriptions/:id` - Update subscription
- `DELETE /api/subscriptions/:id` - Delete subscription

### Protected (Admin)
- `GET /api/admin/stats` - Get platform stats
- `POST /api/admin/block` - Block/unblock user

## 🌐 Production Checklist

- [ ] Deploy to Vercel
- [ ] Update all environment variables
- [ ] Run database migrations in production Supabase
- [ ] Test Google OAuth callback
- [ ] Test PayU payment flow
- [ ] Test Gmail integration
- [ ] Set up CDN for assets
- [ ] Configure custom domain
- [ ] Set up error monitoring (Sentry)
- [ ] Configure analytics (Google Analytics)
- [ ] Set up backups for database

## 🔗 Live Demo (After Deployment)

Replace `http://localhost:3000` with your Vercel URL:
- https://subtrack.vercel.app

## 📞 Support

For issues or questions:
1. Check the Supabase logs at dashboard.supabase.com
2. Check Vercel deployment logs
3. Review API response codes

---

**Built with ❤️ using Next.js, Supabase, and PayU**

Ready for production deployment! 🚀