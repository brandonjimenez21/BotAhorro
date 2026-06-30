import { supabase } from './client';
import type { Transaction, MonthSummary, CategoryTotal, Category } from '../types';

export async function saveTransaction(
  userId: string,
  type: 'income' | 'expense',
  amount: number,
  category: Category,
  description: string,
  rawMessage: string
): Promise<Transaction> {
  const { data, error } = await supabase
    .from('transactions')
    .insert({ user_id: userId, type, amount, category, description, raw_message: rawMessage })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getDailyCount(userId: string): Promise<number> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const { count, error } = await supabase
    .from('transactions')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .gte('created_at', today.toISOString());

  if (error) throw error;
  return count ?? 0;
}

export async function getMonthSummary(userId: string, month?: number, year?: number): Promise<MonthSummary> {
  const now = new Date();
  const targetMonth = month ?? now.getMonth() + 1;
  const targetYear = year ?? now.getFullYear();

  const start = new Date(targetYear, targetMonth - 1, 1).toISOString();
  const end = new Date(targetYear, targetMonth, 0, 23, 59, 59).toISOString();

  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('user_id', userId)
    .gte('created_at', start)
    .lte('created_at', end);

  if (error) throw error;

  const transactions = data ?? [];
  let total_income = 0;
  let total_expenses = 0;
  const categoryMap: Partial<Record<Category, number>> = {};

  for (const t of transactions) {
    if (t.type === 'income') {
      total_income += t.amount;
    } else {
      total_expenses += t.amount;
      categoryMap[t.category as Category] = (categoryMap[t.category as Category] ?? 0) + t.amount;
    }
  }

  const by_category: CategoryTotal[] = Object.entries(categoryMap)
    .map(([cat, total]) => ({
      category: cat as Category,
      total: total as number,
      percentage: total_expenses > 0 ? Math.round(((total as number) / total_expenses) * 100) : 0,
    }))
    .sort((a, b) => b.total - a.total);

  return {
    total_income,
    total_expenses,
    balance: total_income - total_expenses,
    by_category,
    transaction_count: transactions.length,
  };
}

export async function getTodaySummary(userId: string): Promise<{ total: number; count: number }> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('user_id', userId)
    .gte('created_at', today.toISOString());

  if (error) throw error;

  const transactions = data ?? [];
  const total = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  return { total, count: transactions.length };
}

export async function deleteLastTransaction(userId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('transactions')
    .select('id')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1);

  if (error || !data || data.length === 0) return false;

  const { error: deleteError } = await supabase
    .from('transactions')
    .delete()
    .eq('id', data[0].id);

  if (deleteError) return false;
  return true;
}

export async function getCategoryMonthTotal(userId: string, category: Category): Promise<number> {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  const { data, error } = await supabase
    .from('transactions')
    .select('amount')
    .eq('user_id', userId)
    .eq('category', category)
    .gte('created_at', start);

  if (error) throw error;
  return (data ?? []).reduce((sum, t) => sum + t.amount, 0);
}
