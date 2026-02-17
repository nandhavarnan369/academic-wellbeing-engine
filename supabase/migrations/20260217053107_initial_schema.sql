/*
  # Academic Well-Being Insights Engine - Initial Database Schema
  
  ## Overview
  This migration creates the complete database structure for the Academic Well-Being
  Insights Engine, including user management, academic records, wellness tracking,
  and insights reporting with comprehensive security policies.

  ## Tables Created
  
  ### 1. users
  Extended user profile table linked to Supabase auth.users
  - id: UUID (references auth.users)
  - email: User email address
  - full_name: Student/Admin full name
  - role: Access level (student/admin)
  - created_at/updated_at: Timestamps
  
  ### 2. academic_records
  Stores student academic performance data
  - id: Primary key
  - user_id: Foreign key to users
  - semester: Academic term (e.g., "Fall 2024")
  - course_name: Name of the course
  - credits: Course credit hours
  - grade: Letter grade (A, B, C, etc.)
  - gpa: Grade point average for course (0.0-4.0)
  - attendance: Attendance percentage (0-100)
  - submitted_at: When student submitted this record
  
  ### 3. wellness_records
  Daily wellness tracking data
  - id: Primary key
  - user_id: Foreign key to users
  - date: Date of wellness entry
  - stress_level: Scale of 1-10
  - sleep_hours: Hours of sleep (decimal)
  - exercise_mins: Minutes of exercise
  - mood: Text description (happy/neutral/sad/anxious)
  - notes: Optional wellness notes
  
  ### 4. insights_reports
  AI-generated insights and burnout predictions
  - id: Primary key
  - user_id: Foreign key to users
  - burnout_risk: Risk level (low/medium/high)
  - risk_score: Numerical score (0-100)
  - academic_status: Performance summary
  - wellness_status: Wellness summary
  - recommendations: JSON array of suggestions
  - key_insights: JSON array of insights
  - generated_at: When report was generated

  ## Security
  
  All tables have Row Level Security (RLS) enabled with the following policies:
  - Students can only access their own data
  - Admins can access all data for analytics
  - Anonymous users have no access
  - All policies verify authentication via auth.uid()
  
  ## Indexes
  
  Strategic indexes for optimal query performance:
  - Foreign key indexes for all user_id columns
  - Composite indexes for common query patterns
  - Partial indexes for high-risk filtering
  - Date-based indexes for temporal queries
*/

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- USERS TABLE
-- =============================================

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users
CREATE POLICY "Users can view own profile"
  ON users FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Admins can view all users"
  ON users FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

-- Index for role-based queries
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- =============================================
-- ACADEMIC RECORDS TABLE
-- =============================================

CREATE TABLE IF NOT EXISTS academic_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  semester TEXT NOT NULL,
  course_name TEXT NOT NULL,
  credits INTEGER NOT NULL CHECK (credits > 0 AND credits <= 6),
  grade TEXT NOT NULL CHECK (grade IN ('A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D', 'F')),
  gpa DECIMAL(3, 2) NOT NULL CHECK (gpa >= 0.0 AND gpa <= 4.0),
  attendance DECIMAL(5, 2) NOT NULL DEFAULT 100.0 CHECK (attendance >= 0 AND attendance <= 100),
  submitted_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE academic_records ENABLE ROW LEVEL SECURITY;

-- RLS Policies for academic_records
CREATE POLICY "Students can view own academic records"
  ON academic_records FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Students can create own academic records"
  ON academic_records FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Students can update own academic records"
  ON academic_records FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Students can delete own academic records"
  ON academic_records FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all academic records"
  ON academic_records FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

-- Indexes for academic_records
CREATE INDEX IF NOT EXISTS idx_academic_user_id ON academic_records(user_id);
CREATE INDEX IF NOT EXISTS idx_academic_semester ON academic_records(user_id, semester);
CREATE INDEX IF NOT EXISTS idx_academic_created ON academic_records(user_id, created_at DESC);

