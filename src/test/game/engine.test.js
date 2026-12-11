import { describe, it, expect, beforeEach } from 'vitest'
import { resolveBalance } from '../../game/config'
import { suggestRewards, QUEST_STATUS } from '../../game/quests'
import {
  createInitialGameState,
  createCharacter,
  createQuest,
  activateQuest,
  toggleObjective,
  completeQuest,
  claimQuest,
  abandonQuest,
  deleteQuest,
  refreshQuests,
  purchaseReward,
} from '../../game/engine'

let counter
const ctxAt = (iso, extra = {}) => ({ now: new Date(iso), generateId: () => `id${++counter}`, ...extra })
const ctx = () => ctxAt('2026-12-10T10:00:00')

const unwrap = (result) => {
  if (!result.ok) throw new Error(result.error)
  return result
}

const questInput = (overrides = {}) => ({
  title: 'Read a chapter',
  type: 'side',
  difficulty: 'normal',
  objectives: ['Read chapter 1'],
  ...overrides,
})

function withCharacter() {
  return unwrap(createCharacter(createInitialGameState(), { name: 'Aria', classId: 'mage' }, ctx())).state
}

function addQuest(state, overrides) {
  const { state: next } = unwrap(createQuest(state, questInput(overrides), ctx()))
  return { state: next, quest: next.quests[next.quests.length - 1] }
}

function finishQuest(state, quest, evidence) {
  let s = unwrap(activateQuest(state, { questId: quest.id }, ctx())).state
  for (const objective of quest.objectives) {
    s = unwrap(toggleObjective(s, { questId: quest.id, objectiveId: objective.id })).state
  }
  return unwrap(completeQuest(s, { questId: quest.id, evidence }, ctx())).state
}

beforeEach(() => {
  counter = 0
})

describe('character profile', () => {
  it('creates a level 1 character with no currency', () => {
    const state = withCharacter()
    expect(state.character).toMatchObject({ name: 'Aria', classId: 'mage', level: 1, xp: 0, gold: 0, tokens: 0 })
  })

  it('validates name and class', () => {
    expect(createCharacter(createInitialGameState(), { name: '  ', classId: 'mage' }, ctx()).ok).toBe(false)
    expect(createCharacter(createInitialGameState(), { name: 'Aria', classId: 'bard' }, ctx()).ok).toBe(false)
  })

  it('does not allow a second character', () => {
    expect(createCharacter(withCharacter(), { name: 'Bo', classId: 'warrior' }, ctx()).ok).toBe(false)
  })
})

describe('quest creation', () => {
  it('fills suggested rewards from balance when none are given', () => {
    const { quest } = addQuest(withCharacter(), { type: 'boss', difficulty: 'hard' })
    expect(quest.rewards).toEqual(suggestRewards('boss', 'hard'))
    expect(quest.rewards).toEqual({ xp: 375, gold: 120, tokens: 1 })
    expect(quest.status).toBe(QUEST_STATUS.AVAILABLE)
  })

  it('requires a title, valid type, difficulty and at least one objective', () => {
    const state = withCharacter()
    expect(createQuest(state, questInput({ title: '' }), ctx()).ok).toBe(false)
    expect(createQuest(state, questInput({ type: 'epic' }), ctx()).ok).toBe(false)
    expect(createQuest(state, questInput({ difficulty: 'insane' }), ctx()).ok).toBe(false)
    expect(createQuest(state, questInput({ objectives: ['  '] }), ctx()).ok).toBe(false)
  })

  it('rejects rewards above the configured limits or not whole numbers', () => {
    const state = withCharacter()
    expect(createQuest(state, questInput({ rewards: { xp: 5000, gold: 0, tokens: 0 } }), ctx()).ok).toBe(false)
    expect(createQuest(state, questInput({ rewards: { xp: 10, gold: -1, tokens: 0 } }), ctx()).ok).toBe(false)
    expect(createQuest(state, questInput({ rewards: { xp: 1.5, gold: 0, tokens: 0 } }), ctx()).ok).toBe(false)
    const balance = resolveBalance({ rewardLimits: { xp: 10000 } })
    expect(createQuest(state, questInput({ rewards: { xp: 5000, gold: 0, tokens: 0 } }), { ...ctx(), balance }).ok).toBe(true)
  })

  it('rejects unknown prerequisites and invalid deadlines', () => {
    const state = withCharacter()
    expect(createQuest(state, questInput({ prerequisites: ['missing'] }), ctx()).ok).toBe(false)
    expect(createQuest(state, questInput({ deadline: '12/31/2026' }), ctx()).ok).toBe(false)
    expect(createQuest(state, questInput({ deadline: '2026-12-31' }), ctx()).ok).toBe(true)
  })
})

