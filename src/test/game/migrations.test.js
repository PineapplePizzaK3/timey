import { describe, it, expect } from 'vitest'
import {
  LEGACY_CURRENCY_MIGRATION,
  migrateLegacyCurrency,
  migrateShopItems,
} from '../../game/migrations'
import { createInitialGameState, createCharacter, GAME_STATE_VERSION } from '../../game/engine'
import { normalizeGameState } from '../../game/persistence'

const now = new Date('2026-12-11T09:00:00Z')
const ctx = { now, generateId: (() => { let n = 0; return () => `id${++n}` })() }
const withCharacter = () => createCharacter(createInitialGameState(), { name: 'Aria', classId: 'paladin' }, ctx).state

describe('legacy coins → Gold migration', () => {
  it('converts coins 1:1 into the character Gold and records a versioned marker', () => {
    const { state, migrated, gold } = migrateLegacyCurrency(withCharacter(), { coins: 120 }, { now })
    expect(migrated).toBe(true)
    expect(gold).toBe(120)
    expect(state.character.gold).toBe(120)
    expect(state.migrations[LEGACY_CURRENCY_MIGRATION]).toEqual({
      appliedAt: now.toISOString(),
      coins: 120,
      gems: 0,
      gemRate: 10,
      gold: 120,
    })
  })

  it('retires gems at the coin price they were bought for', () => {
    const { state } = migrateLegacyCurrency(withCharacter(), { coins: 50, gems: 3, gemRate: 20 }, { now })
    expect(state.character.gold).toBe(110)
  })

  it('is idempotent: running again never adds Gold twice', () => {
    const once = migrateLegacyCurrency(withCharacter(), { coins: 120 }, { now }).state
    const twice = migrateLegacyCurrency(once, { coins: 120 }, { now })
    expect(twice.migrated).toBe(false)
    expect(twice.state).toBe(once)
    expect(twice.state.character.gold).toBe(120)
  })

  it('stays idempotent across a save/reload round trip', () => {
    const once = migrateLegacyCurrency(withCharacter(), { coins: 75 }, { now }).state
    const reloaded = normalizeGameState(JSON.parse(JSON.stringify(once)))
    const again = migrateLegacyCurrency(reloaded, { coins: 75 }, { now })
    expect(again.migrated).toBe(false)
    expect(again.state.character.gold).toBe(75)
  })

  it('holds the Gold until a character is created, then hands it over', () => {
    const migrated = migrateLegacyCurrency(createInitialGameState(), { coins: 40 }, { now }).state
    expect(migrated.pendingGold).toBe(40)
    const created = createCharacter(migrated, { name: 'Bo', classId: 'warrior' }, ctx).state
    expect(created.character.gold).toBe(40)
    expect(created.pendingGold).toBe(0)
  })

  it('marks the migration as done even with no legacy coins, and ignores invalid values', () => {
    const { state, gold } = migrateLegacyCurrency(withCharacter(), { coins: -5, gems: 'x' }, { now })
    expect(gold).toBe(0)
    expect(state.character.gold).toBe(0)
    expect(state.migrations[LEGACY_CURRENCY_MIGRATION]).toBeDefined()
    expect(migrateLegacyCurrency(state, { coins: 500 }, { now }).migrated).toBe(false)
  })

  it('upgrades a version 1 save to the current schema without losing progress', () => {
    const v1 = {
      version: 1,
      character: { id: 'c', name: 'Aria', classId: 'mage', level: 3, xp: 10, totalXp: 235, gold: 70, tokens: 1 },
      quests: [],
      rewardHistory: [],
    }
    const upgraded = normalizeGameState(v1)
    expect(upgraded.version).toBe(GAME_STATE_VERSION)
    expect(upgraded.character).toMatchObject({ level: 3, gold: 70, tokens: 1 })
    expect(upgraded.migrations).toEqual({})
    expect(upgraded.purchaseHistory).toEqual([])
    expect(migrateLegacyCurrency(upgraded, { coins: 30 }, { now }).state.character.gold).toBe(100)
  })
})

describe('shop item migration', () => {
  const legacyItems = [
    { id: 'a', name: 'Coffee', price: 50, currency: 'coins', icon: '☕', type: 'normal' },
    { id: 'b', name: 'Game', price: 4, currency: 'gems', icon: '🎮', type: 'normal' },
    { id: 'c', name: 'Box', price: 30, currency: 'coins', type: 'lootbox', items: [{ name: 'x', weight: 1 }] },
    { id: 'd', name: 'Book', price: 80, currency: 'gold', icon: '📚', type: 'normal' },
  ]

  it('prices every item in Gold, converting gems at the legacy rate', () => {
    const { items } = migrateShopItems(legacyItems, 10)
    expect(items.map((i) => [i.id, i.currency, i.price])).toEqual([
      ['a', 'gold', 50],
      ['b', 'gold', 40],
      ['d', 'gold', 80],
    ])
    expect(items[0]).toMatchObject({ name: 'Coffee', icon: '☕' })
  })

  it('retires loot boxes instead of deleting them', () => {
    const { items, retiredLootBoxes } = migrateShopItems(legacyItems, 10)
    expect(items.some((i) => i.type === 'lootbox')).toBe(false)
    expect(retiredLootBoxes).toEqual([legacyItems[2]])
  })

  it('is idempotent', () => {
    const first = migrateShopItems(legacyItems, 10).items
    const second = migrateShopItems(first, 10)
    expect(second.items).toEqual(first)
    expect(second.retiredLootBoxes).toEqual([])
  })
})
