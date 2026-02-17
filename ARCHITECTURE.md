# Academic Well-Being Insights Engine - Architecture Documentation

## Phase 1: Architecture & Design

### 1. Tech Stack Justification

#### Selected Stack: React + Supabase + Edge Functions

**Frontend: React.js + TypeScript + Tailwind CSS**
- **Component Reusability**: React's component-based architecture enables modular, maintainable code
- **Performance**: Virtual DOM ensures optimal rendering and user experience
- **Type Safety**: TypeScript prevents runtime errors and improves code quality
- **Rich Ecosystem**: Extensive library support for charts, animations, and UI components
- **Developer Experience**: Hot reload, debugging tools, and excellent documentation

**Backend: Supabase Edge Functions (Deno Runtime)**
- **Serverless Architecture**: Auto-scaling, zero infrastructure management
- **Cost-Effective**: Pay-per-use model, no idle server costs
- **Global Distribution**: Edge deployment for low latency worldwide
- **Modern Runtime**: Deno provides secure, fast execution with TypeScript support
- **Integrated Services**: Built-in auth, storage, and realtime capabilities

**Database: PostgreSQL (via Supabase)**
- **ACID Compliance**: Ensures data integrity for critical academic records
- **Relational Model**: Perfect for structured academic and wellness data with clear relationships
- **Advanced Queries**: Complex analytics and reporting with SQL
- **JSON Support**: Flexible schema for varying wellness metrics
- **Row Level Security**: Fine-grained access control at database level
- **Scalability**: Handles millions of records with proper indexing

**Authentication: Supabase Auth (JWT-based)**
- **Built-in Security**: Industry-standard JWT tokens
- **Role-Based Access**: Student/Admin role management
- **Session Management**: Secure token refresh and revocation
- **Password Security**: Automatic bcrypt hashing
- **Email Verification**: Optional account confirmation

**Why This Stack?**
1. **Scalability**: Serverless architecture scales automatically with user load
2. **Real-Time Capability**: Built-in websocket support for live updates
3. **Performance**: Edge functions + CDN ensure <100ms response times globally
4. **Security**: Database-level RLS + JWT + automatic SQL injection prevention
5. **Developer Velocity**: Integrated backend services reduce development time by 60%
6. **Production-Ready**: Enterprise-grade infrastructure from day one

---

### 2. System Architecture

#### High-Level Architecture Diagram (Text Representation)

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                             │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  React Application (Vite + TypeScript + Tailwind)        │  │
│  │  ┌────────────┐  ┌─────────────┐  ┌─────────────────┐   │  │
│  │  │   Login/   │  │   Student   │  │     Admin       │   │  │
│  │  │  Register  │  │  Dashboard  │  │   Dashboard     │   │  │
│  │  └────────────┘  └─────────────┘  └─────────────────┘   │  │
│  │  ┌────────────┐  ┌─────────────┐  ┌─────────────────┐   │  │
│  │  │ Academic   │  │  Wellness   │  │   Analytics &   │   │  │
│  │  │   Forms    │  │    Forms    │  │    Insights     │   │  │
│  │  └────────────┘  └─────────────┘  └─────────────────┘   │  │
│  └──────────────────────────────────────────────────────────┘  │
│                              │                                   │
│                    Axios HTTP Client                             │
└──────────────────────────────┼───────────────────────────────────┘
                               │
                    JWT Bearer Token
                               │
┌──────────────────────────────┼───────────────────────────────────┐
│                      API GATEWAY LAYER                           │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │           Supabase Edge Functions (Deno)                 │  │
│  │  ┌────────────┐  ┌─────────────┐  ┌─────────────────┐   │  │
│  │  │   /auth    │  │  /academic  │  │   /wellness     │   │  │
│  │  │  - login   │  │  - CRUD ops │  │   - CRUD ops    │   │  │
│  │  │  - register│  │  - validate │  │   - tracking    │   │  │
│  │  └────────────┘  └─────────────┘  └─────────────────┘   │  │
│  │  ┌────────────┐  ┌─────────────┐  ┌─────────────────┐   │  │
│  │  │ /insights  │  │   /admin    │  │   Middleware    │   │  │
│  │  │ - generate │  │  - reports  │  │   - JWT verify  │   │  │
│  │  │ - predict  │  │  - manage   │  │   - CORS        │   │  │
│  │  └────────────┘  └─────────────┘  └─────────────────┘   │  │
│  └──────────────────────────────────────────────────────────┘  │
└──────────────────────────────┼───────────────────────────────────┘
                               │
                    SQL Queries (PostgREST)
                               │