describe('quest lifecycle', () => {
  it('runs available → active → completed → claimed and pays rewards', () => {
    let { state, quest } = addQuest(withCharacter(), { rewards: { xp: 130, gold: 20, tokens: 1 } })
    state = finishQuest(state, quest)
    expect(state.quests[0].status).toBe(QUEST_STATUS.COMPLETED)

    const result = unwrap(claimQuest(state, { questId: quest.id }, ctx()))
    expect(result.state.quests[0].status).toBe(QUEST_STATUS.CLAIMED)
    expect(result.state.character).toMatchObject({ level: 2, xp: 30, totalXp: 130, gold: 20, tokens: 1 })
    expect(result.events).toEqual([
      { type: 'questClaimed', questId: quest.id, rewards: { xp: 130, gold: 20, tokens: 1 } },
      { type: 'levelUp', from: 1, to: 2 },
    ])
    expect(result.state.rewardHistory[0]).toMatchObject({ questId: quest.id, xp: 130, levelBefore: 1, levelAfter: 2 })
  })

  it('cannot complete a quest that is not active', () => {
    const { state, quest } = addQuest(withCharacter())
    expect(completeQuest(state, { questId: quest.id }, ctx()).error).toMatch(/active/)
  })

  it('cannot complete while objectives are unfinished', () => {
    let { state, quest } = addQuest(withCharacter(), { objectives: ['a', 'b'] })
    state = unwrap(activateQuest(state, { questId: quest.id }, ctx())).state
    state = unwrap(toggleObjective(state, { questId: quest.id, objectiveId: quest.objectives[0].id })).state
    expect(completeQuest(state, { questId: quest.id }, ctx()).error).toMatch(/objective/)
  })

  it('requires evidence when the quest asks for it', () => {
    let { state, quest } = addQuest(withCharacter(), { requiresEvidence: true })
    state = unwrap(activateQuest(state, { questId: quest.id }, ctx())).state
    state = unwrap(toggleObjective(state, { questId: quest.id, objectiveId: quest.objectives[0].id })).state
    expect(completeQuest(state, { questId: quest.id, evidence: '   ' }, ctx()).ok).toBe(false)
    const done = unwrap(completeQuest(state, { questId: quest.id, evidence: ' https://example.com/pr/1 ' }, ctx()))
    expect(done.state.quests[0].evidence).toBe('https://example.com/pr/1')
  })

  it('only lets objectives change on active quests', () => {
    const { state, quest } = addQuest(withCharacter())
    expect(toggleObjective(state, { questId: quest.id, objectiveId: quest.objectives[0].id }).ok).toBe(false)
  })

  it('rejects claims before completion and double claims', () => {
    let { state, quest } = addQuest(withCharacter())
    expect(claimQuest(state, { questId: quest.id }, ctx()).error).toMatch(/Complete/)
    state = finishQuest(state, quest)
    state = unwrap(claimQuest(state, { questId: quest.id }, ctx())).state
    const again = claimQuest(state, { questId: quest.id }, ctx())
    expect(again.ok).toBe(false)
    expect(again.error).toMatch(/already claimed/)
    expect(state.character.xp).toBe(50)
  })

  it('rejects a claim whose stored rewards exceed the limits', () => {
    let { state, quest } = addQuest(withCharacter())
    state = finishQuest(state, quest)
    state = { ...state, quests: state.quests.map((q) => ({ ...q, rewards: { xp: 999999, gold: 0, tokens: 0 } })) }
    expect(claimQuest(state, { questId: quest.id }, ctx()).ok).toBe(false)
  })

  it('requires a character to claim', () => {
    let { state, quest } = addQuest(createInitialGameState())
    state = finishQuest(state, quest)
    expect(claimQuest(state, { questId: quest.id }, ctx()).ok).toBe(false)
  })

  it('abandoning returns the quest to available and clears progress', () => {
    let { state, quest } = addQuest(withCharacter(), { objectives: ['a', 'b'] })
    state = unwrap(activateQuest(state, { questId: quest.id }, ctx())).state
    state = unwrap(toggleObjective(state, { questId: quest.id, objectiveId: quest.objectives[0].id })).state
    state = unwrap(abandonQuest(state, { questId: quest.id })).state
    expect(state.quests[0].status).toBe(QUEST_STATUS.AVAILABLE)
    expect(state.quests[0].objectives.every((o) => !o.done)).toBe(true)
  })

  it('limits the number of simultaneously active quests', () => {
    const balance = resolveBalance({ limits: { maxActiveQuests: 1 } })
    let state = withCharacter()
    state = addQuest(state).state
    state = addQuest(state, { title: 'Second' }).state
    state = unwrap(activateQuest(state, { questId: state.quests[0].id }, { ...ctx(), balance })).state
    expect(activateQuest(state, { questId: state.quests[1].id }, { ...ctx(), balance }).ok).toBe(false)
  })

  it('does not mutate the input state', () => {
    const { state, quest } = addQuest(withCharacter())
    const snapshot = JSON.stringify(state)
    activateQuest(state, { questId: quest.id }, ctx())
    expect(JSON.stringify(state)).toBe(snapshot)
  })
})

