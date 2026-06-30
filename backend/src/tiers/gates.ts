import type { User } from '../types';

export function isCollaborator(user: User): boolean {
  return user.tier === 'collaborator';
}

export function isFree(user: User): boolean {
  return user.tier === 'free';
}

export function canUseChatbot(user: User): boolean {
  return isCollaborator(user);
}

export function canAccessFullHistory(user: User): boolean {
  return isCollaborator(user);
}

export function canGetFullPDF(user: User): boolean {
  return isCollaborator(user);
}
