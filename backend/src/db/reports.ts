import { supabase } from './client';
import type { MonthlyReport, Tier } from '../types';

export async function saveReport(
  userId: string,
  month: number,
  year: number,
  tier: Tier,
  totalIncome: number,
  totalExpenses: number,
  pdfUrl: string | null
): Promise<MonthlyReport> {
  const { data, error } = await supabase
    .from('monthly_reports')
    .insert({
      user_id: userId,
      month,
      year,
      tier_at_generation: tier,
      total_income: totalIncome,
      total_expenses: totalExpenses,
      pdf_url: pdfUrl,
      sent_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function reportExistsForMonth(userId: string, month: number, year: number): Promise<boolean> {
  const { count, error } = await supabase
    .from('monthly_reports')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('month', month)
    .eq('year', year);

  if (error) return false;
  return (count ?? 0) > 0;
}
