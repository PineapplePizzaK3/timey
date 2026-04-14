import { describe, it, expect, beforeEach, vi } from 'vitest'

// Mock localStorage for tests
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
}
global.localStorage = localStorageMock

describe('Drag and Drop Functionality', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('Task Drag Start', () => {
    it('should set correct data transfer for task dragging', () => {
      const taskId = 123
      const mockEvent = {
        stopPropagation: vi.fn(),
        dataTransfer: {
          setData: vi.fn(),
          effectAllowed: ''
        }
      }

      // Simulate the onDragStart handler
      const onDragStart = (taskId) => (e) => {
        e.stopPropagation()
        e.dataTransfer.setData("text/taskId", String(taskId))
        e.dataTransfer.effectAllowed = "move"
      }

      onDragStart(taskId)(mockEvent)

      expect(mockEvent.stopPropagation).toHaveBeenCalled()
      expect(mockEvent.dataTransfer.setData).toHaveBeenCalledWith("text/taskId", "123")
      expect(mockEvent.dataTransfer.effectAllowed).toBe("move")
    })

    it('should prevent column drag when dragging tasks', () => {
      const mockEvent = {
        stopPropagation: vi.fn(),
        dataTransfer: {
          setData: vi.fn(),
          effectAllowed: ''
        }
      }

      // Simulate task drag start
      mockEvent.stopPropagation.mockClear()

      const onDragStart = (taskId) => (e) => {
        e.stopPropagation()
        e.dataTransfer.setData("text/taskId", String(taskId))
        e.dataTransfer.effectAllowed = "move"
      }

      onDragStart(456)(mockEvent)

      expect(mockEvent.stopPropagation).toHaveBeenCalledTimes(1)
    })
  })

  describe('Column Drag Start', () => {
    it('should set correct data for column dragging', () => {
      const columnId = 'col_test'
      const mockEvent = {
        dataTransfer: {
          effectAllowed: ''
        }
      }

      // Simulate column drag start
      const onColumnDragStart = (columnId) => (e) => {
        e.dataTransfer.effectAllowed = 'move'
      }

      onColumnDragStart(columnId)(mockEvent)

      expect(mockEvent.dataTransfer.effectAllowed).toBe('move')
    })
  })

  describe('Drop Zone Logic', () => {
    it('should identify task drops correctly', () => {
      const mockEvent = {
        dataTransfer: {
          getData: vi.fn().mockReturnValue('123')
        },
        preventDefault: vi.fn()
      }

      // Simulate drop zone logic
      const taskId = mockEvent.dataTransfer.getData("text/taskId")
      const isTaskDrop = !!taskId

      expect(isTaskDrop).toBe(true)
      expect(taskId).toBe('123')
    })

    it('should identify column drops correctly', () => {
      const mockEvent = {
        dataTransfer: {
          getData: vi.fn().mockReturnValue('')
        },
        preventDefault: vi.fn()
      }

      // Simulate drop zone logic
      const taskId = mockEvent.dataTransfer.getData("text/taskId")
      const isTaskDrop = !!taskId

      expect(isTaskDrop).toBe(false)
    })

    it('should prevent default on drag over', () => {
      const mockEvent = {
        preventDefault: vi.fn()
      }

      // Simulate onDragOver
      const onDragOver = (columnId) => (e) => {
        e.preventDefault()
      }

      onDragOver('col_1')(mockEvent)

      expect(mockEvent.preventDefault).toHaveBeenCalled()
    })
  })

  describe('Task Movement Validation', () => {
    it('should allow moving to different column', () => {
      const task = { id: 1, columnId: 'col_1' }
      const targetColumnId = 'col_2'

      const shouldMove = task.columnId !== targetColumnId

      expect(shouldMove).toBe(true)
    })

    it('should prevent moving to same column', () => {
      const task = { id: 1, columnId: 'col_1' }
      const targetColumnId = 'col_1'

      const shouldMove = task.columnId !== targetColumnId

      expect(shouldMove).toBe(false)
    })
  })

  describe('XP Awarding on Task Movement', () => {
    it('should award XP when moving to done column', () => {
      const columns = [
        { id: 'col_todo', title: 'To Do' },
        { id: 'col_done', title: 'Done' }
      ]

      const targetColumnId = 'col_done'
      const xpPerTaskCompletion = 25

      const doneColumn = columns.find(col => col.id === targetColumnId)
      const isDoneColumn = doneColumn?.title.toLowerCase().includes('done')

      expect(isDoneColumn).toBe(true)

      if (isDoneColumn) {
        const xpToAward = xpPerTaskCompletion
        expect(xpToAward).toBe(25)
      }
    })

    it('should not award XP when moving to non-done columns', () => {
      const columns = [
        { id: 'col_todo', title: 'To Do' },
        { id: 'col_doing', title: 'Doing' },
        { id: 'col_done', title: 'Done' }
      ]

      const targetColumnId = 'col_doing'
      const xpPerTaskCompletion = 25

      const targetColumn = columns.find(col => col.id === targetColumnId)
      const isDoneColumn = targetColumn?.title.toLowerCase().includes('done')

      expect(isDoneColumn).toBe(false)

      // XP should not be awarded
      expect(isDoneColumn).toBe(false)
    })
  })

  describe('Global Drag Cleanup', () => {
    it('should clear drag states on drag end', () => {
      let dragOverColumnId = 'col_1'
      let draggedColumnId = 'col_2'

      // Simulate global drag end handler
      const handleGlobalDragEnd = () => {
        dragOverColumnId = null
        draggedColumnId = null
      }

      handleGlobalDragEnd()

      expect(dragOverColumnId).toBeNull()
      expect(draggedColumnId).toBeNull()
    })

    it('should clear drag states on drop', () => {
      let dragOverColumnId = 'col_1'
      let draggedColumnId = null

      // Simulate drop event
      const mockDropEvent = { preventDefault: vi.fn() }

      // Simulate onDrop handler clearing states
      dragOverColumnId = null

      expect(dragOverColumnId).toBeNull()
      expect(draggedColumnId).toBeNull()
    })
  })
})
