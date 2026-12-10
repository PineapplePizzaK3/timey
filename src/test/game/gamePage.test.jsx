import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, within, cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import GamePage from '../../features/game/GamePage'

describe('Quests page gameplay loop', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('creates a character and quest, completes and claims it, levels up, and keeps state after remount', async () => {
    const user = userEvent.setup()
    render(<GamePage />)

    await user.type(await screen.findByPlaceholderText('Adventurer name'), 'Aria')
    await user.click(screen.getByRole('button', { name: 'Begin adventure' }))
    expect(await screen.findByTestId('character-level')).toHaveTextContent('1')

    await user.click(screen.getByRole('button', { name: 'New quest' }))
    const form = screen.getByRole('form', { name: 'New quest' })
    await user.type(within(form).getByPlaceholderText('What will you accomplish?'), 'Ship a feature')
    await user.selectOptions(within(form).getAllByRole('combobox')[0], 'main')
    await user.type(within(form).getByPlaceholderText(/Concrete, verifiable steps/), 'Write code{enter}Open PR')
    await user.click(within(form).getByRole('button', { name: 'Create quest' }))

    const card = () => screen.getByRole('heading', { name: 'Ship a feature' }).closest('article')
    await user.click(within(card()).getByRole('button', { name: 'Accept quest' }))

    const complete = within(card()).getByRole('button', { name: 'Complete quest' })
    expect(complete).toBeDisabled()
    for (const box of within(card()).getAllByRole('checkbox')) await user.click(box)
    await user.click(within(card()).getByRole('button', { name: 'Complete quest' }))

    await user.click(within(card()).getByRole('button', { name: 'Claim rewards' }))
    expect(screen.getByText(/Level up! You reached level 2/)).toBeInTheDocument()
    expect(screen.getByTestId('character-level')).toHaveTextContent('2')
    expect(screen.getByTestId('character-xp')).toHaveTextContent('20 / 125')
    expect(screen.getByTestId('character-gold')).toHaveTextContent('40')
    expect(within(card()).queryByRole('button', { name: 'Claim rewards' })).toBeNull()

    cleanup()
    render(<GamePage />)
    expect(await screen.findByTestId('character-level')).toHaveTextContent('2')
    expect(screen.getByTestId('character-gold')).toHaveTextContent('40')
    expect(screen.getByRole('heading', { name: 'Ship a feature' }).closest('article')).toHaveTextContent('Claimed')
  })
})
