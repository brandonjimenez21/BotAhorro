import { supabase } from './client';
import type { User } from '../types';

export async function findUserByPhone(phone: string): Promise<User | null> {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('phone', phone)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data ?? null;
}

export async function createUser(phone: string): Promise<User> {
  const { data, error } = await supabase
    .from('users')
    .insert({ phone, tier: 'free', onboarding_step: 'awaiting_name' })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateUserName(userId: string, name: string): Promise<void> {
  const { error } = await supabase
    .from('users')
    .update({ name, onboarding_step: 'active' })
    .eq('id', userId);

  if (error) throw error;
}

export async function upgradeToCollaborator(userId: string): Promise<void> {
  const { error } = await supabase
    .from('users')
    .update({ tier: 'collaborator', upgraded_at: new Date().toISOString() })
    .eq('id', userId);

  if (error) throw error;
}

export async function getAllActiveUsers(): Promise<User[]> {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('active', true)
    .eq('onboarding_step', 'active');

  if (error) throw error;
  return data ?? [];
}

export async function deactivateUser(userId: string): Promise<void> {
  const { error } = await supabase
    .from('users')
    .update({ active: false })
    .eq('id', userId);

  if (error) throw error;
}
