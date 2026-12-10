// Pure game engine. Every operation takes the current game state and returns
// either { ok: true, state, events } or { ok: false, error } without mutating
// its input. Events describe what happened so the presentation layer can
// react (notifications now, reward animations later).

import { DEFAULT_BALANCE } from './config';
import { applyXp } from './progression';
import { buildCharacter, validateCharacterInput } from './character';
import {
  QUEST_STATUS,
  arePrerequisitesMet,
  buildQuest,
  getClaimError,
  getCompletionError,
  resetQuestProgress,
  shouldResetRepeatable,
  validateQuestInput,
} from './quests';

export const GAME_STATE_VERSION = 1;

export function createInitialGameState() {
  return {
    version: GAME_STATE_VERSION,
    character: null,
    quests: [],
    rewardHistory: [],
  };
}

function defaultGenerateId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function resolveContext(ctx = {}) {
  return {
    balance: ctx.balance ?? DEFAULT_BALANCE,
    now: ctx.now ?? new Date(),
    generateId: ctx.generateId ?? defaultGenerateId,
  };
}

const ok = (state, events = []) => ({ ok: true, state, events });
const fail = (error) => ({ ok: false, error });

function findQuest(state, questId) {
  return state.quests.find((q) => q.id === questId) || null;
}

function replaceQuest(state, quest) {
  return { ...state, quests: state.quests.map((q) => (q.id === quest.id ? quest : q)) };
}

// Unlocks quests whose prerequisites are now satisfied and locks available
// quests whose prerequisites are not. Quests already in progress are left alone.
function syncLocks(quests) {
  const unlocked = [];
  const next = quests.map((quest) => {
    const met = arePrerequisitesMet(quest, quests);
    if (quest.status === QUEST_STATUS.LOCKED && met) {
      unlocked.push(quest.id);
      return { ...quest, status: QUEST_STATUS.AVAILABLE };
    }
    if (quest.status === QUEST_STATUS.AVAILABLE && !met) {
      return { ...quest, status: QUEST_STATUS.LOCKED };
    }
    return quest;
  });
  return { quests: next, unlocked };
}

export function createCharacter(state, input, ctx) {
  const { balance, now, generateId } = resolveContext(ctx);
  if (state.character) return fail('A character already exists.');
  const errors = validateCharacterInput(input, balance);
  if (errors.length > 0) return fail(errors[0]);
  const character = buildCharacter(input, { id: generateId(), now });
  return ok({ ...state, character }, [{ type: 'characterCreated', characterId: character.id }]);
}

export function createQuest(state, input, ctx) {
  const { balance, now, generateId } = resolveContext(ctx);
  const errors = validateQuestInput(input, { balance, existingQuests: state.quests });
  if (errors.length > 0) return fail(errors[0]);
  const quest = buildQuest(input, { balance, existingQuests: state.quests, id: generateId(), now, generateId });
  return ok({ ...state, quests: [...state.quests, quest] }, [{ type: 'questCreated', questId: quest.id }]);
}

export function activateQuest(state, { questId }, ctx) {
  const { balance, now } = resolveContext(ctx);
  const quest = findQuest(state, questId);
  if (!quest) return fail('Quest not found.');
  if (quest.status === QUEST_STATUS.LOCKED) return fail('This quest is locked. Claim its prerequisite quests first.');
  if (quest.status !== QUEST_STATUS.AVAILABLE) return fail('Only available quests can be activated.');
  const activeCount = state.quests.filter((q) => q.status === QUEST_STATUS.ACTIVE).length;
  if (activeCount >= balance.limits.maxActiveQuests) {
    return fail(`You can have at most ${balance.limits.maxActiveQuests} active quests.`);
  }
  const next = { ...quest, status: QUEST_STATUS.ACTIVE, activatedAt: now.toISOString() };
  return ok(replaceQuest(state, next), [{ type: 'questActivated', questId }]);
}

export function toggleObjective(state, { questId, objectiveId }) {
  const quest = findQuest(state, questId);
  if (!quest) return fail('Quest not found.');
  if (quest.status !== QUEST_STATUS.ACTIVE) return fail('Objectives can only be updated on active quests.');
  if (!quest.objectives.some((o) => o.id === objectiveId)) return fail('Objective not found.');
  const next = {
    ...quest,
    objectives: quest.objectives.map((o) => (o.id === objectiveId ? { ...o, done: !o.done } : o)),
  };
  return ok(replaceQuest(state, next));
}

