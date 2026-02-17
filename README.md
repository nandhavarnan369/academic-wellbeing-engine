# Academic Well-Being Insights Engine

A production-ready full-stack web application for tracking academic performance and wellness metrics, with AI-powered burnout prediction and personalized recommendations.

## Overview

The Academic Well-Being Insights Engine helps students monitor their academic performance and wellness indicators, providing AI-generated insights to prevent burnout and improve overall well-being. Administrators can track system-wide metrics and identify at-risk students early.

## Key Features

### For Students
- **Academic Tracking:** Record courses, grades, GPA, and attendance
- **Wellness Monitoring:** Daily tracking of stress, sleep, exercise, and mood
- **AI Insights:** Automated burnout risk assessment and personalized recommendations
- **Analytics Dashboard:** Visualize trends in academic and wellness data
- **Real-time Feedback:** Instant insights based on latest data

### For Administrators
- **System Overview:** Monitor total students, high-risk cases, and activity
- **Risk Assessment:** Identify students with high burnout risk
- **Analytics:** View system-wide statistics and trends
- **Student Management:** Track student well-being across the institution

## Technology Stack

### Frontend
- **React 18** - UI library with hooks
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **Vite** - Fast build tool and dev server
- **Lucide React** - Icon library

### Backend
- **Supabase** - Backend-as-a-Service
- **PostgreSQL** - Relational database
- **Row Level Security** - Database-level access control
- **Supabase Auth** - JWT-based authentication

### Infrastructure
- **Vercel** - Frontend hosting and CDN
- **GitHub Actions** - CI/CD pipeline
- **Edge Functions** - Serverless API endpoints

## Architecture Highlights

- **Serverless Architecture:** Auto-scaling, zero infrastructure management
- **Type-Safe:** End-to-end TypeScript for reliability
- **Secure by Default:** RLS policies, JWT authentication, input validation
- **Real-time Capable:** Built-in websocket support
- **Responsive Design:** Mobile-first approach
- **Production-Ready:** Comprehensive error handling and logging

## Getting Started

### Prerequisites

- Node.js 18 or higher
- npm or yarn
- Supabase account (free tier available)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/your-username/academic-wellbeing-engine.git
cd academic-wellbeing-engine
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:

Create a `.env` file in the root directory:
```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. Start development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Database Setup

The database schema is automatically applied via Supabase migrations. The schema includes:

- **users** - User profiles (students and admins)
- **academic_records** - Course performance data
- **wellness_records** - Daily wellness tracking
- **insights_reports** - AI-generated insights and recommendations

All tables have Row Level Security (RLS) enabled for data protection.

## Project Structure

```
academic-wellbeing-engine/
├── src/
│   ├── components/          # React components
│   │   ├── auth/           # Login and registration
│   │   ├── dashboard/      # Student and admin dashboards
│   │   ├── forms/          # Data entry forms
│   │   ├── analytics/      # Analytics and insights
│   │   └── common/         # Reusable UI components
│   ├── contexts/           # React contexts (Auth, Theme)
│   ├── services/           # API services
│   │   ├── api.ts          # Supabase client
│   │   ├── auth.service.ts
│   │   ├── academic.service.ts
│   │   ├── wellness.service.ts
│   │   └── insights.service.ts
│   ├── types/              # TypeScript definitions
│   ├── App.tsx             # Main application component
│   └── main.tsx            # Application entry point
├── supabase/
│   └── migrations/         # Database migrations
├── public/                 # Static assets
├── ARCHITECTURE.md         # System architecture documentation
├── API_DOCUMENTATION.md    # API reference
├── DEPLOYMENT.md           # Deployment guide
└── README.md              # This file
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run typecheck` - Run TypeScript type checking

## User Roles

### Student
- Create and manage academic records
- Track daily wellness metrics
- Generate and view insights
- Access personal analytics

### Admin
- View system-wide statistics
- Monitor high-risk students
- Access all reports and analytics
- Manage system health

## AI Insights Algorithm

The burnout prediction algorithm considers:

1. **Academic Factors (40%)**
   - GPA trends
   - Attendance rates
   - Course load

2. **Wellness Factors (60%)**
   - Stress levels (30%)
   - Sleep quality (20%)
   - Exercise habits (10%)

**Risk Levels:**
- **Low (0-29):** Healthy balance
- **Medium (30-59):** Some concerns
- **High (60-100):** Immediate attention needed

## Security Features

- JWT token-based authentication
- Row Level Security (RLS) on all tables
- Password hashing with bcrypt
- Input validation and sanitization
- CORS configuration
- SQL injection prevention
- XSS protection

## Performance Optimizations

- Code splitting and lazy loading
- Database indexing for fast queries
- React component memoization
- Optimized bundle size
- CDN delivery via Vercel
- Connection pooling

## Testing

### Manual Testing Checklist

- [ ] User registration and login
- [ ] Academic record CRUD operations
- [ ] Wellness record CRUD operations
- [ ] Insight generation
- [ ] Student dashboard functionality
- [ ] Admin dashboard functionality
- [ ] Responsive design on mobile
- [ ] Error handling
- [ ] Logout functionality

### Future Testing Additions

- Unit tests with Jest
- Integration tests
- E2E tests with Playwright
- Performance testing
- Security testing

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed deployment instructions.

Quick deploy:
```bash
npm run build
vercel --prod
```

## Documentation

- [Architecture Documentation](./ARCHITECTURE.md) - System design and architecture
- [API Documentation](./API_DOCUMENTATION.md) - Complete API reference
- [Deployment Guide](./DEPLOYMENT.md) - Production deployment instructions

## Roadmap

### Phase 1 (Current)
- ✅ User authentication
- ✅ Academic tracking
- ✅ Wellness tracking
- ✅ AI insights generation
- ✅ Admin dashboard

### Phase 2 (Future)
- [ ] Mobile app (React Native)
- [ ] Email notifications
- [ ] Export reports (PDF)
- [ ] Data visualization charts
- [ ] Integration with university systems

### Phase 3 (Future)
- [ ] Machine learning model improvements
- [ ] Peer comparison (anonymized)
- [ ] Goal setting and tracking
- [ ] Mental health resources integration
- [ ] Chatbot support

## Known Issues

- None at this time

Report issues at: [GitHub Issues](https://github.com/your-username/academic-wellbeing-engine/issues)

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

- Email: support@academicwellbeing.edu
- Documentation: See docs/ directory
- Issues: GitHub Issues

## Acknowledgments

- Built with Supabase and Vercel
- Icons from Lucide React
- UI components with Tailwind CSS
- Inspired by student wellness research

## Authors

- Your Name - Initial work

## Project Status

**Status:** Production Ready

**Version:** 1.0.0

**Last Updated:** 2024

---

Made with ❤️ for student well-being