describe('quest chains', () => {
  it('locks a quest until its prerequisite is claimed, then unlocks it', () => {
    let { state, quest: first } = addQuest(withCharacter(), { title: 'Part 1' })
    const added = addQuest(state, { title: 'Part 2', prerequisites: [first.id] })
    state = added.state
    const second = added.quest
    expect(second.status).toBe(QUEST_STATUS.LOCKED)
    expect(activateQuest(state, { questId: second.id }, ctx()).error).toMatch(/locked/)

    state = finishQuest(state, first)
    const claimed = unwrap(claimQuest(state, { questId: first.id }, ctx()))
    expect(claimed.events).toContainEqual({ type: 'questUnlocked', questId: second.id })
    expect(claimed.state.quests.find((q) => q.id === second.id).status).toBe(QUEST_STATUS.AVAILABLE)
  })

  it('deleting a prerequisite unlocks dependents', () => {
    let { state, quest: first } = addQuest(withCharacter(), { title: 'Part 1' })
    state = addQuest(state, { title: 'Part 2', prerequisites: [first.id] }).state
    state = unwrap(deleteQuest(state, { questId: first.id })).state
    expect(state.quests).toHaveLength(1)
    expect(state.quests[0].prerequisites).toEqual([])
    expect(state.quests[0].status).toBe(QUEST_STATUS.AVAILABLE)
  })
})

describe('repeatable quests', () => {
  it('a claimed daily quest becomes available again the next day, with no penalty for skipped days', () => {
    let { state, quest } = addQuest(withCharacter(), { type: 'daily' })
    state = finishQuest(state, quest)
    state = unwrap(claimQuest(state, { questId: quest.id }, ctx())).state

    expect(refreshQuests(state, ctxAt('2026-12-10T23:00:00')).state.quests[0].status).toBe(QUEST_STATUS.CLAIMED)

    const later = refreshQuests(state, ctxAt('2026-12-15T08:00:00')).state
    expect(later.quests[0]).toMatchObject({ status: QUEST_STATUS.AVAILABLE, timesClaimed: 1, claimedAt: null })
    expect(later.quests[0].objectives.every((o) => !o.done)).toBe(true)
    expect(later.character).toEqual(state.character)
  })

  it('a weekly quest resets on the following Monday', () => {
    let { state, quest } = addQuest(withCharacter(), { type: 'weekly' })
    state = finishQuest(state, quest)
    // 2026-12-10 is a Thursday
    state = unwrap(claimQuest(state, { questId: quest.id }, ctx())).state
    expect(refreshQuests(state, ctxAt('2026-12-13T20:00:00')).state.quests[0].status).toBe(QUEST_STATUS.CLAIMED)
    expect(refreshQuests(state, ctxAt('2026-12-14T08:00:00')).state.quests[0].status).toBe(QUEST_STATUS.AVAILABLE)
  })

  it('one-off quests never reset', () => {
    let { state, quest } = addQuest(withCharacter(), { type: 'main' })
    state = finishQuest(state, quest)
    state = unwrap(claimQuest(state, { questId: quest.id }, ctx())).state
    const result = refreshQuests(state, ctxAt('2027-01-30T08:00:00'))
    expect(result.state).toBe(state)
  })
})

