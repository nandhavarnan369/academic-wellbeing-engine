export type Grade = 'A' | 'A-' | 'B+' | 'B' | 'B-' | 'C+' | 'C' | 'C-' | 'D' | 'F';

export interface AcademicRecord {
  id: string;
  user_id: string;
  semester: string;
  course_name: string;
  credits: number;
  grade: Grade;
  gpa: number;
  attendance: number;
  submitted_at: string;
  created_at: string;
}

export interface CreateAcademicRecord {
  semester: string;
  course_name: string;
  credits: number;
  grade: Grade;
  gpa: number;
  attendance: number;
}

export interface UpdateAcademicRecord extends Partial<CreateAcademicRecord> {
  id: string;
}

export interface AcademicStats {
  total_courses: number;
  average_gpa: number;
  lowest_gpa: number;
  highest_gpa: number;
  average_attendance: number;
}