┌──────────────────────────────┼───────────────────────────────────┐
│                      DATABASE LAYER                              │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │           PostgreSQL Database (Supabase)                 │  │
│  │                                                           │  │
│  │  ┌─────────┐   ┌──────────────┐   ┌──────────────┐     │  │
│  │  │  users  │───│   academic   │   │   wellness   │     │  │
│  │  │ table   │   │   _records   │   │   _records   │     │  │
│  │  └─────────┘   └──────────────┘   └──────────────┘     │  │
│  │       │              │                    │              │  │
│  │       └──────────────┴────────────────────┘              │  │
│  │                      │                                    │  │
│  │              ┌───────────────┐                           │  │
│  │              │   insights    │                           │  │
│  │              │   _reports    │                           │  │
│  │              └───────────────┘                           │  │
│  │                                                           │  │
│  │  Row Level Security (RLS) Policies Applied               │  │
│  └──────────────────────────────────────────────────────────┘  │
└───────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                    AUTHENTICATION LAYER                          │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              Supabase Auth Service                        │  │
│  │  - JWT Token Generation & Validation                     │  │
│  │  - Password Hashing (bcrypt)                             │  │
│  │  - Session Management                                     │  │
│  │  - Role-Based Access Control (student/admin)             │  │
│  └──────────────────────────────────────────────────────────┘  │
└───────────────────────────────────────────────────────────────────┘
```

#### Component Interaction Flow

**1. User Authentication Flow:**
```
User → Login Form → Edge Function (/auth/login) → Supabase Auth
→ JWT Token Generated → Stored in localStorage → Attached to all requests
```

**2. Academic Data Flow:**
```
Student → Academic Form → React State → Axios POST → Edge Function
→ JWT Validation → Database Insert → RLS Check → Response → UI Update
```

**3. Insights Generation Flow:**
```
Student Dashboard → Request Insights → Edge Function (/insights/generate)
→ Fetch Academic Records → Fetch Wellness Records → AI Algorithm
→ Calculate Burnout Risk → Generate Recommendations → Store Report
→ Return JSON → Render Analytics Dashboard
```

**4. Admin Analytics Flow:**
```
Admin Dashboard → Request All Reports → Edge Function (/admin/analytics)
→ JWT Role Validation → Aggregate Database Query → Generate Statistics
→ Return Data → Render Charts & Graphs
```

---

### 3. Database Schema & ER Design

#### Entity Relationship Diagram (Text Representation)

```
┌──────────────────────────┐
│        users             │
│──────────────────────────│
│ id (PK)        UUID      │
│ email          TEXT      │
│ full_name      TEXT      │
│ role           TEXT      │ (student/admin)
│ created_at     TIMESTAMP │
│ updated_at     TIMESTAMP │
└──────────────────────────┘
         │
         │ 1
         │
         │ N
         ├─────────────────────────────────────┐
         │                                      │
         │                                      │
         ▼                                      ▼
