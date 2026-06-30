import Anthropic from '@anthropic-ai/sdk';
import type { ParsedMessage } from '../types';

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `Eres un asistente que parsea mensajes en español colombiano sobre gastos e ingresos personales.

Devuelve SOLO un JSON válido sin texto adicional:
{
  "tipo": "gasto" | "ingreso" | "consulta" | "desconocido",
  "monto": number | null,
  "categoria": "Comida"|"Transporte"|"Servicios"|"Salud"|"Educación"|"Ocio"|"Deudas"|"Ahorro"|"Ingreso"|"Otro",
  "descripcion": string
}

Reglas:
- "k" o "mil" = miles: "15k"=15000, "2mil"=2000
- Sin monto claro → monto: null
- "me pagaron", "sueldo", "cobré", "vendí", "entrada", "ingresé" → ingreso, categoria "Ingreso"
- Preguntas o consultas → consulta
- Mensajes ambiguos → desconocido
- descripcion: máximo 4 palabras que describan el gasto/ingreso
- Categorías por contexto: almuerzo/comida/mercado/tienda → Comida; bus/taxi/uber/metro/gasolina → Transporte; luz/agua/gas/internet/arriendo → Servicios; médico/farmacia/droga → Salud; colegio/universidad → Educación; cine/bar/fiesta/streaming → Ocio; deuda/cuota/crédito → Deudas; ahorro/cadena → Ahorro`;

const FALLBACK: ParsedMessage = {
  tipo: 'desconocido',
  monto: null,
  categoria: 'Otro',
  descripcion: 'mensaje no reconocido',
};

export async function parseMessage(message: string): Promise<ParsedMessage> {
  try {
    const response = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 150,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: message }],
    });

    const text = response.content[0].type === 'text' ? response.content[0].text.trim() : '';
    const parsed = JSON.parse(text) as ParsedMessage;

    if (!parsed.tipo || !['gasto', 'ingreso', 'consulta', 'desconocido'].includes(parsed.tipo)) {
      return FALLBACK;
    }

    return parsed;
  } catch {
    return FALLBACK;
  }
}
