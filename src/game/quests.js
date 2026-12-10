import { DEFAULT_BALANCE } from './config';

export const QUEST_TYPES = ['main', 'side', 'daily', 'weekly', 'boss'];

export const QUEST_TYPE_LABELS = {
  main: 'Main Quest',
  side: 'Side Quest',
  daily: 'Daily Quest',
  weekly: 'Weekly Quest',
  boss: 'Boss Quest',
};

export const QUEST_STATUS = {
  LOCKED: 'locked',
  AVAILABLE: 'available',
  ACTIVE: 'active',
  COMPLETED: 'completed',
  CLAIMED: 'claimed',
};

export const REPEATABLE_TYPES = ['daily', 'weekly'];

const REWARD_KEYS = ['xp', 'gold', 'tokens'];
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

const trimmed = (value) => (typeof value === 'string' ? value.trim() : '');

export function getDifficulties(balance = DEFAULT_BALANCE) {
  return Object.keys(balance.difficultyMultipliers);
}

export function suggestRewards(type, difficulty, balance = DEFAULT_BALANCE) {
  const base = balance.questTypeRewards[type];
  const multiplier = balance.difficultyMultipliers[difficulty];
  if (!base || multiplier === undefined) return { xp: 0, gold: 0, tokens: 0 };
  return {
    xp: Math.round(base.xp * multiplier),
    gold: Math.round(base.gold * multiplier),
    tokens: base.tokens,
  };
}

export function validateRewards(rewards, balance = DEFAULT_BALANCE) {
  const errors = [];
  for (const key of REWARD_KEYS) {
    const value = rewards?.[key];
    const limit = balance.rewardLimits[key];
    if (!Number.isInteger(value) || value < 0) {
      errors.push(`${key.toUpperCase()} reward must be a whole number of 0 or more.`);
    } else if (value > limit) {
      errors.push(`${key.toUpperCase()} reward cannot exceed ${limit}.`);
    }
  }
  return errors;
}

export function validateQuestInput(input, { balance = DEFAULT_BALANCE, existingQuests = [] } = {}) {
  const errors = [];
  const { limits } = balance;
  const title = trimmed(input?.title);

  if (!title) errors.push('Quest title is required.');
  if (title.length > limits.maxTitleLength) errors.push(`Quest title must be at most ${limits.maxTitleLength} characters.`);
  for (const field of ['description', 'lore', 'category']) {
    if (trimmed(input?.[field]).length > limits.maxTextLength) {
      errors.push(`Quest ${field} is too long.`);
    }
  }
  if (!QUEST_TYPES.includes(input?.type)) errors.push('Choose a valid quest type.');
  if (!getDifficulties(balance).includes(input?.difficulty)) errors.push('Choose a valid difficulty.');

  const objectives = (Array.isArray(input?.objectives) ? input.objectives : []).map(trimmed).filter(Boolean);
  if (objectives.length === 0) errors.push('Add at least one completion objective.');
  if (objectives.length > limits.maxObjectives) errors.push(`A quest can have at most ${limits.maxObjectives} objectives.`);
  if (objectives.some((o) => o.length > limits.maxObjectiveLength)) {
    errors.push(`Objectives must be at most ${limits.maxObjectiveLength} characters.`);
  }

  if (input?.rewards !== undefined) errors.push(...validateRewards(input.rewards, balance));

  const prerequisites = Array.isArray(input?.prerequisites) ? input.prerequisites : [];
  const knownIds = new Set(existingQuests.map((q) => q.id));
  if (prerequisites.some((id) => !knownIds.has(id))) errors.push('Prerequisites must be existing quests.');

  if (input?.deadline && (!DATE_ONLY.test(input.deadline) || Number.isNaN(Date.parse(input.deadline)))) {
    errors.push('Deadline must be a valid date (YYYY-MM-DD).');
  }

  return errors;
}

export function arePrerequisitesMet(quest, quests) {
  return quest.prerequisites.every((id) => {
    const prerequisite = quests.find((q) => q.id === id);
    return !prerequisite || prerequisite.timesClaimed > 0;
  });
}

