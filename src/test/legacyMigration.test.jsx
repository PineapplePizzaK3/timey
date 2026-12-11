import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../App'

const seed = (file, data) => window.localStorage.setItem(`timey:${file}`, JSON.stringify(data))
const read = (file) => JSON.parse(window.localStorage.getItem(`timey:${file}`) || 'null')

const legacySession = {
  id: 1,
  startTime: '2026-12-01T09:00:00.000Z',
  endTime: '2026-12-01T10:00:00.000Z',
  durationSec: 3600,
  xpEarned: 60,
  coinsEarned: 120,
  projectId: null,
  description: 'Deep work',
  taskMovements: [],
}

function seedLegacyData() {
  seed('user-data', {
    username: 'Kai',
    userProfile: { level: 4, xp: 320, coins: 120, gems: 3, avatarImage: null },
    shopSettings: { gemsPerCoinExchange: 10, shopDiscountTier1: 500 },
    goalSettings: { dailyGoalsEnabled: true, dailyGoal: 5, dailyGoalType: 'xp', weeklyGoalsEnabled: true, weeklyGoal: 10, weeklyGoalType: 'coins' },
  })
  seed('boards', {
    boards: {
      boards: [{ id: 'default', title: 'Life Admin', columns: [{ id: 'col_todo', title: 'To Do' }, { id: 'col_done', title: 'Done' }] }],
      tasks: [{ id: 't1', text: 'Pay rent', columnId: 'col_todo', createdAt: '2026-12-01T08:00:00.000Z' }],
    },
  })
  seed('sessions', { sessionsData: { sessions: [legacySession], totalXpEarned: 60, totalCoinsEarned: 120 } })
  seed('shop', {
    shopItemsData: {
      shopItems: [
        { id: 'i1', name: 'Coffee', description: '', price: 50, currency: 'coins', icon: '☕', type: 'normal' },
        { id: 'i2', name: 'New game', description: '', price: 4, currency: 'gems', icon: '🎮', type: 'normal' },
        { id: 'lb', name: 'Mystery box', price: 30, currency: 'coins', type: 'lootbox', items: [{ name: 'x', weight: 1 }] },
      ],
    },
  })
  seed('app-state', { appSettings: { currentPage: 'shop' }, streakData: { currentStreak: 4, freezes: 2 } })
}

describe('upgrading from the legacy economy', () => {
  beforeEach(() => {
    window.localStorage.clear()
    seedLegacyData()
  })

  it('converts coins and gems to Gold once, migrates the shop and keeps Kanban and sessions', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<App />)

    expect(await screen.findByText(/Your 120 coins and 3 gems were converted into 150 Gold/)).toBeInTheDocument()
    expect(screen.getByTestId('header-gold')).toHaveTextContent('150')
    expect(screen.queryByText(/Gems/)).toBeNull()
    expect(screen.queryByText(/Loot Box/i)).toBeNull()

    // Shop items are priced in Gold; the loot box is retired, not deleted
    expect(await screen.findByText('Coffee')).toBeInTheDocument()
    expect(screen.getByText('New game').closest('.shop-item-card')).toHaveTextContent('40 Gold')
    expect(screen.queryByText('Mystery box')).toBeNull()
    expect(read('shop').retiredLootBoxes.map((i) => i.id)).toEqual(['lb'])

    // Gold waits for the character, then moves onto it
    await user.click(screen.getByRole('button', { name: 'Create your character' }))
    await user.type(await screen.findByPlaceholderText('Adventurer name'), 'Kai')
    await user.click(screen.getByRole('button', { name: 'Begin adventure' }))
    expect(await screen.findByTestId('character-gold')).toHaveTextContent('150')
    expect(screen.getByTestId('header-level')).toHaveTextContent('Level: 1')

    // Kanban and sessions are untouched
    await user.click(screen.getByTitle('Kanban Board'))
    expect(await screen.findByText('Pay rent')).toBeInTheDocument()
    expect(screen.getByText('Life Admin')).toBeInTheDocument()
    expect(read('sessions').sessionsData.sessions).toEqual([legacySession])

    unmount()

    // Reloading does not convert the coins again
    render(<App />)
    await user.click(await screen.findByTitle('Quests'))
    expect(await screen.findByTestId('character-gold')).toHaveTextContent('150')
    expect(screen.queryByText(/were converted into/)).toBeNull()
    expect(read('game').state.migrations['legacyCurrencyToGold.v1']).toMatchObject({ coins: 120, gems: 3, gold: 150 })
  })

  it('has no XP, coin, gem, loot box or streak controls left in Settings and Stats', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(await screen.findByTitle('Settings'))
    const settings = document.querySelector('.settings-page')
    expect(within(settings).queryByText(/XP Settings|Coin Settings|Gem exchange|Shop discounts|multiplier/i)).toBeNull()
    expect(within(settings).getAllByRole('option').map((o) => o.textContent)).not.toContain('XP')
    expect(within(settings).getByText(/of focus today/)).toBeInTheDocument()

    await user.click(screen.getByTitle('Stats'))
    expect(screen.queryByText('Streaks')).toBeNull()
    expect(screen.queryByText(/Freeze/)).toBeNull()
    expect(screen.queryByText('Coins Collected')).toBeNull()
    expect(screen.getByText('Activity')).toBeInTheDocument()
  })
})
