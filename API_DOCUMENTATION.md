# API Documentation

## Academic Well-Being Insights Engine - API Reference

This document provides comprehensive API documentation for all backend services and database operations.

---

## Authentication

All API requests (except login/register) require authentication via Supabase JWT tokens.

### Headers
```
Authorization: Bearer <access_token>
Content-Type: application/json
```

---

## API Endpoints

### Authentication Service

#### 1. Register User
Creates a new user account and profile.

**Function:** `authService.register()`

**Parameters:**
```typescript
{
  email: string;
  password: string;
  full_name: string;
  role?: 'student' | 'admin'; // Default: 'student'
}
```

**Response:**
```typescript
{
  id: string;
  email: string;
  full_name: string;
  role: 'student' | 'admin';
  created_at: string;
  updated_at: string;
}
```

**Errors:**
- `400` - Invalid input data
- `409` - Email already exists

---

#### 2. Login User
Authenticates user and returns session token.

**Function:** `authService.login()`

**Parameters:**
```typescript
{
  email: string;
  password: string;
}
```

**Response:**
```typescript
{
  id: string;
  email: string;
  full_name: string;
  role: 'student' | 'admin';
  created_at: string;
  updated_at: string;
}
```

**Errors:**
- `400` - Invalid credentials
- `401` - Authentication failed

---

#### 3. Logout User
Terminates current user session.

**Function:** `authService.logout()`

**Parameters:** None

**Response:** `void`

**Errors:**
- `401` - Not authenticated

---

#### 4. Get Current User
Retrieves authenticated user's profile.

**Function:** `authService.getCurrentUser()`

**Parameters:** None

**Response:**
```typescript
{
  id: string;
  email: string;
  full_name: string;
  role: 'student' | 'admin';
  created_at: string;
  updated_at: string;
} | null
```

---

### Academic Records Service

#### 1. Get All Academic Records
Retrieves all academic records for authenticated user.

**Function:** `academicService.getAll()`

**Parameters:** None

**Response:**
```typescript
Array<{
  id: string;
  user_id: string;
  semester: string;
  course_name: string;
  credits: number;
  grade: 'A' | 'A-' | 'B+' | 'B' | 'B-' | 'C+' | 'C' | 'C-' | 'D' | 'F';
  gpa: number;
  attendance: number;
  submitted_at: string;
  created_at: string;
}>
```

**Errors:**
- `401` - Not authenticated
- `403` - Access denied

---

#### 2. Get Academic Record by ID
Retrieves a specific academic record.

**Function:** `academicService.getById(id)`

**Parameters:**
- `id` (string) - Record ID

**Response:**
```typescript
{
  id: string;
  user_id: string;
  semester: string;
  course_name: string;
  credits: number;
  grade: string;
  gpa: number;
  attendance: number;
  submitted_at: string;
  created_at: string;
}
```

**Errors:**
- `401` - Not authenticated
- `404` - Record not found

---

#### 3. Create Academic Record
Creates a new academic record.

**Function:** `academicService.create(record)`

**Parameters:**
```typescript
{
  semester: string;
  course_name: string;
  credits: number; // 1-6
  grade: 'A' | 'A-' | 'B+' | 'B' | 'B-' | 'C+' | 'C' | 'C-' | 'D' | 'F';
  gpa: number; // 0.0-4.0
  attendance: number; // 0-100
}
```

**Response:**
```typescript
{
  id: string;
  user_id: string;
  semester: string;
  course_name: string;
  credits: number;
  grade: string;
  gpa: number;
  attendance: number;
  submitted_at: string;
  created_at: string;
}
```

**Errors:**
- `400` - Invalid input data
- `401` - Not authenticated

---

#### 4. Update Academic Record
Updates an existing academic record.

**Function:** `academicService.update(record)`

**Parameters:**
```typescript
{
  id: string;
  semester?: string;
  course_name?: string;
  credits?: number;
  grade?: string;
  gpa?: number;
  attendance?: number;
}
```

**Response:**
```typescript
{
  id: string;
  user_id: string;
  semester: string;
  course_name: string;
  credits: number;
  grade: string;
  gpa: number;
  attendance: number;
  submitted_at: string;
  created_at: string;
}
```

**Errors:**
- `400` - Invalid input data
- `401` - Not authenticated
- `404` - Record not found

---

#### 5. Delete Academic Record
Deletes an academic record.

**Function:** `academicService.delete(id)`

**Parameters:**
- `id` (string) - Record ID

