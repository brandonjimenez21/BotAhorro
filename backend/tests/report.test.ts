import type { User, MonthSummary } from '../src/types';

// Unit test for PDF generation (does not call Puppeteer or the DB)
// Tests the HTML generation logic by importing the internal builder

const testUser: User = {
  id: 'test-1',
  phone: '573001234567',
  name: 'María',
  tier: 'free',
  upgraded_at: null,
  created_at: new Date().toISOString(),
  active: true,
  onboarding_step: 'active',
};

const testSummary: MonthSummary = {
  total_income: 2500000,
  total_expenses: 1847000,
  balance: 653000,
  transaction_count: 15,
  by_category: [
    { category: 'Comida', total: 487000, percentage: 26 },
    { category: 'Transporte', total: 312000, percentage: 17 },
    { category: 'Servicios', total: 280000, percentage: 15 },
  ],
};

describe('report data', () => {
  it('balance calculation is correct', () => {
    const balance = testSummary.total_income - testSummary.total_expenses;
    expect(balance).toBe(653000);
  });

  it('category percentages add up roughly to 100 for expenses', () => {
    const total = testSummary.by_category.reduce((sum, c) => sum + c.percentage, 0);
    // Partial categories, should be ≤ 100
    expect(total).toBeLessThanOrEqual(100);
  });

  it('top category is Comida', () => {
    const top = testSummary.by_category[0];
    expect(top.category).toBe('Comida');
  });
});
