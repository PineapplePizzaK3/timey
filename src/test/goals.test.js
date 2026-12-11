import { describe, it, expect } from 'vitest'
import { DEFAULT_GOALS, GOAL_SETTINGS_VERSION, getTimeGoalProgress, migrateGoalSettings } from '../utils/goals'

// Thursday 2026-12-10, 15:00 local time
const now = new Date(2026, 11, 10, 15, 0, 0)
const at = (y, m, d, h) => new Date(y, m, d, h).toISOString()

const sessions = [
  { startTime: at(2026, 11, 10, 9), durationSec: 30 * 60 }, // today
  { startTime: at(2026, 11, 10, 13), durationSec: 45 * 60 }, // today
  { startTime: at(2026, 11, 8, 10), durationSec: 60 * 60 }, // Tuesday, same week
  { startTime: at(2026, 11, 6, 10), durationSec: 120 * 60 }, // previous Sunday
]

describe('focus-time goals', () => {
  it('sums today\'s session time in minutes', () => {
    const progress = getTimeGoalProgress(sessions, { period: 'daily', target: 60, unit: 'mins', now })
    expect(progress.current).toBe(75)
    expect(progress.percentage).toBe(100)
  })

  it('sums the current week (from Monday) in hours', () => {
    const progress = getTimeGoalProgress(sessions, { period: 'weekly', target: 5, unit: 'hours', now })
    expect(progress.current).toBeCloseTo(2.25)
    expect(progress.percentage).toBeCloseTo(45)
  })
})

describe('goal settings migration', () => {
  it('replaces XP and coin goals with the default focus-time goals, keeping enabled flags', () => {
    const migrated = migrateGoalSettings({
      dailyGoalsEnabled: false, weeklyGoalsEnabled: true, dailyGoal: 5, dailyGoalType: 'xp', weeklyGoal: 10, weeklyGoalType: 'coins',
    })
    expect(migrated).toEqual({ ...DEFAULT_GOALS, dailyGoalsEnabled: false })
  })

  it('keeps an existing time-based daily goal', () => {
    const migrated = migrateGoalSettings({ dailyGoal: 2, dailyGoalType: 'time', dailyGoalTimeUnit: 'hours' })
    expect(migrated).toMatchObject({ dailyGoal: 2, dailyGoalTimeUnit: 'hours' })
  })

  it('reads current-version settings as saved', () => {
    const saved = {
      version: GOAL_SETTINGS_VERSION, dailyGoalsEnabled: true, weeklyGoalsEnabled: false,
      dailyGoal: 90, dailyGoalTimeUnit: 'mins', weeklyGoal: 600, weeklyGoalTimeUnit: 'mins',
    }
    const { version: _version, ...expected } = saved
    expect(migrateGoalSettings(saved)).toEqual(expected)
  })
})
