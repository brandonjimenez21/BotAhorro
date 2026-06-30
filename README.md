AhorroBot es un asistente de finanzas personales integrado en WhatsApp. Los usuarios registran sus ingresos y gastos mediante mensajes sencillos: no es necesario descargar ninguna aplicación, crear una cuenta ni adquirir nuevos hábitos. Al final de cada mes, el bot envía automáticamente un resumen en PDF con análisis y sugerencias de ahorro basadas en inteligencia artificial.

Desarrollado como un proyecto de impacto social. Las funciones básicas son gratuitas para siempre. Los colaboradores desbloquean la experiencia completa.

## Stack tecnológico

| Capa | Tecnología | Por qué |
|:---|:---|:---|
| **Mensajería** | Meta WhatsApp Cloud API | Canal que el usuario ya usa a diario |
| **Backend** | Node.js + Express 5 + TypeScript | Stack probado en producción (Efisco) |
| **Base de datos** | Supabase (PostgreSQL) | Free tier suficiente para escala inicial |
| **IA · Parsing** | Claude Haiku (Anthropic) | Costo mínimo (~$0.0002/mensaje), entiende español coloquial colombiano |
| **IA · Análisis** | Claude Sonnet (Anthropic) | Solo para PDFs y chatbot de colaboradores |
| **PDF** | Puppeteer | Genera PDFs desde HTML, flexibilidad total de diseño |
| **Cron jobs** | node-cron | Envío automático del resumen mensual |
| **Deploy** | Render (free tier) | Gratis para proyectos pequeños |
| **CI/CD** | GitHub Actions | Deploy automático en cada push |

### Por qué dos modelos de Claude

Claude Haiku parsea mensajes de texto cortos a un costo de $0.0002 USD por mensaje. Con 500 usuarios activos mandando 10 mensajes al mes, el costo total es $1 USD. Claude Sonnet genera análisis profundos y responde preguntas complejas del chatbot, pero solo se llama para colaboradores y una vez al mes para el PDF completo. El costo se cubre con las contribuciones.

---

## Arquitectura del sistema

```mermaid
sequenceDiagram
    participant U as Usuario (WhatsApp)
    participant W as Webhook (Express)
    participant H as Claude Haiku
    participant S as Claude Sonnet
    participant DB as Supabase
    participant C as Cron Job
    participant P as Puppeteer PDF

    U->>W: "gasté 35000 en mercado"
    W->>H: Parsear → tipo, monto, categoría
    H-->>W: { tipo: "gasto", monto: 35000, cat: "Mercado" }
    W->>DB: Guardar transacción
    W->>U: "✓ Mercado · $35.000. Mes: $287.000 gastos"

    alt Solo colaboradores
        U->>W: "¿cuándo gasto más?"
        W->>DB: Obtener datos del usuario
        W->>S: Analizar patrón de gastos
        S-->>W: "Los viernes y sábados..."
        W->>U: Respuesta del análisis
    end

    Note over C,P: Último día del mes · 8:00 PM
    C->>DB: Obtener transacciones por usuario
    alt Colaborador
        C->>S: Generar sugerencias personalizadas
        C->>P: PDF completo con análisis
    else Free
        C->>P: PDF básico con totales
    end
    C->>U: PDF + mensaje de contribución
```

---