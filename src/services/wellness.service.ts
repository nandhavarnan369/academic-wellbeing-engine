import { supabase } from './api';
import { WellnessRecord, CreateWellnessRecord, UpdateWellnessRecord, WellnessStats } from '../types/wellness.types';

export const wellnessService = {
  async getAll(limit = 30): Promise<WellnessRecord[]> {
    const { data, error } = await supabase
      .from('wellness_records')
      .select('*')
      .order('date', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data as WellnessRecord[];
  },

  async getById(id: string): Promise<WellnessRecord> {
    const { data, error } = await supabase
      .from('wellness_records')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data as WellnessRecord;
  },

  async getByDateRange(startDate: string, endDate: string): Promise<WellnessRecord[]> {
    const { data, error } = await supabase
      .from('wellness_records')
      .select('*')
      .gte('date', startDate)
      .lte('date', endDate)
      .order('date', { ascending: false });

    if (error) throw error;
    return data as WellnessRecord[];
  },

  async create(record: CreateWellnessRecord): Promise<WellnessRecord> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('wellness_records')
      .insert([{ ...record, user_id: user.id }])
      .select()
      .single();

    if (error) throw error;
    return data as WellnessRecord;
  },

  async update(record: UpdateWellnessRecord): Promise<WellnessRecord> {
    const { id, ...updates } = record;

    const { data, error } = await supabase
      .from('wellness_records')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as WellnessRecord;
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('wellness_records')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  async getStats(): Promise<WellnessStats> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('student_wellness_summary')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    if (error) throw error;

    return data as WellnessStats || {
      total_entries: 0,
      avg_stress: 0,
      avg_sleep: 0,
      avg_exercise: 0,
      last_entry_date: '',
    };
  },
};
