import { upgradeToCollaborator, findUserByPhone } from '../db/users';

export async function activateCollaboratorByPhone(phone: string): Promise<{ success: boolean; message: string }> {
  const normalized = normalizePhone(phone);
  const user = await findUserByPhone(normalized);

  if (!user) {
    return { success: false, message: `No encontré usuario con el número ${phone}.` };
  }

  if (user.tier === 'collaborator') {
    return { success: false, message: `${user.name ?? phone} ya es colaborador.` };
  }

  await upgradeToCollaborator(user.id);
  return {
    success: true,
    message: `${user.name ?? phone} activado como colaborador correctamente.`,
  };
}

export async function activateCollaboratorById(userId: string): Promise<void> {
  await upgradeToCollaborator(userId);
}

// Normalize Colombian phone numbers to E.164 format without +
// e.g. "3001234567" → "573001234567", "573001234567" → "573001234567"
export function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('57')) return digits;
  return `57${digits}`;
}
