// Validates game state loaded from storage. Malformed records are dropped or
// repaired so a corrupted save never breaks the app or grants rewards.

import { GAME_STATE_VERSION, createInitialGameState } from './engine';
import { OBJECTIVE_KINDS, QUEST_STATUS, QUEST_TYPES } from './quests';

const STATUSES = Object.values(QUEST_STATUS);
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const nonNegativeInt = (value, fallback = 0) => (Number.isInteger(value) && value >= 0 ? value : fallback);
const str = (value) => (typeof value === 'string' ? value : '');
const isoOrNull = (value) => (typeof value === 'string' && !Number.isNaN(Date.parse(value)) ? value : null);

function normalizeCharacter(raw) {
  if (!isObject(raw) || !str(raw.id) || !str(raw.name) || !str(raw.classId)) return null;
  return {
    id: raw.id,
    name: raw.name,
    classId: raw.classId,
    level: Number.isInteger(raw.level) && raw.level >= 1 ? raw.level : 1,
    xp: nonNegativeInt(raw.xp),
    totalXp: nonNegativeInt(raw.totalXp),
    gold: nonNegativeInt(raw.gold),
    tokens: nonNegativeInt(raw.tokens),
    createdAt: isoOrNull(raw.createdAt),
  };
}

function normalizeQuest(raw) {
  if (!isObject(raw) || !str(raw.id) || !str(raw.title)) return null;
  if (!QUEST_TYPES.includes(raw.type) || !STATUSES.includes(raw.status)) return null;
  const objectives = (Array.isArray(raw.objectives) ? raw.objectives : [])
    .filter((o) => isObject(o) && str(o.id) && str(o.label))
    .map((o) =>
      o.kind === OBJECTIVE_KINDS.TIME && Number.isInteger(o.targetMinutes) && o.targetMinutes > 0
        ? { id: o.id, label: o.label, kind: OBJECTIVE_KINDS.TIME, targetMinutes: o.targetMinutes, done: false }
        : { id: o.id, label: o.label, kind: OBJECTIVE_KINDS.CHECK, done: Boolean(o.done) },
    );
  if (objectives.length === 0) return null;
  const rewards = isObject(raw.rewards) ? raw.rewards : {};

  return {
    id: raw.id,
    title: raw.title,
    description: str(raw.description),
    lore: str(raw.lore),
    category: str(raw.category),
    type: raw.type,
    difficulty: str(raw.difficulty) || 'normal',
    rewards: { xp: nonNegativeInt(rewards.xp), gold: nonNegativeInt(rewards.gold), tokens: nonNegativeInt(rewards.tokens) },
    relatedSkills: Array.isArray(raw.relatedSkills) ? raw.relatedSkills.filter((s) => typeof s === 'string') : [],
    prerequisites: Array.isArray(raw.prerequisites) ? raw.prerequisites.filter((id) => typeof id === 'string') : [],
    objectives,
    requiresEvidence: Boolean(raw.requiresEvidence),
    evidence: typeof raw.evidence === 'string' ? raw.evidence : null,
    sessionEvidence:
      isObject(raw.sessionEvidence) && Number.isInteger(raw.sessionEvidence.minutes)
        ? {
            minutes: Math.max(0, raw.sessionEvidence.minutes),
            sessionIds: Array.isArray(raw.sessionEvidence.sessionIds) ? raw.sessionEvidence.sessionIds : [],
          }
        : null,
    deadline: typeof raw.deadline === 'string' ? raw.deadline : null,
    status: raw.status,
    timesClaimed: nonNegativeInt(raw.timesClaimed),
    createdAt: isoOrNull(raw.createdAt),
    activatedAt: isoOrNull(raw.activatedAt),
    completedAt: isoOrNull(raw.completedAt),
    claimedAt: isoOrNull(raw.claimedAt),
    lastClaimedAt: isoOrNull(raw.lastClaimedAt),
  };
}

function normalizeHistoryEntry(raw) {
  if (!isObject(raw) || !str(raw.id) || !str(raw.questId)) return null;
  return {
    id: raw.id,
    questId: raw.questId,
    questTitle: str(raw.questTitle),
    questType: str(raw.questType),
    xp: nonNegativeInt(raw.xp),
    gold: nonNegativeInt(raw.gold),
    tokens: nonNegativeInt(raw.tokens),
    levelBefore: nonNegativeInt(raw.levelBefore, 1),
    levelAfter: nonNegativeInt(raw.levelAfter, 1),
    claimedAt: isoOrNull(raw.claimedAt),
  };
}

function normalizePurchase(raw) {
  if (!isObject(raw) || !str(raw.id)) return null;
  return {
    id: raw.id,
    itemId: str(raw.itemId),
    name: str(raw.name),
    price: nonNegativeInt(raw.price),
    purchasedAt: isoOrNull(raw.purchasedAt),
  };
}

export function normalizeGameState(raw) {
  if (!isObject(raw)) return createInitialGameState();

  const quests = (Array.isArray(raw.quests) ? raw.quests : []).map(normalizeQuest).filter(Boolean);
  const ids = new Set(quests.map((q) => q.id));
  for (const quest of quests) {
    quest.prerequisites = quest.prerequisites.filter((id) => id !== quest.id && ids.has(id));
  }

  return {
    version: GAME_STATE_VERSION,
    character: normalizeCharacter(raw.character),
    pendingGold: nonNegativeInt(raw.pendingGold),
    quests,
    rewardHistory: (Array.isArray(raw.rewardHistory) ? raw.rewardHistory : []).map(normalizeHistoryEntry).filter(Boolean),
    purchaseHistory: (Array.isArray(raw.purchaseHistory) ? raw.purchaseHistory : []).map(normalizePurchase).filter(Boolean),
    migrations: isObject(raw.migrations) ? { ...raw.migrations } : {},
  };
}