export function completeQuest(state, { questId, evidence }, ctx) {
  const { now } = resolveContext(ctx);
  const quest = findQuest(state, questId);
  if (!quest) return fail('Quest not found.');
  const error = getCompletionError(quest, evidence);
  if (error) return fail(error);
  const note = typeof evidence === 'string' && evidence.trim() ? evidence.trim() : null;
  const next = { ...quest, status: QUEST_STATUS.COMPLETED, evidence: note, completedAt: now.toISOString() };
  return ok(replaceQuest(state, next), [{ type: 'questCompleted', questId }]);
}

export function claimQuest(state, { questId }, ctx) {
  const { balance, now, generateId } = resolveContext(ctx);
  if (!state.character) return fail('Create a character before claiming rewards.');
  const quest = findQuest(state, questId);
  if (!quest) return fail('Quest not found.');
  const error = getClaimError(quest, balance);
  if (error) return fail(error);

  const { xp, gold, tokens } = quest.rewards;
  const before = state.character;
  const progress = applyXp(before, xp, balance);
  const character = {
    ...before,
    level: progress.level,
    xp: progress.xp,
    totalXp: progress.totalXp,
    gold: before.gold + gold,
    tokens: before.tokens + tokens,
  };

  const claimedAt = now.toISOString();
  const claimedQuest = {
    ...quest,
    status: QUEST_STATUS.CLAIMED,
    claimedAt,
    lastClaimedAt: claimedAt,
    timesClaimed: quest.timesClaimed + 1,
  };
  const { quests, unlocked } = syncLocks(state.quests.map((q) => (q.id === questId ? claimedQuest : q)));

  const historyEntry = {
    id: generateId(),
    questId,
    questTitle: quest.title,
    questType: quest.type,
    xp,
    gold,
    tokens,
    levelBefore: before.level,
    levelAfter: character.level,
    claimedAt,
  };
  const rewardHistory = [historyEntry, ...state.rewardHistory].slice(0, balance.limits.rewardHistorySize);

  const events = [{ type: 'questClaimed', questId, rewards: { xp, gold, tokens } }];
  if (progress.levelsGained > 0) {
    events.push({ type: 'levelUp', from: before.level, to: character.level });
  }
  for (const id of unlocked) events.push({ type: 'questUnlocked', questId: id });

  return ok({ ...state, character, quests, rewardHistory }, events);
}

export function abandonQuest(state, { questId }) {
  const quest = findQuest(state, questId);
  if (!quest) return fail('Quest not found.');
  if (quest.status !== QUEST_STATUS.ACTIVE) return fail('Only active quests can be abandoned.');
  return ok(replaceQuest(state, resetQuestProgress(quest, QUEST_STATUS.AVAILABLE)), [
    { type: 'questAbandoned', questId },
  ]);
}

export function deleteQuest(state, { questId }) {
  if (!findQuest(state, questId)) return fail('Quest not found.');
  const remaining = state.quests
    .filter((q) => q.id !== questId)
    .map((q) =>
      q.prerequisites.includes(questId) ? { ...q, prerequisites: q.prerequisites.filter((id) => id !== questId) } : q,
    );
  const { quests, unlocked } = syncLocks(remaining);
  return ok({ ...state, quests }, [
    { type: 'questDeleted', questId },
    ...unlocked.map((id) => ({ type: 'questUnlocked', questId: id })),
  ]);
}

// Makes claimed daily/weekly quests available again once their period has
// passed. Missing a period has no penalty; the quest simply waits.
export function refreshQuests(state, ctx) {
  const { now } = resolveContext(ctx);
  let changed = false;
  const reset = state.quests.map((quest) => {
    if (!shouldResetRepeatable(quest, now)) return quest;
    changed = true;
    return resetQuestProgress(quest, QUEST_STATUS.AVAILABLE);
  });
  const { quests, unlocked } = syncLocks(reset);
  if (!changed && unlocked.length === 0 && quests.every((q, i) => q === reset[i])) return ok(state);
  return ok({ ...state, quests }, unlocked.map((id) => ({ type: 'questUnlocked', questId: id })));
}