**Response:** `void`

**Errors:**
- `401` - Not authenticated
- `404` - Record not found

---

#### 6. Get Academic Statistics
Retrieves aggregate academic statistics.

**Function:** `academicService.getStats()`

**Parameters:** None

**Response:**
```typescript
{
  total_courses: number;
  average_gpa: number;
  lowest_gpa: number;
  highest_gpa: number;
  average_attendance: number;
}
```

**Errors:**
- `401` - Not authenticated

---

### Wellness Records Service

#### 1. Get All Wellness Records
Retrieves wellness records with optional limit.

**Function:** `wellnessService.getAll(limit?)`

**Parameters:**
- `limit` (number, optional) - Maximum records to return (default: 30)

**Response:**
```typescript
Array<{
  id: string;
  user_id: string;
  date: string;
  stress_level: number; // 1-10
  sleep_hours: number;
  exercise_mins: number;
  mood: 'happy' | 'neutral' | 'sad' | 'anxious' | 'stressed';
  notes: string;
  created_at: string;
}>
```

**Errors:**
- `401` - Not authenticated

---

#### 2. Get Wellness Record by ID
Retrieves a specific wellness record.

**Function:** `wellnessService.getById(id)`

**Parameters:**
- `id` (string) - Record ID

**Response:**
```typescript
{
  id: string;
  user_id: string;
  date: string;
  stress_level: number;
  sleep_hours: number;
  exercise_mins: number;
  mood: string;
  notes: string;
  created_at: string;
}
```

**Errors:**
- `401` - Not authenticated
- `404` - Record not found

---

#### 3. Get Wellness Records by Date Range
Retrieves wellness records within a date range.

**Function:** `wellnessService.getByDateRange(startDate, endDate)`

**Parameters:**
- `startDate` (string) - Start date (YYYY-MM-DD)
- `endDate` (string) - End date (YYYY-MM-DD)

**Response:**
```typescript
Array<WellnessRecord>
```

**Errors:**
- `400` - Invalid date format
- `401` - Not authenticated

---

#### 4. Create Wellness Record
Creates a new wellness record.

**Function:** `wellnessService.create(record)`

**Parameters:**
```typescript
{
  date: string; // YYYY-MM-DD
  stress_level: number; // 1-10
  sleep_hours: number; // 0-24
  exercise_mins: number; // >= 0
  mood: 'happy' | 'neutral' | 'sad' | 'anxious' | 'stressed';
  notes?: string;
}
```

**Response:**
```typescript
{
  id: string;
  user_id: string;
  date: string;
  stress_level: number;
  sleep_hours: number;
  exercise_mins: number;
  mood: string;
  notes: string;
  created_at: string;
}
```

**Errors:**
- `400` - Invalid input data
- `401` - Not authenticated
- `409` - Record already exists for this date

---

#### 5. Update Wellness Record
Updates an existing wellness record.

**Function:** `wellnessService.update(record)`

**Parameters:**
```typescript
{
  id: string;
  date?: string;
  stress_level?: number;
  sleep_hours?: number;
  exercise_mins?: number;
  mood?: string;
  notes?: string;
}
```

**Response:**
```typescript
{
  id: string;
  user_id: string;
  date: string;
  stress_level: number;
  sleep_hours: number;
  exercise_mins: number;
  mood: string;
  notes: string;
  created_at: string;
}
```

**Errors:**
- `400` - Invalid input data
- `401` - Not authenticated
- `404` - Record not found

---

#### 6. Delete Wellness Record
Deletes a wellness record.

**Function:** `wellnessService.delete(id)`

**Parameters:**
- `id` (string) - Record ID

**Response:** `void`

**Errors:**
- `401` - Not authenticated
- `404` - Record not found

---

#### 7. Get Wellness Statistics
Retrieves aggregate wellness statistics.

**Function:** `wellnessService.getStats()`

**Parameters:** None

**Response:**
```typescript
{
  total_entries: number;
  avg_stress: number;
  avg_sleep: number;
  avg_exercise: number;
  last_entry_date: string;
}
```

**Errors:**
- `401` - Not authenticated

---

### Insights Service

#### 1. Generate Insights
Generates AI-powered insights and burnout prediction.

**Function:** `insightsService.generateInsights()`

**Parameters:** None

**Response:**
```typescript
{
  id: string;
  user_id: string;
  burnout_risk: 'low' | 'medium' | 'high';
  risk_score: number; // 0-100
  academic_status: string;
  wellness_status: string;
  recommendations: string[];
  key_insights: string[];
  generated_at: string;
  created_at: string;
}
```

