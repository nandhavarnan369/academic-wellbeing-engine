# Deployment Guide

## Academic Well-Being Insights Engine - Production Deployment

This guide provides step-by-step instructions for deploying the application to production.

---

## Prerequisites

Before deploying, ensure you have:

1. A Supabase account and project
2. Git repository (GitHub recommended)
3. Node.js 18+ installed locally
4. npm or yarn package manager

---

## Part 1: Supabase Setup

### 1. Create Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Click "New Project"
3. Fill in project details:
   - Name: `academic-wellbeing-engine`
   - Database Password: (generate strong password)
   - Region: Select closest to your users
4. Wait for project to be provisioned (2-3 minutes)

### 2. Get Project Credentials

1. In Supabase Dashboard, go to **Settings** → **API**
2. Copy the following:
   - `Project URL` - Your Supabase URL
   - `anon public` key - Public API key

### 3. Database Setup

The database schema is already created via the migration file. If you need to verify:

1. Go to **SQL Editor** in Supabase Dashboard
2. Check that these tables exist:
   - `users`
   - `academic_records`
   - `wellness_records`
   - `insights_reports`

### 4. Configure Authentication

1. Go to **Authentication** → **Providers**
2. Enable **Email** provider (should be enabled by default)
3. Disable email confirmation:
   - Go to **Authentication** → **Email Templates**
   - Set "Confirm your signup" to disabled OR
   - In **Settings** → **Auth** → Disable "Enable email confirmations"

---

## Part 2: Frontend Deployment (Vercel)

### 1. Prepare Environment Variables

Create a `.env` file in your project root:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

**Important:** Never commit this file to Git!

### 2. Test Build Locally

```bash
npm install
npm run build
npm run preview
```

Verify the application works at `http://localhost:4173`

### 3. Deploy to Vercel

#### Option A: Using Vercel Dashboard

