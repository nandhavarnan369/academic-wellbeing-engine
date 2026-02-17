import { supabase } from './api';
import { AcademicRecord, CreateAcademicRecord, UpdateAcademicRecord, AcademicStats } from '../types/academic.types';

export const academicService = {
  async getAll(): Promise<AcademicRecord[]> {
    const { data, error } = await supabase
      .from('academic_records')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as AcademicRecord[];
  },

  async getById(id: string): Promise<AcademicRecord> {
    const { data, error } = await supabase
      .from('academic_records')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data as AcademicRecord;
  },

  async create(record: CreateAcademicRecord): Promise<AcademicRecord> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('academic_records')
      .insert([{ ...record, user_id: user.id }])
      .select()
      .single();

    if (error) throw error;
    return data as AcademicRecord;
  },

  async update(record: UpdateAcademicRecord): Promise<AcademicRecord> {
    const { id, ...updates } = record;

    const { data, error } = await supabase
      .from('academic_records')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as AcademicRecord;
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('academic_records')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  async getStats(): Promise<AcademicStats> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('student_gpa_summary')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    if (error) throw error;

    return data as AcademicStats || {
      total_courses: 0,
      average_gpa: 0,
      lowest_gpa: 0,
      highest_gpa: 0,
      average_attendance: 0,
    };
  },
};