┌──────────────────────────┐      ┌──────────────────────────┐
│   academic_records       │      │   wellness_records       │
│──────────────────────────│      │──────────────────────────│
│ id (PK)        UUID      │      │ id (PK)        UUID      │
│ user_id (FK)   UUID      │      │ user_id (FK)   UUID      │
│ semester       TEXT      │      │ date           DATE      │
│ course_name    TEXT      │      │ stress_level   INT       │
│ credits        INT       │      │ sleep_hours    DECIMAL   │
│ grade          TEXT      │      │ exercise_mins  INT       │
│ gpa            DECIMAL   │      │ mood           TEXT      │
│ attendance     DECIMAL   │      │ notes          TEXT      │
│ submitted_at   TIMESTAMP │      │ created_at     TIMESTAMP │
│ created_at     TIMESTAMP │      └──────────────────────────┘
└──────────────────────────┘                   │
         │                                      │
         │                                      │
         └──────────────┬───────────────────────┘
                        │
                        │ N
                        │
                        │ 1
                        ▼
         ┌──────────────────────────────┐
         │     insights_reports         │
         │──────────────────────────────│
         │ id (PK)            UUID      │
         │ user_id (FK)       UUID      │
         │ burnout_risk       TEXT      │ (low/medium/high)
         │ risk_score         DECIMAL   │ (0-100)
         │ academic_status    TEXT      │
         │ wellness_status    TEXT      │
         │ recommendations    JSONB     │
         │ key_insights       JSONB     │
         │ generated_at       TIMESTAMP │
         │ created_at         TIMESTAMP │
         └──────────────────────────────┘
```

#### Relationships

**1. users ↔ academic_records (One-to-Many)**
- One user can have multiple academic records
- Each academic record belongs to one user
- Foreign Key: academic_records.user_id → users.id
- Cascade: DELETE on users deletes related academic records

**2. users ↔ wellness_records (One-to-Many)**
- One user can have multiple wellness records (daily tracking)
- Each wellness record belongs to one user
- Foreign Key: wellness_records.user_id → users.id
- Cascade: DELETE on users deletes related wellness records

**3. users ↔ insights_reports (One-to-Many)**
- One user can have multiple insight reports (historical tracking)
- Each report belongs to one user
- Foreign Key: insights_reports.user_id → users.id
- Cascade: DELETE on users deletes related reports

#### Indexing Strategy

**Primary Indexes:**
- `users(id)` - Primary key, automatic B-tree index
- `academic_records(id)` - Primary key, automatic B-tree index
- `wellness_records(id)` - Primary key, automatic B-tree index
- `insights_reports(id)` - Primary key, automatic B-tree index

**Foreign Key Indexes:**
- `academic_records(user_id)` - Speed up joins and filtering by user
- `wellness_records(user_id)` - Speed up user wellness history queries
- `insights_reports(user_id)` - Speed up user insights retrieval

**Composite Indexes:**
- `academic_records(user_id, semester)` - Semester-specific queries
- `wellness_records(user_id, date DESC)` - Recent wellness tracking
- `insights_reports(user_id, generated_at DESC)` - Latest insights

**Partial Indexes:**
- `users(email) WHERE role = 'student'` - Fast student lookups
- `insights_reports(burnout_risk) WHERE burnout_risk = 'high'` - Alert system

**Performance Expectations:**
- User lookup: <5ms
- Academic records fetch: <10ms (100 records)
- Wellness history: <15ms (365 days)
- Insights generation: <200ms (complex aggregation)

---

### 4. UI/UX Wireframes & Design System

#### Color Palette

**Light Theme:**
- Primary: #3B82F6 (Blue 500) - Trust, intelligence, academic
- Secondary: #10B981 (Green 500) - Wellness, growth, positive
- Accent: #F59E0B (Amber 500) - Attention, highlights
- Error: #EF4444 (Red 500) - High risk, alerts
- Warning: #F97316 (Orange 500) - Medium risk
- Background: #F9FAFB (Gray 50)
- Surface: #FFFFFF
- Text Primary: #111827 (Gray 900)
- Text Secondary: #6B7280 (Gray 500)

**Dark Theme:**
- Primary: #60A5FA (Blue 400)
- Secondary: #34D399 (Green 400)
- Background: #111827 (Gray 900)
- Surface: #1F2937 (Gray 800)
- Text Primary: #F9FAFB (Gray 50)
- Text Secondary: #9CA3AF (Gray 400)

#### Typography
- Headings: System font stack (600 weight)
- Body: System font stack (400 weight)
- Code/Data: Monospace
- Line Height: 1.5 (body), 1.2 (headings)

#### Component Structure

**1. Login/Signup Page**
```
┌─────────────────────────────────────────────────────────┐
│                     [Logo/Title]                         │
│                                                          │
│              Academic Well-Being Engine                  │
│                                                          │
│         ┌──────────────────────────────┐               │
│         │  Email                        │               │
│         │  [input field]                │               │
│         │                               │               │
│         │  Password                     │               │
│         │  [input field]                │               │
│         │                               │               │
│         │  [Login Button - Full Width]  │               │
│         │                               │               │
│         │  Don't have account? Sign up  │               │
│         └──────────────────────────────┘               │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

