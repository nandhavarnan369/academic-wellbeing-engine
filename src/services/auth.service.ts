import { supabase } from './api';
import { LoginCredentials, RegisterCredentials, User } from '../types/auth.types';

export const authService = {
  async register(credentials: RegisterCredentials): Promise<User> {
    const { email, password, full_name, role = 'student' } = credentials;

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (authError) throw authError;
    if (!authData.user) throw new Error('Registration failed');

    const { data: userData, error: userError } = await supabase
      .from('users')
      .insert([
        {
          id: authData.user.id,
          email,
          full_name,
          role,
        },
      ])
      .select()
      .single();

    if (userError) throw userError;

    return userData as User;
  },

  async login(credentials: LoginCredentials): Promise<User> {
    const { email, password } = credentials;

    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) throw authError;
    if (!authData.user) throw new Error('Login failed');

    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('id', authData.user.id)
      .single();

    if (userError) throw userError;

    if (authData.session?.access_token) {
      localStorage.setItem('access_token', authData.session.access_token);
    }

    return userData as User;
  },

  async logout(): Promise<void> {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    localStorage.removeItem('access_token');
  },

  async getCurrentUser(): Promise<User | null> {
    const { data: { user: authUser } } = await supabase.auth.getUser();

    if (!authUser) return null;

    const { data: userData, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', authUser.id)
      .maybeSingle();

    if (error) throw error;

    return userData as User | null;
  },

  async refreshSession(): Promise<void> {
    const { error } = await supabase.auth.refreshSession();
    if (error) throw error;
  },
};
