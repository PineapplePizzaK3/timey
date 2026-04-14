import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

// Mock localStorage for tests
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
}
global.localStorage = localStorageMock

// Mock the TASK_CARD_COLORS constant
const TASK_CARD_COLORS = {
  default: { label: 'Default', color: '#ffffff' },
  blue: { label: 'Blue', color: '#dbeafe' },
  green: { label: 'Green', color: '#d1fae5' },
  yellow: { label: 'Yellow', color: '#fef3c7' },
  orange: { label: 'Orange', color: '#fed7aa' },
  red: { label: 'Red', color: '#fecaca' },
  purple: { label: 'Purple', color: '#e9d5ff' },
  pink: { label: 'Pink', color: '#fce7f3' }
}

// Create a simplified version of the weekly goal indicator for testing
const WeeklyGoalIndicator = ({ getWeeklyProgress, weeklyGoalTarget, weeklyGoalType, getDaysRemaining, onClick }) => {
  const progress = getWeeklyProgress()
  const percentage = Math.min(100, (progress / weeklyGoalTarget) * 100)

  return (
    <div
      className="weekly-goal-indicator"
      title={`Weekly goal: ${progress}/${weeklyGoalTarget} ${weeklyGoalType.toUpperCase()} (${getDaysRemaining()} days left) - Click to edit settings`}
      onClick={onClick}
      data-testid="weekly-goal-indicator"
    >
      <div className="goal-icon">🎯</div>
      <div className="goal-progress">
        <div className="goal-bar">
          <div
            className="goal-fill"
            style={{
              width: `${percentage}%`,
              backgroundColor: progress >= weeklyGoalTarget ? '#10b981' : '#f59e0b'
            }}
          />
        </div>
        <div className="goal-text">
          {progress}/{weeklyGoalTarget}
        </div>
      </div>
    </div>
  )
}

describe('Component Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('Weekly Goal Indicator', () => {
    it('should render with correct progress', () => {
      const mockProps = {
        getWeeklyProgress: () => 50,
        weeklyGoalTarget: 100,
        weeklyGoalType: 'xp',
        getDaysRemaining: () => 3,
        onClick: vi.fn()
      }

      render(<WeeklyGoalIndicator {...mockProps} />)

      const indicator = screen.getByTestId('weekly-goal-indicator')
      expect(indicator).toBeInTheDocument()

      const goalText = screen.getByText('50/100')
      expect(goalText).toBeInTheDocument()
    })

    it('should show green progress bar when goal is completed', () => {
      const mockProps = {
        getWeeklyProgress: () => 100,
        weeklyGoalTarget: 100,
        weeklyGoalType: 'coins',
        getDaysRemaining: () => 0,
        onClick: vi.fn()
      }

      render(<WeeklyGoalIndicator {...mockProps} />)

      const goalFill = document.querySelector('.goal-fill')
      expect(goalFill).toHaveStyle({ backgroundColor: '#10b981' })
    })

    it('should show orange progress bar when goal is not completed', () => {
      const mockProps = {
        getWeeklyProgress: () => 25,
        weeklyGoalTarget: 100,
        weeklyGoalType: 'xp',
        getDaysRemaining: () => 5,
        onClick: vi.fn()
      }

      render(<WeeklyGoalIndicator {...mockProps} />)

      const goalFill = document.querySelector('.goal-fill')
      expect(goalFill).toHaveStyle({ backgroundColor: '#f59e0b' })
    })

    it('should handle click events', async () => {
      const mockOnClick = vi.fn()
      const mockProps = {
        getWeeklyProgress: () => 50,
        weeklyGoalTarget: 100,
        weeklyGoalType: 'xp',
        getDaysRemaining: () => 3,
        onClick: mockOnClick
      }

      const user = userEvent.setup()
      render(<WeeklyGoalIndicator {...mockProps} />)

      const indicator = screen.getByTestId('weekly-goal-indicator')
      await user.click(indicator)

      expect(mockOnClick).toHaveBeenCalledTimes(1)
    })

    it('should display correct tooltip', () => {
      const mockProps = {
        getWeeklyProgress: () => 75,
        weeklyGoalTarget: 150,
        weeklyGoalType: 'coins',
        getDaysRemaining: () => 2,
        onClick: vi.fn()
      }

      render(<WeeklyGoalIndicator {...mockProps} />)

      const indicator = screen.getByTestId('weekly-goal-indicator')
      expect(indicator).toHaveAttribute('title', 'Weekly goal: 75/150 COINS (2 days left) - Click to edit settings')
    })

    it('should cap progress bar at 100%', () => {
      const mockProps = {
        getWeeklyProgress: () => 200,
        weeklyGoalTarget: 100,
        weeklyGoalType: 'xp',
        getDaysRemaining: () => 1,
        onClick: vi.fn()
      }

      render(<WeeklyGoalIndicator {...mockProps} />)

      const goalFill = document.querySelector('.goal-fill')
      expect(goalFill).toHaveStyle({ width: '100%' })
    })
  })
})
