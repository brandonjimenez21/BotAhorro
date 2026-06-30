import type { User, ParsedMessage, Category } from '../types';
import {
  saveTransaction,
  getDailyCount,
  getMonthSummary,
  getCategoryMonthTotal,
} from '../db/transactions';

const DAILY_LIMIT_FREE = 8;

const CATEGORY_EMOJI: Record<Category, string> = {
  Comida: '🍽',
  Transporte: '🚌',
  Servicios: '💡',
  Salud: '💊',
  Educación: '📚',
  Ocio: '🎉',
  Deudas: '💳',
  Ahorro: '🐷',
  Ingreso: '💰',
  Otro: '📌',
};

export function formatCOP(amount: number): string {
  return '$' + amount.toLocaleString('es-CO');
}

export function formatCategory(category: Category): string {
  return `${CATEGORY_EMOJI[category]} ${category}`;
}

export async function buildResponse(parsed: ParsedMessage, user: User, rawMessage: string): Promise<string> {
  if (parsed.tipo === 'desconocido' || parsed.monto === null) {
    return (
      'No entendí ese mensaje. Puedes escribir algo como:\n' +
      '• "gasté 8000 en almuerzo"\n' +
      '• "me pagaron 1500000"\n' +
      '• "bus 2800"\n\n' +
      'Escribe *ayuda* para ver todos los comandos.'
    );
  }

  if (parsed.tipo === 'consulta') {
    if (user.tier === 'free') {
      return (
        'El chatbot para consultas está disponible para colaboradores.\n' +
        'Escribe *quiero colaborar* para saber más.'
      );
    }
    // Collaborators handled in chatbot.ts, but forwarded here as fallback
    return 'No pude responder esa pregunta con los datos disponibles.';
  }

  const isIncome = parsed.tipo === 'ingreso';

  // Daily limit check (free users, only for expenses/incomes)
  if (user.tier === 'free') {
    const count = await getDailyCount(user.id);
    if (count >= DAILY_LIMIT_FREE) {
      return (
        `Alcanzaste el límite de ${DAILY_LIMIT_FREE} registros por hoy.\n\n` +
        `El plan colaborador no tiene límites.\n` +
        `Escribe *quiero colaborar* para saber más.`
      );
    }
  }

  const txType = isIncome ? 'income' : 'expense';
  await saveTransaction(
    user.id,
    txType,
    parsed.monto,
    parsed.categoria,
    parsed.descripcion,
    rawMessage
  );

  const summary = await getMonthSummary(user.id);
  const categoryTotal = isIncome ? 0 : await getCategoryMonthTotal(user.id, parsed.categoria);

  const prefix = isIncome ? '✓ Ingreso' : `✓ ${formatCategory(parsed.categoria)}`;
  let response = `${prefix} · ${formatCOP(parsed.monto)}\n`;

  if (isIncome) {
    const balanceSign = summary.balance >= 0 ? '+' : '';
    response += `Balance del mes: ${balanceSign}${formatCOP(summary.balance)}`;
  } else {
    response += `Este mes en ${parsed.categoria}: ${formatCOP(categoryTotal)}`;
  }

  return response;
}

export function buildWelcomeMessage(name: string): string {
  return (
    `Hola ${name} 👋 Ya estás registrado en AhorroBot.\n\n` +
    `Escríbeme cuando gastes o recibas dinero. Así de fácil:\n` +
    `• "gasté 8000 en almuerzo"\n` +
    `• "me pagaron 1500000"\n` +
    `• "bus 2800"\n\n` +
    `Al final del mes te mando tu resumen. ¡Empieza!`
  );
}

export function buildGreetingMessage(): string {
  return `Hola 👋 Soy AhorroBot.\nTe ayudo a entender en qué gastas tu dinero.\n¿Cómo te llamas?`;
}
