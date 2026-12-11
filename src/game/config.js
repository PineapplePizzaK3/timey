// Default game balance. Every rule in src/game reads its numbers from a balance
// object so progression can be tuned without touching engine code.

export const DEFAULT_BALANCE = {
  xpCurve: {
    // XP required to go from `level` to `level + 1` = base + perLevel × (level − 1)
    base: 100,
    perLevel: 25,
    // null = no level cap
    maxLevel: null,
  },

  // Suggested rewards per quest type at "normal" difficulty.
  questTypeRewards: {
    main: { xp: 120, gold: 40, tokens: 0 },
    side: { xp: 50, gold: 15, tokens: 0 },
    daily: { xp: 20, gold: 5, tokens: 0 },
    weekly: { xp: 80, gold: 25, tokens: 0 },
    boss: { xp: 250, gold: 80, tokens: 1 },
  },

  // Multiplies suggested XP and Gold. Tokens are milestone credits and are not scaled.
  difficultyMultipliers: {
    easy: 0.5,
    normal: 1,
    hard: 1.5,
    epic: 2.5,
  },

  // Upper bound for any single quest reward; claims above this are rejected.
  rewardLimits: {
    xp: 2000,
    gold: 1000,
    tokens: 5,
  },

  limits: {
    maxActiveQuests: 10,
    maxObjectives: 20,
    maxTitleLength: 80,
    maxTextLength: 2000,
    maxObjectiveLength: 120,
    maxObjectiveMinutes: 1440,
    maxPurchasePrice: 1000000,
    maxCharacterNameLength: 24,
    rewardHistorySize: 200,
    purchaseHistorySize: 200,
  },

  classes: [
    { id: 'warrior', name: 'Warrior', focus: ['Execution', 'Productivity', 'Discipline', 'Goal completion'] },
    { id: 'mage', name: 'Mage', focus: ['Knowledge', 'Learning', 'Intellectual development', 'Technical skills'] },
    { id: 'ranger', name: 'Ranger', focus: ['Consistency', 'Health', 'Habits', 'Exploration'] },
    { id: 'paladin', name: 'Paladin', focus: ['Balance', 'Responsibilities', 'Financial development', 'Life management'] },
  ],
};

const isPlainObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

function deepMerge(base, overrides) {
  if (!isPlainObject(overrides)) return base;
  const result = { ...base };
  for (const [key, value] of Object.entries(overrides)) {
    result[key] = isPlainObject(value) && isPlainObject(base[key]) ? deepMerge(base[key], value) : value;
  }
  return result;
}

export function resolveBalance(overrides) {
  return deepMerge(DEFAULT_BALANCE, overrides);
}