**2. Student Dashboard**
```
┌─────────────────────────────────────────────────────────┐
│ [Logo] Dashboard        [Theme Toggle] [Profile] [Logout]│
├─────────────────────────────────────────────────────────┤
│                                                          │
│  Welcome back, [Student Name]!                          │
│                                                          │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ │
│  │ Current  │ │ Burnout  │ │ Wellness │ │ Records  │ │
│  │   GPA    │ │   Risk   │ │  Score   │ │  Count   │ │
│  │   3.8    │ │   LOW    │ │   85%    │ │    24    │ │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘ │
│                                                          │
│  Quick Actions:                                         │
│  [Add Academic Record] [Log Wellness] [View Insights]   │
│                                                          │
│  Recent Activity                    Latest Insights     │
│  ┌────────────────┐                ┌────────────────┐ │
│  │ - Record 1     │                │ • Insight 1    │ │
│  │ - Record 2     │                │ • Insight 2    │ │
│  │ - Record 3     │                │ • Insight 3    │ │
│  └────────────────┘                └────────────────┘ │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

**3. Admin Dashboard**
```
┌─────────────────────────────────────────────────────────┐
│ [Logo] Admin Panel      [Theme Toggle] [Profile] [Logout]│
├─────────────────────────────────────────────────────────┤
│                                                          │
│  System Overview                                        │
│                                                          │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ │
│  │  Total   │ │   High   │ │  Active  │ │  Reports │ │
│  │ Students │ │   Risk   │ │  Today   │ │Generated │ │
│  │   1,234  │ │    42    │ │   856    │ │   3,421  │ │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘ │
│                                                          │
│  ┌─────────────────────────────────────────────────┐  │
│  │         Burnout Risk Distribution (Chart)        │  │
│  │  ▃ ▅ ▇ █ ▆ ▄ ▂ ▁ ▂ ▄ ▆ █ ▇ ▅ ▃                 │  │
│  └─────────────────────────────────────────────────┘  │
│                                                          │
│  High-Risk Students                                     │
│  ┌─────────────────────────────────────────────────┐  │
│  │ Name          │ Risk Score │ Last Updated       │  │
│  │ John Doe      │    87%     │ 2 hours ago        │  │
│  │ Jane Smith    │    82%     │ 5 hours ago        │  │
│  └─────────────────────────────────────────────────┘  │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

