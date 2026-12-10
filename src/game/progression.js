import { DEFAULT_BALANCE } from './config';

const isPositiveInteger = (value) => Number.isInteger(value) && value >= 1;

export function xpToNextLevel(level, balance = DEFAULT_BALANCE) {
  if (!isPositiveInteger(level)) {
    throw new RangeError(`Invalid level: ${level}`);
  }
  const { base, perLevel } = balance.xpCurve;
  return base + perLevel * (level - 1);
}

// Cumulative XP needed to reach `level` starting from level 1.
export function totalXpForLevel(level, balance = DEFAULT_BALANCE) {
  if (!isPositiveInteger(level)) {
    throw new RangeError(`Invalid level: ${level}`);
  }
  const { base, perLevel } = balance.xpCurve;
  const steps = level - 1;
  return steps * base + (perLevel * steps * (steps - 1)) / 2;
}

export function isMaxLevel(level, balance = DEFAULT_BALANCE) {
  const { maxLevel } = balance.xpCurve;
  return maxLevel != null && level >= maxLevel;
}

/**
 * Adds XP to a progression record ({ level, xp, totalXp }), carrying over
 * any surplus across as many levels as it covers.
 */
export function applyXp(progress, amount, balance = DEFAULT_BALANCE) {
  if (!Number.isInteger(amount) || amount < 0) {
    throw new RangeError(`XP amount must be a non-negative integer, got ${amount}`);
  }

  let { level, xp } = progress;
  const startLevel = level;
  xp += amount;

  while (!isMaxLevel(level, balance) && xp >= xpToNextLevel(level, balance)) {
    xp -= xpToNextLevel(level, balance);
    level += 1;
  }
  if (isMaxLevel(level, balance)) xp = 0;

  return {
    level,
    xp,
    totalXp: progress.totalXp + amount,
    levelsGained: level - startLevel,
  };
}

export function getLevelProgress(progress, balance = DEFAULT_BALANCE) {
  const maxed = isMaxLevel(progress.level, balance);
  const needed = maxed ? 0 : xpToNextLevel(progress.level, balance);
  return {
    level: progress.level,
    xp: progress.xp,
    xpToNext: needed,
    ratio: maxed ? 1 : Math.min(1, progress.xp / needed),
    isMaxLevel: maxed,
  };
}
