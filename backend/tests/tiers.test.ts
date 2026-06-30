import { isCollaborator, isFree, canUseChatbot, canGetFullPDF } from '../src/tiers/gates';
import type { User } from '../src/types';

const freeUser: User = {
  id: 'test-1',
  phone: '573001234567',
  name: 'María',
  tier: 'free',
  upgraded_at: null,
  created_at: new Date().toISOString(),
  active: true,
  onboarding_step: 'active',
};

const collaborator: User = {
  ...freeUser,
  id: 'test-2',
  tier: 'collaborator',
  upgraded_at: new Date().toISOString(),
};

describe('tier gates', () => {
  it('free user is correctly identified', () => {
    expect(isFree(freeUser)).toBe(true);
    expect(isCollaborator(freeUser)).toBe(false);
  });

  it('collaborator is correctly identified', () => {
    expect(isCollaborator(collaborator)).toBe(true);
    expect(isFree(collaborator)).toBe(false);
  });

  it('free user cannot use chatbot', () => {
    expect(canUseChatbot(freeUser)).toBe(false);
  });

  it('collaborator can use chatbot', () => {
    expect(canUseChatbot(collaborator)).toBe(true);
  });

  it('free user cannot get full PDF', () => {
    expect(canGetFullPDF(freeUser)).toBe(false);
  });

  it('collaborator can get full PDF', () => {
    expect(canGetFullPDF(collaborator)).toBe(true);
  });
});
