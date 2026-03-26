# SubTrack - Deployment Checklist

## Before Deployment

### ✅ Code Review
- [ ] All API routes have error handling
- [ ] Authentication checks on all protected routes
- [ ] Admin role verification on admin routes
- [ ] Environment variables properly set
- [ ] No hardcoded credentials in code
- [ ] Console.log statements removed from production code

### ✅ Database
- [ ] Supabase schema applied (ran supabase-schema.sql)
- [ ] Indexes created for performance
- [ ] Row Level Security (RLS) policies enabled
- [ ] First admin account created
- [ ] Test data verified

### ✅ Environment Variables
Start with `.env.example` and create `.env.local`:
- [ ] NEXT_PUBLIC_SUPABASE_URL
- [ ] NEXT_PUBLIC_SUPABASE_ANON_KEY
- [ ] SUPABASE_SERVICE_ROLE_KEY
- [ ] NEXTAUTH_URL
- [ ] NEXTAUTH_SECRET
- [ ] PAYU_MERCHANT_KEY
- [ ] PAYU_MERCHANT_SALT
- [ ] PAYU_BASE_URL
- [ ] GOOGLE_CLIENT_ID
- [ ] GOOGLE_CLIENT_SECRET
- [ ] GCLOUD_PROJECT_ID
- [ ] NEXT_PUBLIC_APP_URL

### ✅ Third-Party Setup

#### Google OAuth
- [ ] OAuth 2.0 credentials created in Google Cloud Console
- [ ] Client ID and Secret added to Supabase > Settings > Auth > Providers > Google
- [ ] Redirect URIs configured:
  - Development: http://localhost:3000/auth/callback/google
  - Production: https://your-domain.vercel.app/auth/callback/google

#### PayU
- [ ] Merchant account created on PayU
- [ ] Test sandbox credentials obtained
- [ ] Production credentials obtained
- [ ] Hash generation logic implemented (for production)

#### Gmail API
- [ ] Gmail API enabled in Google Cloud Console
- [ ] OAuth credentials created
- [ ] Service account JSON downloaded
- [ ] Redirect URI configured

## 🚀 Vercel Deployment

### Step 1: Install Vercel CLI
```bash
npm i -g vercel
vercel login
```

### Step 2: Initial Deployment
```bash
cd /home/openclaw/.openclaw/workspace/subtrack
vercel
```

Follow prompts:
- Team? (Y/N) → N (for personal)
- Project name? → subtrack
- Build command? → npm run build
- Output directory? → .next
- Override settings? → N

### Step 3: Set Environment Variables in Vercel

1. Go to Vercel Dashboard > subtrack > Settings > Environment Variables
2. Add each variable from `.env.local`:
   - Click "Add New"
   - Add name and value
   - Select "Production" environment

### Step 4: Update Third-Party Redirect URIs

Update to production URL (`https://your-domain.vercel.app`):

#### Google OAuth
Go to Google Cloud Console > Credentials > OAuth 2.0 Client IDs:
- Edit your Web client
- Add: `https://your-domain.vercel.app/auth/callback/google`

#### PayU (if real payments)
Update callback URL in PayU dashboard:
- Add: `https://your-domain.vercel.app/api/payment/success`

#### Gmail API
If using separate GCP project:
- Update redirect URI

### Step 5: Production Deployment
```bash
vercel --prod
```

## ✅ Post-Deployment Checks

### Basic Functionality
- [ ] Website loads at https://your-domain.vercel.app
- [ ] Dark mode is default and working
- [ ] Images and icons load correctly
- [ ] Navigation links work

### Authentication
- [ ] User can sign up
- [ ] User can log in
- [ ] User can log out
- [ ] Google OAuth works (if configured)
- [ ] Session persists after page refresh

### User Dashboard
- [ ] Dashboard loads for signed-in user
- [ ] Can add subscription
- [ ] Can view subscriptions
- [ ]can delete subscription
- [ ] Spending stats display correctly
- [ ] Insights panel shows data

### Admin Dashboard
- [ ] Admin can access /admin
- [ ] Admin cannot be accessed by normal users
- [ ] All users display
- [ ] Can block/unblock users
- [ ] Revenue stats accurate
- [ ] Subscriptions list loads

