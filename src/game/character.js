import { DEFAULT_BALANCE } from './config';

export function validateCharacterInput(input, balance = DEFAULT_BALANCE) {
  const errors = [];
  const name = typeof input?.name === 'string' ? input.name.trim() : '';
  if (!name) errors.push('Character name is required.');
  if (name.length > balance.limits.maxCharacterNameLength) {
    errors.push(`Character name must be at most ${balance.limits.maxCharacterNameLength} characters.`);
  }
  if (!balance.classes.some((c) => c.id === input?.classId)) {
    errors.push('Choose a valid class.');
  }
  return errors;
}

export function buildCharacter(input, { id, now }) {
  return {
    id,
    name: input.name.trim(),
    classId: input.classId,
    level: 1,
    xp: 0,
    totalXp: 0,
    gold: 0,
    tokens: 0,
    createdAt: now.toISOString(),
  };
}

export function getClassInfo(classId, balance = DEFAULT_BALANCE) {
  return balance.classes.find((c) => c.id === classId) || null;
}