**Algorithm:**
The insight generation uses the following factors:
- Academic GPA (weight: 25%)
- Attendance rate (weight: 15%)
- Average stress level (weight: 30%)
- Sleep hours (weight: 20%)
- Exercise minutes (weight: 10%)

**Risk Calculation:**
- Low Risk: Score 0-29
- Medium Risk: Score 30-59
- High Risk: Score 60-100

**Errors:**
- `401` - Not authenticated
- `400` - Insufficient data

---

#### 2. Get All Insight Reports
Retrieves all insight reports for authenticated user.

**Function:** `insightsService.getAllReports()`

**Parameters:** None

**Response:**
```typescript
Array<InsightReport>
```

**Errors:**
- `401` - Not authenticated

---

#### 3. Get Latest Insight Report
Retrieves the most recent insight report.

**Function:** `insightsService.getLatestReport()`

**Parameters:** None

**Response:**
```typescript
InsightReport | null
```

**Errors:**
- `401` - Not authenticated

---

#### 4. Get Admin Statistics (Admin Only)
Retrieves system-wide statistics.

**Function:** `insightsService.getAdminStats()`

**Parameters:** None

**Response:**
```typescript
{
  total_students: number;
  high_risk_count: number;
  active_today: number;
  total_reports: number;
}
```

**Errors:**
- `401` - Not authenticated
- `403` - Admin access required

---

#### 5. Get High-Risk Students (Admin Only)
Retrieves list of high-risk students.

**Function:** `insightsService.getHighRiskStudents()`

**Parameters:** None

**Response:**
```typescript
Array<{
  id: string;
  full_name: string;
  email: string;
  risk_score: number;
  burnout_risk: 'high';
  last_updated: string;
}>
```

**Errors:**
- `401` - Not authenticated
- `403` - Admin access required

---

## Database Views

### student_gpa_summary
Aggregated view of student academic performance.

**Columns:**
- `user_id` - Student ID
- `total_courses` - Total number of courses
- `average_gpa` - Average GPA across all courses
- `lowest_gpa` - Lowest course GPA
- `highest_gpa` - Highest course GPA
- `average_attendance` - Average attendance percentage

---

### student_wellness_summary
Aggregated view of student wellness data.

**Columns:**
- `user_id` - Student ID
- `total_entries` - Total wellness entries
- `avg_stress` - Average stress level
- `avg_sleep` - Average sleep hours
- `avg_exercise` - Average exercise minutes
- `last_entry_date` - Date of most recent entry

---

## Error Handling

All API calls follow consistent error handling:

**Error Response Format:**
```typescript
{
  error: {
    message: string;
    code?: string;
    details?: any;
  }
}
```

**Common HTTP Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `500` - Internal Server Error

---

## Rate Limiting

No rate limiting is currently implemented. For production deployment, consider:
- 100 requests per minute per user
- 1000 requests per hour per IP

---

## Security Considerations

1. All endpoints use Row Level Security (RLS)
2. JWT tokens expire after 1 hour
3. Passwords are hashed using bcrypt
4. SQL injection prevention via parameterized queries
5. XSS prevention via input sanitization
6. CORS configured for production domain only

---

## Testing

### Example API Call (JavaScript)
```javascript
import { academicService } from './services/academic.service';

async function createAcademicRecord() {
  try {
    const record = await academicService.create({
      semester: 'Fall 2024',
      course_name: 'Data Structures',
      credits: 3,
      grade: 'A',
      gpa: 4.0,
      attendance: 95
    });
    console.log('Record created:', record);
  } catch (error) {
    console.error('Error:', error.message);
  }
}
```

### Postman Collection Structure
```
Academic Well-Being API
├── Authentication
│   ├── Register
│   ├── Login
│   └── Logout
├── Academic Records
│   ├── Get All
│   ├── Get by ID
│   ├── Create
│   ├── Update
│   ├── Delete
│   └── Get Stats
├── Wellness Records
│   ├── Get All
│   ├── Get by ID
│   ├── Create
│   ├── Update
│   ├── Delete
│   └── Get Stats
└── Insights
    ├── Generate
    ├── Get Latest
    ├── Get All
    ├── Admin Stats
    └── High Risk Students
```

---

## Support

For API support and questions:
- Documentation: See ARCHITECTURE.md
- Issues: GitHub Issues
- Email: support@academicwellbeing.edu