### Payment Flow (Test)
- [ ] Clicking "Upgrade" opens upgrade page
- [ ] Payment record created in database
- [ ] User plan upgrades to pro
- [ ] Pro features unlock

### Performance
- [ ] Page load time < 3 seconds
- [ ] Lighthouse score > 90
- [ ] No console errors
- [ ] All images optimized

### Mobile
- [ ] Layout works on mobile (iPhone)
- [ ] Layout works on tablet (iPad)
- [ ] Touch targets are accessible (min 44x44)

## 🔐 Security Checklist

### Authentication
- [ ] All API routes verify user authentication
- [ ] Admin routes verify admin role
- [ ] Sessions expire properly
- [ ] CSRF protection enabled
- [ ] Rate limiting on API (optional)

### Database
- [ ] RLS policies enabled on all tables
- [ ] Foreign keys validated
- [ ] No SQL injection vulnerabilities
- [ ] Input validation on all forms

### Payments
- [ ] PayU signature verification
- [ ] Webhook authentication (if using PayU webhooks)
- [ ] Idempotency on payment callbacks
- [ ] Payment amount validated

### Environment
- [ ] No secrets in frontend code
- [ ] Service role key never exposed to frontend
- [ ] Environment variables encrypted in Vercel
- [ ] HTTPS enforced

## 📊 Monitoring & Analytics

### Set Up Monitoring
- [ ] Vercel Analytics enabled
- [ ] Supabase logs monitoring
- [ ] Error tracking (Sentry/LogRocket optional)
- [ ] Uptime monitoring (UptimeRobot)

### Set Up Analytics
- [ ] Google Analytics (optional)
- [ ] Custom events tracked
- [ ] User funnel analytics
- [ ] Payment conversion tracking

## 🧪 Testing

### Before Go-Live
- [ ] Test all user flows end-to-end
- [ ] Test edge cases (empty states, errors)
- [ ] Test payment flow with real PayU (if using)
- [ ] Test email notifications (if any)
- [ ] Test on multiple browsers (Chrome, Firefox, Safari)
- [ ] Test on mobile devices

### Load Testing (Optional)
- [ ] Run 100 concurrent users
- [ ] Test database connections under load
- [ ] Monitor API response times

## 📝 Documentation

### Update Public Docs
- [ ] README.md is current
- [ ] ChangeLog.md maintained
- [ ] API documentation updated
- [ ] User guide created

### Internal Docs
- [ ] Architecture documented
- [ ] Deployment runbook created
- [ ] Onboarding guide new developers
- [ ] Incident response plan

## 🔄 Maintenance

### Regular Tasks
- [ ] Backup schedule configured (Supabase auto-backups)
- [ ] Log rotation monitored
- [ ] Security updates checked
- [ ] Database index optimization reviewed

### Update Strategy
- [ ] Staging environment set up
- [ ] Testing process defined
- [ ] Rollback plan documented
- [ ] Communication plan for updates

## 🚨 Incident Response

### Critical Issues
If issues occur after launch:

1. **Immediate**
   - Check Vercel logs
   - Check Supabase logs
   - Verify all environment variables

2. **Database Issues**
   - Check RLS policies
   - Verify indexes exist
   - Check connection pool

3. **Payment Issues**
   - Check PayU status page
   - Verify payment records
   - Check webhook logs

4. **Performance Issues**
   - Check Vercel Analytics
   - Verify CDN caching
   - Check database query performance

## 📞 Support Channels

- Vercel Support: https://vercel.com/support
- Supabase Support: https://supabase.com/support
- PayU Support: https://payu.in/support

## ✨ Post-Launch

### Day 1
- Monitor error logs closely
- Watch user signups
- Check payment flow
- Respond to user feedback

### Week 1
- Review analytics
- Track user retention
- Monitor revenue
- Address bugs quickly

### Month 1
- Feature planning
- Performance optimization
- Marketing push
- User interviews

---

**Ready to launch?** Complete all checklist items and deploy to production! 🚀

**Last Updated:** 2026-03-26