describe('timed objectives verified by timer sessions', () => {
  const session = (questId, endTime, minutes, id = `s-${endTime}`) => ({
    id,
    questId,
    startTime: endTime,
    endTime,
    durationSec: minutes * 60,
  })

  function activeTimedQuest(extra = {}) {
    let { state, quest } = addQuest(withCharacter(), { objectives: [{ targetMinutes: 60 }], ...extra })
    state = unwrap(activateQuest(state, { questId: quest.id }, ctx())).state
    return { state, quest: state.quests.find((q) => q.id === quest.id) }
  }

  it('creates a time objective with a default label', () => {
    const { quest } = addQuest(withCharacter(), { objectives: ['Read notes', { targetMinutes: 45 }] })
    expect(quest.objectives[1]).toMatchObject({ kind: 'time', targetMinutes: 45, label: 'Focus for 45 min (timer)' })
    expect(quest.objectives[0].kind).toBe('check')
  })

  it('validates the target minutes', () => {
    const state = withCharacter()
    expect(createQuest(state, questInput({ objectives: [{ targetMinutes: 0 }] }), ctx()).ok).toBe(false)
    expect(createQuest(state, questInput({ objectives: [{ targetMinutes: 12.5 }] }), ctx()).ok).toBe(false)
    expect(createQuest(state, questInput({ objectives: [{ targetMinutes: 5000 }] }), ctx()).ok).toBe(false)
  })

  it('cannot be ticked manually', () => {
    const { state, quest } = activeTimedQuest()
    const result = toggleObjective(state, { questId: quest.id, objectiveId: quest.objectives[0].id })
    expect(result.ok).toBe(false)
    expect(result.error).toMatch(/timer sessions/)
  })

  it('completes only with enough linked session time after activation', () => {
    const { state, quest } = activeTimedQuest()
    const after = '2026-12-10T11:00:00.000Z'
    const tooLittle = [session(quest.id, after, 40)]
    expect(completeQuest(state, { questId: quest.id, sessions: tooLittle }, ctx()).error).toMatch(/focus time/)

    const sessions = [session(quest.id, after, 40, 'a'), session(quest.id, '2026-12-10T12:00:00.000Z', 25, 'b')]
    const done = unwrap(completeQuest(state, { questId: quest.id, sessions }, ctx()))
    expect(done.state.quests[0].sessionEvidence).toEqual({ minutes: 65, sessionIds: ['a', 'b'] })
  })

  it('ignores sessions for other quests, unlinked sessions and sessions before activation', () => {
    const { state, quest } = activeTimedQuest()
    const sessions = [
      session('other-quest', '2026-12-10T11:00:00.000Z', 90, 'x'),
      session(null, '2026-12-10T11:00:00.000Z', 90, 'y'),
      session(quest.id, '2026-12-09T11:00:00.000Z', 90, 'z'),
    ]
    expect(completeQuest(state, { questId: quest.id, sessions }, ctx()).ok).toBe(false)
  })

  it('awards nothing for sessions alone: XP only arrives on claim', () => {
    const { state, quest } = activeTimedQuest()
    const sessions = [session(quest.id, '2026-12-10T11:00:00.000Z', 600)]
    const completed = unwrap(completeQuest(state, { questId: quest.id, sessions }, ctx())).state
    expect(completed.character.totalXp).toBe(0)
    const claimed = unwrap(claimQuest(completed, { questId: quest.id }, ctx())).state
    expect(claimed.character.totalXp).toBe(quest.rewards.xp)
  })
})

describe('spending Gold', () => {
  it('deducts Gold and records the purchase', () => {
    let state = withCharacter()
    state = { ...state, character: { ...state.character, gold: 100 } }
    const result = unwrap(purchaseReward(state, { itemId: 'item_1', name: 'Movie night', price: 60 }, ctx()))
    expect(result.state.character.gold).toBe(40)
    expect(result.state.purchaseHistory[0]).toMatchObject({ itemId: 'item_1', name: 'Movie night', price: 60 })
  })

  it('rejects purchases without enough Gold, invalid prices or no character', () => {
    const state = withCharacter()
    expect(purchaseReward(state, { itemId: 'i', name: 'X', price: 10 }, ctx()).error).toMatch(/Not enough Gold/)
    expect(purchaseReward(state, { itemId: 'i', name: 'X', price: 0 }, ctx()).ok).toBe(false)
    expect(purchaseReward(state, { itemId: 'i', name: 'X', price: 2.5 }, ctx()).ok).toBe(false)
    expect(purchaseReward(createInitialGameState(), { itemId: 'i', name: 'X', price: 1 }, ctx()).ok).toBe(false)
  })
})
