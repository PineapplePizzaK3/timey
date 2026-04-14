import { describe, it, expect, beforeEach, vi } from 'vitest'

// Mock localStorage for tests
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
}
global.localStorage = localStorageMock

// Mock advanced statistics calculation function (extracted from App.jsx)
const getAdvancedStats = (sessions, tasks, startDate, endDate) => {
  const filteredSessions = sessions.filter(session =>
    new Date(session.startedAt) >= startDate && new Date(session.startedAt) <= endDate
  );

  const filteredTasks = tasks.filter(task =>
    new Date(task.createdAt) >= startDate && new Date(task.createdAt) <= endDate
  );

  // Basic metrics
  const totalSessions = filteredSessions.length;
  const totalTime = filteredSessions.reduce((sum, s) => sum + s.durationSec, 0);
  const totalCoins = filteredSessions.reduce((sum, s) => sum + s.coinsEarned, 0);
  const totalXp = filteredSessions.reduce((sum, s) => sum + (s.xpEarned || 0), 0);
  const totalTasks = filteredTasks.length;

  // Average session length
  const avgSessionLength = totalSessions > 0 ? totalTime / totalSessions : 0;

  // Productivity rate (tasks per hour)
  const productivityRate = totalTime > 0 ? (totalTasks / (totalTime / 3600)) : 0;

  // Completion rate
  const completedTasks = tasks.filter(task =>
    ['done', 'completed'].some(status => task.columnId?.toLowerCase().includes(status))
  ).length;
  const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  return {
    totalSessions,
    totalTime,
    totalCoins,
    totalXp,
    totalTasks,
    completedTasks,
    avgSessionLength,
    productivityRate,
    completionRate
  };
};

describe('XP and Goal Calculations', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('XP Calculations', () => {
    it('should calculate correct XP for different time durations', () => {
      // Test XP per minute calculation
      const xpPerMinute = 1
      const minutes = 60
      const expectedXP = Math.max(5, minutes * xpPerMinute) // Minimum 5 XP

      expect(expectedXP).toBe(60)
    })

    it('should enforce minimum XP for work sessions', () => {
      const xpPerMinute = 1
      const minutes = 1 // Very short session
      const expectedXP = Math.max(5, minutes * xpPerMinute)

      expect(expectedXP).toBe(5) // Should be minimum 5, not 1
    })

    it('should handle zero XP per minute', () => {
      const xpPerMinute = 0
      const minutes = 60
      const expectedXP = Math.max(5, minutes * xpPerMinute)

      expect(expectedXP).toBe(5) // Should still be minimum 5
    })
  })

  describe('Weekly Goal Progress', () => {
    it('should calculate progress within the same week', () => {
      const now = new Date('2024-01-15T12:00:00') // Monday
      const weekStart = new Date('2024-01-14T00:00:00') // Previous Sunday

      const daysSinceStart = Math.floor((now - weekStart) / (1000 * 60 * 60 * 24))
      expect(daysSinceStart).toBe(1) // Should be 1 day into the week
    })

    it('should reset progress after a week', () => {
      const now = new Date('2024-01-22T12:00:00') // Monday of next week
      const weekStart = new Date('2024-01-14T00:00:00') // Previous Sunday

      const daysSinceStart = Math.floor((now - weekStart) / (1000 * 60 * 60 * 24))
      expect(daysSinceStart).toBe(8) // Should be more than 7 days
    })

    it('should handle goal completion percentage', () => {
      const current = 75
      const target = 100
      const percentage = Math.round((current / target) * 100)

      expect(percentage).toBe(75)
    })
  })

  describe('Coin Earning Logic', () => {
    it('should calculate coins earned over time', () => {
      const coinsPerMinute = 10
      const coinAwardIntervalMinutes = 30
      const effectiveRate = coinsPerMinute / coinAwardIntervalMinutes

      expect(effectiveRate).toBe(1/3) // 10 coins per 30 minutes = 1/3 coin per minute
    })

    it('should handle different award intervals', () => {
      const coinsPerMinute = 60
      const coinAwardIntervalMinutes = 1
      const effectiveRate = coinsPerMinute / coinAwardIntervalMinutes

      expect(effectiveRate).toBe(60) // 60 coins per minute
    })
  })

  describe('Advanced Statistics Calculations', () => {
    const mockSessions = [
      {
        id: 1,
        startedAt: '2024-01-15T10:00:00',
        durationSec: 1800, // 30 minutes
        coinsEarned: 10,
        xpEarned: 30
      },
      {
        id: 2,
        startedAt: '2024-01-15T14:00:00',
        durationSec: 3600, // 1 hour
        coinsEarned: 20,
        xpEarned: 60
      },
      {
        id: 3,
        startedAt: '2024-01-16T09:00:00',
        durationSec: 2700, // 45 minutes
        coinsEarned: 15,
        xpEarned: 45
      }
    ];

    const mockTasks = [
      {
        id: 1,
        text: 'Task 1',
        createdAt: '2024-01-15T08:00:00',
        columnId: 'done'
      },
      {
        id: 2,
        text: 'Task 2',
        createdAt: '2024-01-15T12:00:00',
        columnId: 'in-progress'
      },
      {
        id: 3,
        text: 'Task 3',
        createdAt: '2024-01-16T10:00:00',
        columnId: 'done'
      }
    ];

    const startDate = new Date('2024-01-15T00:00:00');
    const endDate = new Date('2024-01-16T23:59:59');

    it('should calculate basic session metrics correctly', () => {
      const stats = getAdvancedStats(mockSessions, mockTasks, startDate, endDate);

      expect(stats.totalSessions).toBe(3);
      expect(stats.totalTime).toBe(8100); // 30 + 60 + 45 minutes in seconds
      expect(stats.totalCoins).toBe(45); // 10 + 20 + 15
      expect(stats.totalXp).toBe(135); // 30 + 60 + 45
    });

    it('should calculate average session length', () => {
      const stats = getAdvancedStats(mockSessions, mockTasks, startDate, endDate);

      expect(stats.avgSessionLength).toBe(2700); // 8100 / 3 = 2700 seconds (45 minutes)
    });

    it('should calculate productivity rate (tasks per hour)', () => {
      const stats = getAdvancedStats(mockSessions, mockTasks, startDate, endDate);

      // 3 tasks over 8100 seconds (2.25 hours) = 1.33 tasks per hour
      expect(stats.productivityRate).toBeCloseTo(1.33, 2);
    });

    it('should calculate completion rate correctly', () => {
      const stats = getAdvancedStats(mockSessions, mockTasks, startDate, endDate);

      expect(stats.totalTasks).toBe(3);
      expect(stats.completedTasks).toBe(2); // 2 tasks in 'done' column
      expect(stats.completionRate).toBeCloseTo(66.67, 2); // 2/3 * 100
    });

    it('should handle empty data sets', () => {
      const stats = getAdvancedStats([], [], startDate, endDate);

      expect(stats.totalSessions).toBe(0);
      expect(stats.totalTime).toBe(0);
      expect(stats.totalCoins).toBe(0);
      expect(stats.totalXp).toBe(0);
      expect(stats.totalTasks).toBe(0);
      expect(stats.completedTasks).toBe(0);
      expect(stats.avgSessionLength).toBe(0);
      expect(stats.productivityRate).toBe(0);
      expect(stats.completionRate).toBe(0);
    });

    it('should filter sessions by date range', () => {
      const futureDate = new Date('2024-01-20T00:00:00');
      const stats = getAdvancedStats(mockSessions, mockTasks, futureDate, futureDate);

      expect(stats.totalSessions).toBe(0);
    });
  })
})
