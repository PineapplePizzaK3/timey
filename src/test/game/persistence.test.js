import { describe, it, expect } from 'vitest'
import { normalizeGameState } from '../../game/persistence'
import { createInitialGameState, createCharacter, createQuest, GAME_STATE_VERSION } from '../../game/engine'

const ctx = { now: new Date('2026-12-10T10:00:00'), generateId: (() => { let n = 0; return () => `id${++n}` })() }

describe('normalizeGameState', () => {
  it('returns a fresh state for missing or invalid data', () => {
    expect(normalizeGameState(null)).toEqual(createInitialGameState())
    expect(normalizeGameState('garbage')).toEqual(createInitialGameState())
  })

  it('round-trips a valid state through JSON unchanged', () => {
    let state = createCharacter(createInitialGameState(), { name: 'Aria', classId: 'ranger' }, ctx).state
    state = createQuest(state, { title: 'Walk', type: 'daily', difficulty: 'easy', objectives: ['30 min walk'] }, ctx).state
    const restored = normalizeGameState(JSON.parse(JSON.stringify(state)))
    expect(restored).toEqual(state)
  })

  it('drops malformed quests and repairs invalid numbers', () => {
    const restored = normalizeGameState({
      version: 0,
      character: { id: 'c', name: 'X', classId: 'mage', level: -3, xp: 'lots', gold: 12.5, tokens: 2 },
      quests: [
        { id: 'bad-type', title: 'T', type: 'raid', status: 'active', objectives: [{ id: 'o', label: 'x' }] },
        { id: 'no-objectives', title: 'T', type: 'side', status: 'active', objectives: [] },
        {
          id: 'ok', title: 'T', type: 'side', status: 'available',
          objectives: [{ id: 'o', label: 'x' }], rewards: { xp: -50, gold: 3 }, prerequisites: ['ok', 'ghost'],
        },
      ],
      rewardHistory: [{ nope: true }],
    })
    expect(restored.version).toBe(GAME_STATE_VERSION)
    expect(restored.character).toMatchObject({ level: 1, xp: 0, gold: 0, tokens: 2 })
    expect(restored.quests.map((q) => q.id)).toEqual(['ok'])
    expect(restored.quests[0].rewards).toEqual({ xp: 0, gold: 3, tokens: 0 })
    expect(restored.quests[0].prerequisites).toEqual([])
    expect(restored.rewardHistory).toEqual([])
  })
})
