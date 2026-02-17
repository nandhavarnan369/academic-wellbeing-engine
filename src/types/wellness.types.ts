export type Mood = 'happy' | 'neutral' | 'sad' | 'anxious' | 'stressed';

export interface WellnessRecord {
  id: string;
  user_id: string;
  date: string;
  stress_level: number;
  sleep_hours: number;
  exercise_mins: number;
  mood: Mood;
  notes: string;
  created_at: string;
}

export interface CreateWellnessRecord {
  date: string;
  stress_level: number;
  sleep_hours: number;
  exercise_mins: number;
  mood: Mood;
  notes?: string;
}

export interface UpdateWellnessRecord extends Partial<CreateWellnessRecord> {
  id: string;
}

export interface WellnessStats {
  total_entries: number;
  avg_stress: number;
  avg_sleep: number;
  avg_exercise: number;
  last_entry_date: string;
}
