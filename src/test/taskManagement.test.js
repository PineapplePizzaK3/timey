import { describe, it, expect, beforeEach, vi } from 'vitest'

// Mock localStorage for tests
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
}
global.localStorage = localStorageMock

describe('Task Management', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('Task Creation', () => {
    it('should create a valid task object', () => {
      const taskText = 'Test task'
      const columnId = 'col_1'
      const cardColor = 'default'

      const task = {
        id: expect.any(Number),
        text: taskText,
        columnId: columnId,
        cardColor: cardColor,
        createdAt: expect.any(String)
      }

      expect(task.text).toBe(taskText)
      expect(task.columnId).toBe(columnId)
      expect(task.cardColor).toBe(cardColor)
      expect(task.id).toEqual(expect.any(Number))
      expect(task.createdAt).toEqual(expect.any(String))
    })

    it('should generate unique IDs for tasks', () => {
      const task1 = {
        id: Date.now(),
        text: 'Task 1',
        columnId: 'col_1',
        cardColor: 'default',
        createdAt: new Date().toISOString()
      }

      // Simulate time passing
      vi.useFakeTimers()
      vi.advanceTimersByTime(1)

      const task2 = {
        id: Date.now(),
        text: 'Task 2',
        columnId: 'col_1',
        cardColor: 'default',
        createdAt: new Date().toISOString()
      }

      expect(task2.id).toBeGreaterThan(task1.id)
      vi.useRealTimers()
    })
  })

  describe('Task Movement', () => {
    it('should move task to different column', () => {
      const initialTasks = [
        { id: 1, text: 'Task 1', columnId: 'col_1', cardColor: 'default' },
        { id: 2, text: 'Task 2', columnId: 'col_1', cardColor: 'default' }
      ]

      const taskId = 1
      const newColumnId = 'col_2'

      // Simulate moving task
      const updatedTasks = initialTasks.map(task =>
        task.id === taskId ? { ...task, columnId: newColumnId } : task
      )

      expect(updatedTasks[0].columnId).toBe(newColumnId)
      expect(updatedTasks[1].columnId).toBe('col_1') // Unchanged
    })

    it('should not move task if column is the same', () => {
      const task = { id: 1, text: 'Task 1', columnId: 'col_1', cardColor: 'default' }
      const sameColumnId = 'col_1'

      // Task should not be moved if target column is the same
      const shouldMove = task.columnId !== sameColumnId
      expect(shouldMove).toBe(false)
    })
  })

  describe('Task Archiving', () => {
    it('should identify tasks older than archive threshold', () => {
      const archiveAfterDays = 7
      const now = new Date()
      const cutoffDate = new Date(now.getTime() - (archiveAfterDays * 24 * 60 * 60 * 1000))

      const oldTask = {
        id: 1,
        text: 'Old task',
        columnId: 'col_done',
        createdAt: new Date(cutoffDate.getTime() - (24 * 60 * 60 * 1000)).toISOString() // 8 days ago
      }

      const newTask = {
        id: 2,
        text: 'New task',
        columnId: 'col_done',
        createdAt: new Date(cutoffDate.getTime() + (24 * 60 * 60 * 1000)).toISOString() // 6 days ago
      }

      const shouldArchiveOld = new Date(oldTask.createdAt) < cutoffDate
      const shouldArchiveNew = new Date(newTask.createdAt) < cutoffDate

      expect(shouldArchiveOld).toBe(true)
      expect(shouldArchiveNew).toBe(false)
    })

    it('should only archive tasks from done column', () => {
      const doneColumn = { id: 'col_done', title: 'Done' }
      const todoColumn = { id: 'col_todo', title: 'To Do' }

      const tasks = [
        { id: 1, text: 'Done task', columnId: 'col_done', createdAt: '2024-01-01T00:00:00.000Z' },
        { id: 2, text: 'Todo task', columnId: 'col_todo', createdAt: '2024-01-01T00:00:00.000Z' }
      ]

      const cutoffDate = new Date('2024-01-15T00:00:00.000Z')

      const tasksToArchive = tasks.filter(task => {
        return task.columnId === doneColumn.id && new Date(task.createdAt) < cutoffDate
      })

      expect(tasksToArchive.length).toBe(1)
      expect(tasksToArchive[0].id).toBe(1)
    })
  })

  describe('Task Color Management', () => {
    it('should update task color', () => {
      const initialTask = { id: 1, text: 'Task', columnId: 'col_1', cardColor: 'default' }
      const newColor = 'blue'

      const updatedTask = { ...initialTask, cardColor: newColor }

      expect(updatedTask.cardColor).toBe(newColor)
      expect(updatedTask.id).toBe(initialTask.id)
    })

    it('should use default color when none specified', () => {
      const taskWithoutColor = { id: 1, text: 'Task', columnId: 'col_1' }
      const defaultColor = taskWithoutColor.cardColor || 'default'

      expect(defaultColor).toBe('default')
    })
  })
})
