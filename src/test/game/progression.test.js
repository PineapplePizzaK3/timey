import { describe, it, expect } from 'vitest'
import { DEFAULT_BALANCE, resolveBalance } from '../../game/config'
import { xpToNextLevel, totalXpForLevel, applyXp, getLevelProgress } from '../../game/progression'

const start = { level: 1, xp: 0, totalXp: 0 }

describe('XP curve', () => {
  it('uses 100 + 25 × (level − 1) by default', () => {
    expect(xpToNextLevel(1)).toBe(100)
    expect(xpToNextLevel(2)).toBe(125)
    expect(xpToNextLevel(10)).toBe(325)
  })

  it('computes cumulative XP per level', () => {
    expect(totalXpForLevel(1)).toBe(0)
    expect(totalXpForLevel(2)).toBe(100)
    expect(totalXpForLevel(3)).toBe(225)
    expect(totalXpForLevel(4)).toBe(375)
  })

  it('is configurable through balance overrides', () => {
    const balance = resolveBalance({ xpCurve: { base: 50, perLevel: 10 } })
    expect(xpToNextLevel(1, balance)).toBe(50)
    expect(xpToNextLevel(3, balance)).toBe(70)
    expect(balance.questTypeRewards).toEqual(DEFAULT_BALANCE.questTypeRewards)
  })

  it('rejects invalid levels', () => {
    expect(() => xpToNextLevel(0)).toThrow(RangeError)
    expect(() => xpToNextLevel(1.5)).toThrow(RangeError)
  })
})

describe('applyXp', () => {
  it('accumulates XP without leveling below the threshold', () => {
    expect(applyXp(start, 99)).toEqual({ level: 1, xp: 99, totalXp: 99, levelsGained: 0 })
  })

  it('levels up exactly at the threshold', () => {
    expect(applyXp(start, 100)).toEqual({ level: 2, xp: 0, totalXp: 100, levelsGained: 1 })
  })

  it('carries surplus XP across multiple levels', () => {
    const result = applyXp(start, 400)
    expect(result.level).toBe(4)
    expect(result.xp).toBe(25)
    expect(result.levelsGained).toBe(3)
    expect(result.totalXp).toBe(400)
  })

  it('respects a configured max level', () => {
    const balance = resolveBalance({ xpCurve: { maxLevel: 3 } })
    const result = applyXp(start, 10_000, balance)
    expect(result.level).toBe(3)
    expect(result.xp).toBe(0)
    expect(getLevelProgress(result, balance).isMaxLevel).toBe(true)
  })

  it('rejects negative or fractional XP', () => {
    expect(() => applyXp(start, -1)).toThrow(RangeError)
    expect(() => applyXp(start, 2.5)).toThrow(RangeError)
  })

  it('reports progress toward the next level', () => {
    expect(getLevelProgress({ level: 2, xp: 50, totalXp: 150 })).toEqual({
      level: 2,
      xp: 50,
      xpToNext: 125,
      ratio: 0.4,
      isMaxLevel: false,
    })
  })
})
