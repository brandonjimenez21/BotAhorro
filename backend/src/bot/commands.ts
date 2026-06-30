import type { User, MonthSummary } from '../types';
import { getMonthSummary, getTodaySummary, deleteLastTransaction } from '../db/transactions';
import { formatCOP, formatCategory } from './responder';

const COMMANDS = [
  { pattern: /cuánto llevo|cuanto llevo|resumen/i, key: 'summary' },
  { pattern: /mis gastos de hoy|gastos de hoy|hoy/i, key: 'today' },
  { pattern: /categor[ií]as|por categor[ií]a/i, key: 'categories' },
  { pattern: /eso estuvo mal|borrar|borra|deshacer|último mal/i, key: 'undo' },
  { pattern: /quiero colaborar|colaborar|plan completo|premium/i, key: 'collaborate' },
  { pattern: /ayuda|help|comandos/i, key: 'help' },
];

export function detectCommand(message: string): string | null {
  for (const cmd of COMMANDS) {
    if (cmd.pattern.test(message)) return cmd.key;
  }
  return null;
}

export async function handleCommand(command: string, user: User): Promise<string> {
  switch (command) {
    case 'summary': {
      const summary = await getMonthSummary(user.id);
      return buildMonthlySummary(summary, user.name ?? 'Usuario');
    }

    case 'today': {
      const { total, count } = await getTodaySummary(user.id);
      if (count === 0) return 'Hoy no tienes registros todavía.';
      return `Hoy: ${formatCOP(total)} en gastos (${count} registro${count !== 1 ? 's' : ''}).`;
    }

    case 'categories': {
      const summary = await getMonthSummary(user.id);
      if (summary.by_category.length === 0) {
        return 'No tienes gastos registrados este mes.';
      }
      const lines = summary.by_category.map(
        c => `${formatCategory(c.category)}: ${formatCOP(c.total)} (${c.percentage}%)`
      );
      return `Este mes por categoría:\n${lines.join('\n')}`;
    }

    case 'undo': {
      const deleted = await deleteLastTransaction(user.id);
      return deleted
        ? 'Listo, borré el último registro.'
        : 'No encontré ningún registro que borrar.';
    }

    case 'collaborate': {
      const nequi = process.env.NEQUI_NUMBER ?? '300-XXX-XXXX';
      const paypal = process.env.PAYPAL_LINK ?? 'paypal.me/[usuario]';
      return (
        `Para activar el plan colaborador y desbloquear el chatbot, PDF completo con sugerencias de IA e historial sin límites:\n\n` +
        `Haz una contribución de lo que puedas a:\n` +
        `Nequi: ${nequi}\n` +
        `PayPal: ${paypal}\n\n` +
        `Cuando hayas contribuido, manda el comprobante aquí y activo tu cuenta en menos de 24 horas.\n\n` +
        `No hay monto mínimo. Una contribución única activa el plan de forma permanente.`
      );
    }

    case 'help':
    default:
      return (
        `Comandos disponibles:\n` +
        `• *cuánto llevo* → resumen del mes\n` +
        `• *mis gastos de hoy* → lo de hoy\n` +
        `• *categorías* → totales por categoría\n` +
        `• *eso estuvo mal* → borra el último registro\n` +
        `• *quiero colaborar* → activar plan completo\n\n` +
        `Para registrar: solo escribe lo que pasó.\n` +
        `"gasté 8000 en almuerzo" · "me pagaron 1500000" · "bus 2800"`
      );
  }
}

function buildMonthlySummary(summary: MonthSummary, name: string): string {
  const now = new Date();
  const monthName = now.toLocaleString('es-CO', { month: 'long' });

  if (summary.transaction_count === 0) {
    return `${name}, no tienes registros en ${monthName} todavía.`;
  }

  const balanceSign = summary.balance >= 0 ? '+' : '';
  let msg = `Resumen de ${monthName}:\n`;
  msg += `Ingresos: ${formatCOP(summary.total_income)}\n`;
  msg += `Gastos: ${formatCOP(summary.total_expenses)}\n`;
  msg += `Balance: ${balanceSign}${formatCOP(summary.balance)}`;

  if (summary.by_category.length > 0) {
    const top = summary.by_category[0];
    msg += `\n\nMás en ${formatCategory(top.category)}: ${formatCOP(top.total)} (${top.percentage}%)`;
  }

  return msg;
}