1. Go to [https://vercel.com](https://vercel.com)
2. Click "New Project"
3. Import your Git repository
4. Configure project:
   - Framework Preset: Vite
   - Root Directory: ./
   - Build Command: `npm run build`
   - Output Directory: `dist`
5. Add environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
6. Click "Deploy"

#### Option B: Using Vercel CLI

```bash
npm install -g vercel
vercel login
vercel

# Follow prompts, then add environment variables:
vercel env add VITE_SUPABASE_URL
vercel env add VITE_SUPABASE_ANON_KEY

# Deploy to production:
vercel --prod
```

### 4. Verify Deployment

1. Visit your Vercel URL (e.g., `academic-wellbeing.vercel.app`)
2. Test the following:
   - Registration
   - Login
   - Dashboard loads
   - Add academic record
   - Generate insights

---

## Part 3: Custom Domain (Optional)

### 1. Configure Custom Domain in Vercel

1. Go to your project in Vercel Dashboard
2. Click **Settings** → **Domains**
3. Add your domain (e.g., `app.academicwellbeing.com`)
4. Follow DNS configuration instructions

### 2. Update Supabase CORS

1. In Supabase Dashboard, go to **Settings** → **API**
2. Under "API Settings", add your custom domain to allowed origins

---

## Part 4: Security Hardening

### 1. Enable Row Level Security (RLS)

RLS is already enabled via migrations. Verify by:

1. Go to **Database** → **Tables**
2. For each table, click the shield icon
3. Ensure RLS is enabled (green checkmark)

### 2. Review RLS Policies

Check that policies are active:

```sql
-- In SQL Editor, run:
SELECT schemaname, tablename, policyname, roles, cmd, qual
FROM pg_policies
WHERE schemaname = 'public';
```

### 3. Rotate Keys (If Needed)

If your keys were exposed:

1. Go to **Settings** → **API**
2. Click "Generate new anon key"
3. Update environment variables everywhere

---

## Part 5: Monitoring & Maintenance

### 1. Enable Supabase Monitoring

1. Go to **Reports** in Supabase Dashboard
2. Monitor:
   - API requests
   - Database size
   - Active connections
   - Error rates

### 2. Set Up Alerts

1. Configure email alerts for:
   - High error rates
   - Database size > 80%
   - Unusual traffic patterns

### 3. Database Backups

Supabase automatically backs up your database:
- Point-in-time recovery available
- Daily backups retained for 7 days (free tier)
- To restore: **Database** → **Backups**

---

## Part 6: CI/CD Setup (GitHub Actions)

### 1. Create Workflow File

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: 18

      - name: Install dependencies
        run: npm ci

      - name: Type check
        run: npm run typecheck

      - name: Lint
        run: npm run lint

      - name: Build
        run: npm run build
        env:
          VITE_SUPABASE_URL: ${{ secrets.VITE_SUPABASE_URL }}
          VITE_SUPABASE_ANON_KEY: ${{ secrets.VITE_SUPABASE_ANON_KEY }}

      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
```

### 2. Add GitHub Secrets

1. Go to your GitHub repository
2. Navigate to **Settings** → **Secrets and variables** → **Actions**
3. Add the following secrets:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VERCEL_TOKEN` (from Vercel account settings)
   - `VERCEL_ORG_ID` (from Vercel project settings)
   - `VERCEL_PROJECT_ID` (from Vercel project settings)

---

## Part 7: Performance Optimization

### 1. Enable Vercel Analytics

```bash
npm install @vercel/analytics

# Add to main.tsx:
import { Analytics } from '@vercel/analytics/react';

// In root component:
<Analytics />
```

### 2. Enable Database Connection Pooling

1. In Supabase Dashboard, go to **Database** → **Connection Pooling**
2. Use the pooler connection string for production
3. Update `VITE_SUPABASE_URL` with pooler URL

### 3. Configure CDN Caching

Vercel automatically caches static assets. To optimize:

1. Ensure proper cache headers in `vercel.json`:

```json
{
  "headers": [
    {
      "source": "/assets/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=31536000, immutable"
        }
      ]
    }
  ]
}
```

---

## Part 8: Troubleshooting

### Common Issues

#### 1. Build Fails

**Problem:** TypeScript errors during build

**Solution:**
```bash
npm run typecheck
# Fix any type errors
npm run build
```

#### 2. Authentication Not Working

**Problem:** Users can't log in

**Solution:**
- Verify Supabase URL and anon key are correct
- Check RLS policies are enabled
- Ensure email provider is enabled in Supabase

#### 3. CORS Errors

**Problem:** API requests blocked by CORS

**Solution:**
- Add your Vercel domain to Supabase allowed origins
- Check browser console for specific CORS error
- Verify API URL is correct

#### 4. Database Connection Issues

**Problem:** Can't connect to database

**Solution:**
- Check Supabase project is running
- Verify connection string is correct
- Check database connection limit not exceeded

### Debug Mode

Enable debug logging:

```typescript
// In api.ts
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    debug: true
  }
});
```

---

## Part 9: Scaling Considerations

### When to Scale

Monitor these metrics:
- **Database Size:** > 500MB (free tier limit)
- **API Requests:** > 50,000/month
- **Concurrent Users:** > 1,000
- **Response Time:** > 2 seconds

### Scaling Options

#### 1. Upgrade Supabase Plan

Free → Pro ($25/month):
- 8GB database
- 500GB bandwidth
- 1M auth users
- Point-in-time recovery

#### 2. Implement Caching

```typescript
// Use React Query for caching
npm install @tanstack/react-query

// Wrap app with QueryClientProvider
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});
```

#### 3. Database Optimization

- Add indexes for frequently queried columns
- Use database views for complex queries
- Implement pagination for large datasets

---

## Part 10: Maintenance Schedule

### Daily
- Monitor error rates in Vercel Dashboard
- Check Supabase health status

### Weekly
- Review database size and usage
- Check for failed deployments
- Review user feedback

### Monthly
- Update dependencies: `npm outdated && npm update`
- Review and optimize slow queries
- Backup important data manually
- Review RLS policies for security

### Quarterly
- Update Node.js version
- Review and update dependencies
- Performance audit
- Security audit

---

## Emergency Procedures

### 1. Rollback Deployment

```bash
# Via Vercel CLI
vercel rollback

# Or in Vercel Dashboard:
# Go to Deployments → Click on previous stable deployment → Promote to Production
```

### 2. Database Restore

1. Go to Supabase Dashboard → **Database** → **Backups**
2. Select backup point
3. Click "Restore"
4. Confirm restoration

### 3. Emergency Hotfix

```bash
git checkout main
git pull origin main
# Make minimal fix
git add .
git commit -m "hotfix: [description]"
git push origin main
# Automatic deployment via CI/CD
```

---

## Support Contacts

- **Vercel Support:** https://vercel.com/support
- **Supabase Support:** https://supabase.com/support
- **GitHub Issues:** [Your repository]/issues

---

## Checklist

Before going live, verify:

- [ ] Database migrations applied
- [ ] RLS policies enabled and tested
- [ ] Environment variables set in Vercel
- [ ] Authentication working (register + login)
- [ ] All CRUD operations functional
- [ ] Insights generation working
- [ ] Responsive design on mobile
- [ ] HTTPS enabled (automatic with Vercel)
- [ ] Error handling tested
- [ ] Backup strategy in place
- [ ] Monitoring configured
- [ ] Documentation complete

---

## Cost Estimation

### Free Tier (Development)
- Supabase Free: $0/month
  - 500MB database
  - 2GB bandwidth
  - 50,000 monthly active users
- Vercel Hobby: $0/month
  - 100GB bandwidth
  - Unlimited deployments

### Production (Estimated)
- Supabase Pro: $25/month
- Vercel Pro: $20/month
- Custom Domain: $10-15/year

**Total:** ~$45-50/month for production

---

## Next Steps

After successful deployment:

1. Set up user onboarding
2. Implement analytics tracking
3. Create user documentation
4. Set up support system
5. Plan feature roadmap
6. Collect user feedback
7. Optimize based on usage patterns

---

## Additional Resources

- Supabase Documentation: https://supabase.com/docs
- Vercel Documentation: https://vercel.com/docs
- React Documentation: https://react.dev
- TypeScript Documentation: https://www.typescriptlang.org/docs
- Tailwind CSS Documentation: https://tailwindcss.com/docs
