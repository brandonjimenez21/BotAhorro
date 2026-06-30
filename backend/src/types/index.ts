export type Tier = 'free' | 'collaborator';

export type Category =
  | 'Comida'
  | 'Transporte'
  | 'Servicios'
  | 'Salud'
  | 'Educación'
  | 'Ocio'
  | 'Deudas'
  | 'Ahorro'
  | 'Ingreso'
  | 'Otro';

export type TransactionType = 'income' | 'expense';

export type ParsedType = 'gasto' | 'ingreso' | 'consulta' | 'desconocido';

export interface User {
  id: string;
  phone: string;
  name: string | null;
  tier: Tier;
  upgraded_at: string | null;
  created_at: string;
  active: boolean;
  onboarding_step: 'awaiting_name' | 'active';
}

export interface Transaction {
  id: string;
  user_id: string;
  type: TransactionType;
  amount: number;
  category: Category;
  description: string;
  raw_message: string;
  created_at: string;
}

export interface ParsedMessage {
  tipo: ParsedType;
  monto: number | null;
  categoria: Category;
  descripcion: string;
}

export interface MonthlyReport {
  id: string;
  user_id: string;
  month: number;
  year: number;
  tier_at_generation: Tier;
  total_income: number;
  total_expenses: number;
  pdf_url: string | null;
  sent_at: string | null;
}

export interface CategoryTotal {
  category: Category;
  total: number;
  percentage: number;
}

export interface MonthSummary {
  total_income: number;
  total_expenses: number;
  balance: number;
  by_category: CategoryTotal[];
  transaction_count: number;
}