-- =============================================
-- WELLNESS RECORDS TABLE
-- =============================================

CREATE TABLE IF NOT EXISTS wellness_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  stress_level INTEGER NOT NULL CHECK (stress_level >= 1 AND stress_level <= 10),
  sleep_hours DECIMAL(4, 2) NOT NULL CHECK (sleep_hours >= 0 AND sleep_hours <= 24),
  exercise_mins INTEGER NOT NULL DEFAULT 0 CHECK (exercise_mins >= 0),
  mood TEXT NOT NULL CHECK (mood IN ('happy', 'neutral', 'sad', 'anxious', 'stressed')),
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, date)
);

-- Enable RLS
ALTER TABLE wellness_records ENABLE ROW LEVEL SECURITY;

-- RLS Policies for wellness_records
CREATE POLICY "Students can view own wellness records"
  ON wellness_records FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Students can create own wellness records"
  ON wellness_records FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Students can update own wellness records"
  ON wellness_records FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Students can delete own wellness records"
  ON wellness_records FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all wellness records"
  ON wellness_records FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

-- Indexes for wellness_records
CREATE INDEX IF NOT EXISTS idx_wellness_user_id ON wellness_records(user_id);
CREATE INDEX IF NOT EXISTS idx_wellness_date ON wellness_records(user_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_wellness_stress ON wellness_records(stress_level) WHERE stress_level >= 8;

-- =============================================
-- INSIGHTS REPORTS TABLE
-- =============================================

CREATE TABLE IF NOT EXISTS insights_reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  burnout_risk TEXT NOT NULL CHECK (burnout_risk IN ('low', 'medium', 'high')),
  risk_score DECIMAL(5, 2) NOT NULL CHECK (risk_score >= 0 AND risk_score <= 100),
  academic_status TEXT NOT NULL DEFAULT '',
  wellness_status TEXT NOT NULL DEFAULT '',
  recommendations JSONB NOT NULL DEFAULT '[]'::jsonb,
  key_insights JSONB NOT NULL DEFAULT '[]'::jsonb,
  generated_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE insights_reports ENABLE ROW LEVEL SECURITY;

-- RLS Policies for insights_reports
CREATE POLICY "Students can view own insights reports"
  ON insights_reports FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Students can create own insights reports"
  ON insights_reports FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Students can delete own insights reports"
  ON insights_reports FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all insights reports"
  ON insights_reports FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

-- Indexes for insights_reports
CREATE INDEX IF NOT EXISTS idx_insights_user_id ON insights_reports(user_id);
CREATE INDEX IF NOT EXISTS idx_insights_generated ON insights_reports(user_id, generated_at DESC);
CREATE INDEX IF NOT EXISTS idx_insights_risk ON insights_reports(burnout_risk);
CREATE INDEX IF NOT EXISTS idx_insights_high_risk ON insights_reports(user_id, burnout_risk) WHERE burnout_risk = 'high';

-- =============================================
-- FUNCTIONS & TRIGGERS
-- =============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger for users table
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =============================================
-- HELPER VIEWS FOR ANALYTICS
-- =============================================

-- View for calculating average GPA per student
CREATE OR REPLACE VIEW student_gpa_summary AS
SELECT 
  user_id,
  COUNT(*) as total_courses,
  AVG(gpa) as average_gpa,
  MIN(gpa) as lowest_gpa,
  MAX(gpa) as highest_gpa,
  AVG(attendance) as average_attendance
FROM academic_records
GROUP BY user_id;

-- View for wellness trends
CREATE OR REPLACE VIEW student_wellness_summary AS
SELECT 
  user_id,
  COUNT(*) as total_entries,
  AVG(stress_level) as avg_stress,
  AVG(sleep_hours) as avg_sleep,
  AVG(exercise_mins) as avg_exercise,
  MAX(date) as last_entry_date
FROM wellness_records
GROUP BY user_id;
