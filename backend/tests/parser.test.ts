import { parseMessage } from '../src/bot/parser';

// These tests call Claude Haiku — run with ANTHROPIC_API_KEY set
// Skip in CI unless the key is available

const hasKey = !!process.env.ANTHROPIC_API_KEY;

describe('parseMessage', () => {
  (hasKey ? it : it.skip)('parsea gasto de almuerzo', async () => {
    const result = await parseMessage('gasté 8000 en almuerzo');
    expect(result.tipo).toBe('gasto');
    expect(result.monto).toBe(8000);
    expect(result.categoria).toBe('Comida');
  });

  (hasKey ? it : it.skip)('parsea ingreso de sueldo', async () => {
    const result = await parseMessage('me pagaron el sueldo 2500000');
    expect(result.tipo).toBe('ingreso');
    expect(result.monto).toBe(2500000);
  });

  (hasKey ? it : it.skip)('parsea bus con monto corto', async () => {
    const result = await parseMessage('bus 2800');
    expect(result.tipo).toBe('gasto');
    expect(result.monto).toBe(2800);
    expect(result.categoria).toBe('Transporte');
  });

  (hasKey ? it : it.skip)('entiende "k" como miles', async () => {
    const result = await parseMessage('compré zapatos 80k');
    expect(result.tipo).toBe('gasto');
    expect(result.monto).toBe(80000);
  });

  (hasKey ? it : it.skip)('entiende español colombiano coloquial', async () => {
    const result = await parseMessage("compré pa' la tienda 15000");
    expect(result.tipo).toBe('gasto');
    expect(result.monto).toBe(15000);
  });

  (hasKey ? it : it.skip)('clasifica consulta', async () => {
    const result = await parseMessage('¿en qué gasté más este mes?');
    expect(result.tipo).toBe('consulta');
  });

  (hasKey ? it : it.skip)('devuelve desconocido para mensaje ambiguo', async () => {
    const result = await parseMessage('hola qué tal');
    expect(result.tipo).toBe('desconocido');
  });
});
