import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, within, cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import GamePage from '../../features/game/GamePage'
import { useGameState } from '../../features/game/useGameState'
import { game as gameStorage } from '../../utils/storage'

function Harness({ sessions = [], onTrack = () => {} }) {
  const game = useGameState()
  return <GamePage game={game} sessions={sessions} timer={{ questId: '', isRunning: false, onTrack }} />
}

const card = (title) => screen.getByRole('heading', { name: title }).closest('article')

async function createCharacter(user) {
  await user.type(await screen.findByPlaceholderText('Adventurer name'), 'Aria')
  await user.click(screen.getByRole('button', { name: 'Begin adventure' }))
  expect(await screen.findByTestId('character-level')).toHaveTextContent('1')
}

async function createQuest(user, { title, type, objectives, focusMinutes }) {
  await user.click(screen.getByRole('button', { name: 'New quest' }))
  const form = screen.getByRole('form', { name: 'New quest' })
  await user.type(within(form).getByPlaceholderText('What will you accomplish?'), title)
  if (type) await user.selectOptions(within(form).getAllByRole('combobox')[0], type)
  if (objectives) await user.type(within(form).getByPlaceholderText(/Concrete, verifiable steps/), objectives)
  if (focusMinutes) await user.type(within(form).getByPlaceholderText(/verified by focus-timer sessions/), String(focusMinutes))
  await user.click(within(form).getByRole('button', { name: 'Create quest' }))
}

describe('Quests page gameplay loop', () => {
  beforeEach(async () => {
    window.localStorage.clear()
    await gameStorage.clear()
  })

  it('creates a character and quest, completes and claims it, levels up, and keeps state after remount', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await createCharacter(user)
    await createQuest(user, { title: 'Ship a feature', type: 'main', objectives: 'Write code{enter}Open PR' })

    await user.click(within(card('Ship a feature')).getByRole('button', { name: 'Accept quest' }))
    const complete = within(card('Ship a feature')).getByRole('button', { name: 'Complete quest' })
    expect(complete).toBeDisabled()
    for (const box of within(card('Ship a feature')).getAllByRole('checkbox')) await user.click(box)
    await user.click(within(card('Ship a feature')).getByRole('button', { name: 'Complete quest' }))

    await user.click(within(card('Ship a feature')).getByRole('button', { name: 'Claim rewards' }))
    expect(screen.getByText(/Level up! You reached level 2/)).toBeInTheDocument()
    expect(screen.getByTestId('character-level')).toHaveTextContent('2')
    expect(screen.getByTestId('character-xp')).toHaveTextContent('20 / 125')
    expect(screen.getByTestId('character-gold')).toHaveTextContent('40')
    expect(within(card('Ship a feature')).queryByRole('button', { name: 'Claim rewards' })).toBeNull()

    cleanup()
    render(<Harness />)
    expect(await screen.findByTestId('character-level')).toHaveTextContent('2')
    expect(screen.getByTestId('character-gold')).toHaveTextContent('40')
    expect(card('Ship a feature')).toHaveTextContent('Claimed')
  })

  it('verifies a timed objective with linked timer sessions only', async () => {
    const user = userEvent.setup()
    const tracked = []
    const onTrack = (id) => tracked.push(id)
    const { rerender } = render(<Harness onTrack={onTrack} />)
    await createCharacter(user)
    await createQuest(user, { title: 'Study', focusMinutes: 60 })

    await user.click(within(card('Study')).getByRole('button', { name: 'Accept quest' }))
    expect(card('Study')).toHaveTextContent('0 / 60 min')
    expect(within(card('Study')).getByRole('button', { name: 'Complete quest' })).toBeDisabled()

    await user.click(within(card('Study')).getByRole('button', { name: 'Track with timer' }))
    expect(tracked).toHaveLength(1)
    const questId = tracked[0]

    const later = new Date(Date.now() + 60_000).toISOString()
    const sessions = [
      { id: 1, questId, startTime: later, endTime: later, durationSec: 35 * 60 },
      { id: 2, questId: null, startTime: later, endTime: later, durationSec: 120 * 60 },
    ]
    rerender(<Harness sessions={sessions} onTrack={onTrack} />)
    expect(card('Study')).toHaveTextContent('35 / 60 min')
    expect(within(card('Study')).getByRole('button', { name: 'Complete quest' })).toBeDisabled()

    const more = [...sessions, { id: 3, questId, startTime: later, endTime: later, durationSec: 25 * 60 }]
    rerender(<Harness sessions={more} onTrack={onTrack} />)
    expect(card('Study')).toHaveTextContent('60 / 60 min')
    await user.click(within(card('Study')).getByRole('button', { name: 'Complete quest' }))
    expect(card('Study')).toHaveTextContent('Verified focus: 60 min across 2 timer sessions')
    expect(within(card('Study')).getByRole('button', { name: 'Claim rewards' })).toBeEnabled()
  })
})