**4. Analytics Page**
```
┌─────────────────────────────────────────────────────────┐
│  Your Well-Being Analytics                              │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  Time Period: [Last 30 Days ▼]  [Generate Report]      │
│                                                          │
│  ┌─────────────────────────────────────────────────┐  │
│  │       Academic Performance Trend (Line Chart)    │  │
│  │  GPA ─────────────────────────────────────       │  │
│  │  4.0 │                         ╱──╲              │  │
│  │  3.5 │                    ╱───╱    ╲             │  │
│  │  3.0 │              ╱────╱           ╲           │  │
│  │  2.5 │        ╱────╱                  ╲          │  │
│  └─────────────────────────────────────────────────┘  │
│                                                          │
│  ┌────────────────────┐  ┌──────────────────────┐     │
│  │ Stress Levels      │  │ Sleep Patterns       │     │
│  │  [Heatmap]         │  │  [Bar Chart]         │     │
│  └────────────────────┘  └──────────────────────┘     │
│                                                          │
│  AI-Generated Insights & Recommendations:               │
│  ┌─────────────────────────────────────────────────┐  │
│  │ • Your stress peaks during exam weeks           │  │
│  │ • Sleep quality correlates with GPA              │  │
│  │ • Recommendation: Increase study breaks          │  │
│  └─────────────────────────────────────────────────┘  │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

#### User Journey Flow

**Student Journey:**
1. Land on Login page
2. Login/Register → Dashboard
3. View current status (GPA, risk, wellness)
4. Add academic record OR log wellness data
5. Navigate to Analytics page
6. Generate insights report
7. View recommendations
8. Logout

**Admin Journey:**
1. Login with admin credentials
2. View system overview dashboard
3. Check high-risk students list
4. View detailed analytics
5. Export reports (optional)
6. Manage user accounts
7. Logout

---

### 5. Project Structure

```
academic-wellbeing-engine/
├── supabase/
│   ├── migrations/
│   │   └── [timestamp]_initial_schema.sql
│   └── functions/
│       ├── auth/
│       │   └── index.ts
│       ├── academic/
│       │   └── index.ts
│       ├── wellness/
│       │   └── index.ts
│       ├── insights/
│       │   └── index.ts
│       └── admin/
│           └── index.ts
├── src/
│   ├── components/
│   │   ├── auth/
│   │   │   ├── LoginForm.tsx
│   │   │   └── RegisterForm.tsx
│   │   ├── dashboard/
│   │   │   ├── StudentDashboard.tsx
│   │   │   ├── AdminDashboard.tsx
│   │   │   └── StatsCard.tsx
│   │   ├── forms/
│   │   │   ├── AcademicRecordForm.tsx
│   │   │   └── WellnessRecordForm.tsx
│   │   ├── analytics/
│   │   │   ├── AnalyticsPage.tsx
│   │   │   ├── TrendChart.tsx
│   │   │   └── InsightsPanel.tsx
│   │   ├── layout/
│   │   │   ├── Header.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   └── Layout.tsx
│   │   └── common/
│   │       ├── Button.tsx
│   │       ├── Input.tsx
│   │       ├── Card.tsx
│   │       ├── Loader.tsx
│   │       └── Toast.tsx
│   ├── contexts/
│   │   ├── AuthContext.tsx
│   │   └── ThemeContext.tsx
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   ├── useAcademic.ts
│   │   ├── useWellness.ts
│   │   └── useInsights.ts
│   ├── services/
│   │   ├── api.ts
│   │   ├── auth.service.ts
│   │   ├── academic.service.ts
│   │   ├── wellness.service.ts
│   │   └── insights.service.ts
│   ├── types/
│   │   ├── auth.types.ts
│   │   ├── academic.types.ts
│   │   ├── wellness.types.ts
│   │   └── insights.types.ts
│   ├── utils/
│   │   ├── validators.ts
│   │   ├── formatters.ts
│   │   └── constants.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── public/
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
├── README.md
├── ARCHITECTURE.md
├── API_DOCUMENTATION.md
└── DEPLOYMENT.md
```

---

### 6. Environment Configuration

**.env.example**
```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

---

### 7. Git Workflow & Branching Strategy

#### Branching Model

```
main (production-ready code)
  ├── dev (development branch)
  │    ├── feature/auth-system
  │    ├── feature/academic-crud
  │    ├── feature/wellness-tracking
  │    ├── feature/insights-engine
  │    ├── feature/admin-dashboard
  │    └── bugfix/issue-name
```

#### Workflow Steps

1. Clone repository
2. Create feature branch from `dev`
3. Develop feature
4. Commit with descriptive messages
5. Push to remote
6. Create Pull Request to `dev`
7. Code review
8. Merge to `dev`
9. Test on dev environment
10. Merge `dev` to `main` for production

#### Commit Message Convention

```
feat: Add academic record CRUD operations
fix: Resolve authentication token expiry issue
docs: Update API documentation
style: Format code with prettier
refactor: Optimize insights algorithm
test: Add unit tests for wellness service
```

---

## Summary

This architecture provides:
✅ Scalable serverless infrastructure
✅ Production-grade database design with proper relationships
✅ Secure authentication with JWT and RLS
✅ Clean separation of concerns
✅ Responsive, accessible UI/UX
✅ Comprehensive documentation
✅ CI/CD ready deployment strategy

**Next Steps**: Proceed to Phase 2 - Implementation
