import 'dotenv/config';
import express from 'express';
import whatsappRouter from './webhook/whatsapp';
import { startScheduler } from './reports/scheduler';
import { activateCollaboratorByPhone } from './tiers/activation';

const app = express();
const PORT = process.env.PORT ?? 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// WhatsApp webhook
app.use('/webhook', whatsappRouter);

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', version: '0.1.0', timestamp: new Date().toISOString() });
});

// Manual collaborator activation endpoint (protected by internal token)
app.post('/admin/activate', async (req, res) => {
  const adminToken = process.env.ADMIN_TOKEN;
  const authHeader = req.headers['authorization'];

  if (!adminToken || authHeader !== `Bearer ${adminToken}`) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const { phone } = req.body as { phone?: string };
  if (!phone) {
    res.status(400).json({ error: 'phone is required' });
    return;
  }

  const result = await activateCollaboratorByPhone(phone);
  res.status(result.success ? 200 : 400).json(result);
});

// Start cron scheduler
startScheduler();

app.listen(PORT, () => {
  console.log(`[AhorroBot] Running on port ${PORT}`);
});

export default app;
