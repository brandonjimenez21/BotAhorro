import { Router, Request, Response } from 'express';
import axios from 'axios';
import FormData from 'form-data';
import * as fs from 'fs';
import { findUserByPhone, createUser, updateUserName } from '../db/users';
import { parseMessage } from '../bot/parser';
import { buildResponse, buildWelcomeMessage, buildGreetingMessage } from '../bot/responder';
import { detectCommand, handleCommand } from '../bot/commands';
import type { User } from '../types';

const router = Router();

// Deduplicate processed message IDs (in-memory, last 500)
const processedIds = new Set<string>();
function markProcessed(id: string): boolean {
  if (processedIds.has(id)) return false;
  processedIds.add(id);
  if (processedIds.size > 500) {
    const first = processedIds.values().next().value;
    if (first) processedIds.delete(first);
  }
  return true;
}

// GET /webhook — Meta verification challenge
router.get('/', (req: Request, res: Response) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === process.env.WHATSAPP_VERIFY_TOKEN) {
    console.log('[Webhook] Verified');
    res.status(200).send(challenge);
  } else {
    res.status(403).send('Forbidden');
  }
});

// POST /webhook — incoming messages
router.post('/', async (req: Request, res: Response) => {
  // Acknowledge immediately to avoid Meta retries
  res.status(200).send('OK');

  try {
    const body = req.body;
    if (body?.object !== 'whatsapp_business_account') return;

    for (const entry of body.entry ?? []) {
      for (const change of entry.changes ?? []) {
        const value = change.value;
        if (!value?.messages) continue;

        for (const message of value.messages) {
          if (message.type !== 'text') continue;
          if (!markProcessed(message.id)) continue;

          const phone = message.from as string;
          const text = (message.text?.body as string ?? '').trim();
          if (!text) continue;

          await processIncomingMessage(phone, text);
        }
      }
    }
  } catch (err) {
    console.error('[Webhook] Error processing message:', err);
  }
});

async function processIncomingMessage(phone: string, text: string): Promise<void> {
  let user = await findUserByPhone(phone);

  if (!user) {
    user = await createUser(phone);
    await sendText(phone, buildGreetingMessage());
    return;
  }

  if (!user.active) return;

  // Onboarding: waiting for user's name
  if (user.onboarding_step === 'awaiting_name') {
    const name = extractName(text);
    await updateUserName(user.id, name);
    await sendText(phone, buildWelcomeMessage(name));
    return;
  }

  // Check for known commands first
  const command = detectCommand(text);
  if (command) {
    const reply = await handleCommand(command, user);
    await sendText(phone, reply);
    return;
  }

  // Parse with Claude Haiku
  const parsed = await parseMessage(text);
  const reply = await buildResponse(parsed, user, text);
  await sendText(phone, reply);
}

function extractName(text: string): string {
  // Remove common filler words
  const cleaned = text
    .replace(/^(me llamo|soy|mi nombre es|hola soy|hola me llamo)\s+/i, '')
    .trim();
  // Take first word (first name) and capitalize
  const firstName = cleaned.split(/\s+/)[0] ?? cleaned;
  return firstName.charAt(0).toUpperCase() + firstName.slice(1).toLowerCase();
}

// ─── WhatsApp API helpers ──────────────────────────────────────────────────

const WA_API_URL = `https://graph.facebook.com/v20.0`;

function getPhoneNumberId(): string {
  const id = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!id) throw new Error('Missing WHATSAPP_PHONE_NUMBER_ID');
  return id;
}

function getToken(): string {
  const token = process.env.WHATSAPP_TOKEN;
  if (!token) throw new Error('Missing WHATSAPP_TOKEN');
  return token;
}

export async function sendText(to: string, body: string): Promise<void> {
  try {
    await axios.post(
      `${WA_API_URL}/${getPhoneNumberId()}/messages`,
      {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to,
        type: 'text',
        text: { body, preview_url: false },
      },
      { headers: { Authorization: `Bearer ${getToken()}`, 'Content-Type': 'application/json' } }
    );
  } catch (err: any) {
    console.error('[WhatsApp] sendText error:', err?.response?.data ?? err.message);
  }
}

export async function sendDocument(to: string, filePath: string, filename: string, caption: string): Promise<void> {
  try {
    // 1. Upload media
    const form = new FormData();
    form.append('file', fs.createReadStream(filePath), { filename, contentType: 'application/pdf' });
    form.append('messaging_product', 'whatsapp');

    const uploadRes = await axios.post(
      `${WA_API_URL}/${getPhoneNumberId()}/media`,
      form,
      { headers: { Authorization: `Bearer ${getToken()}`, ...form.getHeaders() } }
    );

    const mediaId = uploadRes.data.id as string;

    // 2. Send document message
    await axios.post(
      `${WA_API_URL}/${getPhoneNumberId()}/messages`,
      {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to,
        type: 'document',
        document: { id: mediaId, filename, caption },
      },
      { headers: { Authorization: `Bearer ${getToken()}`, 'Content-Type': 'application/json' } }
    );
  } catch (err: any) {
    console.error('[WhatsApp] sendDocument error:', err?.response?.data ?? err.message);
  }
}

export default router;