export function buildQuest(input, { balance = DEFAULT_BALANCE, existingQuests = [], id, now, generateId }) {
  const rewards = input.rewards ?? suggestRewards(input.type, input.difficulty, balance);
  const quest = {
    id,
    title: trimmed(input.title),
    description: trimmed(input.description),
    lore: trimmed(input.lore),
    category: trimmed(input.category),
    type: input.type,
    difficulty: input.difficulty,
    rewards: { xp: rewards.xp, gold: rewards.gold, tokens: rewards.tokens },
    relatedSkills: Array.isArray(input.relatedSkills) ? input.relatedSkills.map(trimmed).filter(Boolean) : [],
    prerequisites: Array.isArray(input.prerequisites) ? [...new Set(input.prerequisites)] : [],
    objectives: input.objectives
      .map(trimmed)
      .filter(Boolean)
      .map((label) => ({ id: generateId(), label, done: false })),
    requiresEvidence: Boolean(input.requiresEvidence),
    evidence: null,
    deadline: input.deadline || null,
    status: QUEST_STATUS.AVAILABLE,
    timesClaimed: 0,
    createdAt: now.toISOString(),
    activatedAt: null,
    completedAt: null,
    claimedAt: null,
    lastClaimedAt: null,
  };
  if (!arePrerequisitesMet(quest, existingQuests)) quest.status = QUEST_STATUS.LOCKED;
  return quest;
}

export function getQuestProgress(quest) {
  const total = quest.objectives.length;
  const done = quest.objectives.filter((o) => o.done).length;
  return { done, total, ratio: total === 0 ? 0 : done / total };
}

export function getCompletionError(quest, evidence) {
  if (quest.status !== QUEST_STATUS.ACTIVE) return 'Only active quests can be completed.';
  if (quest.objectives.some((o) => !o.done)) return 'Finish every objective before completing the quest.';
  if (quest.requiresEvidence && !trimmed(evidence)) return 'This quest requires evidence of completion.';
  return null;
}

export function getClaimError(quest, balance = DEFAULT_BALANCE) {
  if (quest.status === QUEST_STATUS.CLAIMED) return 'Rewards for this quest were already claimed.';
  if (quest.status !== QUEST_STATUS.COMPLETED) return 'Complete the quest before claiming its rewards.';
  const rewardErrors = validateRewards(quest.rewards, balance);
  if (rewardErrors.length > 0) return rewardErrors[0];
  return null;
}

const pad = (n) => String(n).padStart(2, '0');
const localDateKey = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

// Period a repeatable quest belongs to: the local day for dailies, the week starting Monday for weeklies.
export function getPeriodKey(type, date) {
  if (type === 'daily') return localDateKey(date);
  if (type === 'weekly') {
    const monday = new Date(date);
    monday.setDate(date.getDate() - ((date.getDay() + 6) % 7));
    return localDateKey(monday);
  }
  return null;
}

export function shouldResetRepeatable(quest, now) {
  return (
    REPEATABLE_TYPES.includes(quest.type) &&
    quest.status === QUEST_STATUS.CLAIMED &&
    quest.claimedAt != null &&
    getPeriodKey(quest.type, new Date(quest.claimedAt)) !== getPeriodKey(quest.type, now)
  );
}

export function resetQuestProgress(quest, status) {
  return {
    ...quest,
    status,
    objectives: quest.objectives.map((o) => ({ ...o, done: false })),
    evidence: null,
    activatedAt: null,
    completedAt: null,
    claimedAt: status === QUEST_STATUS.CLAIMED ? quest.claimedAt : null,
  };
}

// Deadlines are informational only: an overdue quest can still be completed and claimed.
export function isOverdue(quest, now) {
  if (!quest.deadline) return false;
  if (quest.status === QUEST_STATUS.COMPLETED || quest.status === QUEST_STATUS.CLAIMED) return false;
  return localDateKey(now) > quest.deadline;
}
