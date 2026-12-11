// Focus-time goals measured from timer sessions ({ startTime, durationSec }).

export const GOAL_SETTINGS_VERSION = 2;
export const DEFAULT_GOALS = {
  dailyGoalsEnabled: true,
  weeklyGoalsEnabled: true,
  dailyGoal: 60,
  dailyGoalTimeUnit: 'mins',
  weeklyGoal: 5,
  weeklyGoalTimeUnit: 'hours',
};

const TIME_UNITS = ['mins', 'hours'];

export function getPeriodStart(period, now = new Date()) {
  const start = new Date(now);
  if (period === 'weekly') {
    start.setDate(now.getDate() - ((now.getDay() + 6) % 7)); // Monday
  }
  start.setHours(0, 0, 0, 0);
  return start;
}

export function getTimeGoalProgress(sessions, { period, target, unit, now = new Date() }) {
  const start = getPeriodStart(period, now);
  const seconds = (Array.isArray(sessions) ? sessions : [])
    .filter((s) => s && new Date(s.startTime) >= start)
    .reduce((sum, s) => sum + (Number.isFinite(s.durationSec) ? s.durationSec : 0), 0);
  const current = unit === 'hours' ? seconds / 3600 : seconds / 60;
  return {
    current,
    target,
    type: 'time',
    timeUnit: unit,
    percentage: target > 0 ? Math.min(100, (current / target) * 100) : 0,
  };
}

/**
 * Goal settings used to allow XP or coin targets, which no longer exist.
 * Pre-v2 settings keep their enabled flags; time-based daily targets are kept,
 * anything else falls back to the default focus-time targets.
 */
export function migrateGoalSettings(saved) {
  if (!saved || typeof saved !== 'object') return { ...DEFAULT_GOALS };
  const enabled = {
    dailyGoalsEnabled: saved.dailyGoalsEnabled ?? DEFAULT_GOALS.dailyGoalsEnabled,
    weeklyGoalsEnabled: saved.weeklyGoalsEnabled ?? DEFAULT_GOALS.weeklyGoalsEnabled,
  };
  const positive = (value, fallback) => (Number.isFinite(value) && value > 0 ? value : fallback);
  const unitOr = (value, fallback) => (TIME_UNITS.includes(value) ? value : fallback);

  if (saved.version === GOAL_SETTINGS_VERSION) {
    return {
      ...enabled,
      dailyGoal: positive(saved.dailyGoal, DEFAULT_GOALS.dailyGoal),
      dailyGoalTimeUnit: unitOr(saved.dailyGoalTimeUnit, DEFAULT_GOALS.dailyGoalTimeUnit),
      weeklyGoal: positive(saved.weeklyGoal, DEFAULT_GOALS.weeklyGoal),
      weeklyGoalTimeUnit: unitOr(saved.weeklyGoalTimeUnit, DEFAULT_GOALS.weeklyGoalTimeUnit),
    };
  }

  const dailyWasTime = saved.dailyGoalType === 'time';
  return {
    ...enabled,
    dailyGoal: dailyWasTime ? positive(saved.dailyGoal, DEFAULT_GOALS.dailyGoal) : DEFAULT_GOALS.dailyGoal,
    dailyGoalTimeUnit: dailyWasTime
      ? unitOr(saved.dailyGoalTimeUnit, DEFAULT_GOALS.dailyGoalTimeUnit)
      : DEFAULT_GOALS.dailyGoalTimeUnit,
    weeklyGoal: DEFAULT_GOALS.weeklyGoal,
    weeklyGoalTimeUnit: DEFAULT_GOALS.weeklyGoalTimeUnit,
  };
}
