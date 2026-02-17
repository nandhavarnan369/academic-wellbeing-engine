# Quick Setup Guide

Get the Academic Well-Being Insights Engine running in 5 minutes!

---

## Step 1: Prerequisites

Install these if you haven't already:

- **Node.js 18+** - [Download here](https://nodejs.org/)
- **Git** - [Download here](https://git-scm.com/)
- **Code Editor** - VS Code recommended

---

## Step 2: Get Supabase Credentials

1. Go to [supabase.com](https://supabase.com) and sign up
2. Click "New Project"
3. Enter project details:
   - Name: `academic-wellbeing`
   - Database Password: Generate a strong password
   - Region: Choose closest to you
4. Wait 2-3 minutes for project setup
5. Go to **Settings** → **API**
6. Copy these two values:
   - `Project URL`
   - `anon public` key

---

## Step 3: Clone and Setup

```bash
git clone https://github.com/your-username/academic-wellbeing-engine.git
cd academic-wellbeing-engine
npm install
```

---

## Step 4: Configure Environment

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=paste_your_project_url_here
VITE_SUPABASE_ANON_KEY=paste_your_anon_key_here
```

**Important:** Replace the placeholder values with your actual Supabase credentials from Step 2!

---

## Step 5: Setup Database

The database migration has already been created. The schema will be automatically applied by Supabase.

To verify:
1. Go to your Supabase project dashboard
2. Click **Database** → **Tables**
3. You should see these tables:
   - users
   - academic_records
   - wellness_records
   - insights_reports

---

## Step 6: Start Development Server

```bash
npm run dev
```

Open your browser to `http://localhost:5173`

---

## Step 7: Create Your First Account

1. Click "Sign up" on the login page
2. Enter your details:
   - Full Name: Your name
   - Email: Your email
   - Password: At least 6 characters
   - Account Type: Student (or Admin to see admin dashboard)
3. Click "Create Account"

You're in! Start exploring the application.

---

## Common Issues

### Issue: "Missing Supabase environment variables"

**Solution:** Make sure your `.env` file exists and has both variables set correctly.

### Issue: Can't create account

**Solution:**
1. Check Supabase dashboard is accessible
2. Verify your database tables exist
3. Check browser console for errors

### Issue: Build fails

**Solution:**
```bash
rm -rf node_modules package-lock.json
npm install
npm run build
```

---

## Quick Commands

```bash
npm run dev       # Start development server
npm run build     # Build for production
npm run preview   # Preview production build
npm run lint      # Check code quality
npm run typecheck # Check TypeScript types
```

---

## Next Steps

1. **Add Data:** Create some academic records and wellness entries
2. **Generate Insights:** Click "Generate New Insights" on dashboard
3. **Explore Admin:** Create an admin account to see system overview
4. **Read Docs:** Check out ARCHITECTURE.md and API_DOCUMENTATION.md
5. **Deploy:** Follow DEPLOYMENT.md when ready for production

---

## Need Help?

- **Documentation:** See README.md
- **Architecture:** See ARCHITECTURE.md
- **API Reference:** See API_DOCUMENTATION.md
- **Deployment:** See DEPLOYMENT.md
- **Issues:** GitHub Issues

---

## Testing Accounts

For testing, you can create:

**Student Account:**
- Email: student@university.edu
- Password: student123
- Role: Student

**Admin Account:**
- Email: admin@university.edu
- Password: admin123
- Role: Admin

---

## Security Note

**Never commit your `.env` file to Git!**

The `.gitignore` file already excludes it, but double-check:

```bash
git status
# .env should NOT appear in the list
```

---

## Quick Test Checklist

After setup, test these:

- [ ] Registration works
- [ ] Login works
- [ ] Dashboard loads
- [ ] Can add academic record
- [ ] Can add wellness record
- [ ] Can generate insights
- [ ] Can logout
- [ ] Admin dashboard works (if admin account)

---

## Development Tips

1. **Hot Reload:** Changes appear instantly while dev server is running
2. **TypeScript:** Check types with `npm run typecheck`
3. **Linting:** Keep code clean with `npm run lint`
4. **Components:** All UI components are in `src/components/`
5. **Services:** API calls are in `src/services/`

---

## Project Structure Quick Reference

```
src/
├── components/      # React components
├── contexts/        # Auth & other contexts
├── services/        # API services
├── types/          # TypeScript types
├── App.tsx         # Main app
└── main.tsx        # Entry point
```

---

## Ready for Production?

When you're ready to deploy:

1. Run `npm run build` to verify it builds
2. Follow the deployment guide in DEPLOYMENT.md
3. Deploy to Vercel (frontend)
4. Your Supabase backend is already live!

---

That's it! You're all set up. Happy coding! 🚀
