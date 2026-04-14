import { describe, it, expect } from 'vitest'

describe('Utility Functions', () => {
  describe('Date Calculations', () => {
    it('should calculate days between dates', () => {
      const date1 = new Date('2024-01-01')
      const date2 = new Date('2024-01-05')

      const diffTime = Math.abs(date2 - date1)
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

      expect(diffDays).toBe(4)
    })

    it('should format dates correctly', () => {
      const date = new Date('2024-01-15')
      const formatted = date.toLocaleDateString()

      expect(typeof formatted).toBe('string')
      expect(formatted.length).toBeGreaterThan(0)
    })
  })

  describe('String Formatting', () => {
    it('should pad numbers correctly', () => {
      const minutes = 5
      const padded = String(minutes).padStart(2, "0")

      expect(padded).toBe('05')
    })

    it('should format time strings', () => {
      const minutes = 25
      const seconds = 30
      const timeString = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`

      expect(timeString).toBe('25:30')
    })
  })

  describe('Array Operations', () => {
    it('should filter arrays correctly', () => {
      const tasks = [
        { id: 1, completed: true },
        { id: 2, completed: false },
        { id: 3, completed: true }
      ]

      const completedTasks = tasks.filter(task => task.completed)

      expect(completedTasks.length).toBe(2)
      expect(completedTasks[0].id).toBe(1)
      expect(completedTasks[1].id).toBe(3)
    })

    it('should map arrays correctly', () => {
      const numbers = [1, 2, 3, 4]
      const doubled = numbers.map(n => n * 2)

      expect(doubled).toEqual([2, 4, 6, 8])
    })

    it('should find items in arrays', () => {
      const items = [
        { id: 1, name: 'Item 1' },
        { id: 2, name: 'Item 2' }
      ]

      const found = items.find(item => item.id === 2)

      expect(found).toBeDefined()
      expect(found.name).toBe('Item 2')
    })
  })
})
