import { useLiveQuery } from 'dexie-react-hooks';
import { db, type HabitRecord, type HabitEntryRecord } from '@/lib/db';
import {
  habitsRepository,
  habitEntriesRepository,
  type CreateHabitInput,
  type UpdateHabitInput,
  type CreateHabitEntryInput,
} from '@/lib/db/repositories';

/**
 * Hook for accessing and managing habits
 */
export function useHabits() {
  // Live query that automatically re-renders when data changes
  const habits = useLiveQuery(
    () => db.habits.filter((h) => !h.isArchived && !h.deletedAt).sortBy('sortOrder'),
    []
  );

  return {
    habits: habits ?? [],
    isLoading: habits === undefined,

    // Mutation functions
    createHabit: (input: CreateHabitInput) => habitsRepository.create(input),
    updateHabit: (id: string, input: UpdateHabitInput) =>
      habitsRepository.update(id, input),
    archiveHabit: (id: string) => habitsRepository.archive(id),
    deleteHabit: (id: string) => habitsRepository.delete(id),
  };
}

/**
 * Hook for accessing and managing habit entries for a specific date
 */
export function useHabitEntries(date: string) {
  // Get all entries for the specified date
  const entries = useLiveQuery(
    () =>
      db.habitEntries
        .where('date')
        .equals(date)
        .filter((e) => !e.deletedAt)
        .toArray(),
    [date]
  );

  // Create a map of habitId -> completed status
  const entriesMap = new Map<string, boolean>();
  if (entries) {
    for (const entry of entries) {
      entriesMap.set(entry.habitId, entry.completed);
    }
  }

  return {
    entries: entries ?? [],
    entriesMap,
    isLoading: entries === undefined,

    // Toggle a habit's completion status for the date
    toggleHabit: async (habitId: string) => {
      const currentStatus = entriesMap.get(habitId) || false;
      await habitEntriesRepository.upsert({
        habitId,
        date,
        completed: !currentStatus,
      });
    },

    // Directly set a habit's completion status
    setHabitCompleted: (habitId: string, completed: boolean, notes?: string) =>
      habitEntriesRepository.upsert({ habitId, date, completed, notes }),
  };
}

/**
 * Hook for getting habit entries in a date range (for trend charts)
 */
export function useHabitEntriesRange(habitId: string, startDate?: string, endDate?: string) {
  const entries = useLiveQuery(
    () => {
      return db.habitEntries
        .where('habitId')
        .equals(habitId)
        .filter((e) => {
          if (e.deletedAt) return false;
          if (startDate && e.date < startDate) return false;
          if (endDate && e.date > endDate) return false;
          return true;
        })
        .toArray();
    },
    [habitId, startDate, endDate]
  );

  return {
    entries: entries ?? [],
    isLoading: entries === undefined,
  };
}

/**
 * Hook for calculating completion trend data across all habits
 */
export function useHabitsCompletionTrend(startDate: string, endDate: string) {
  // Get all non-archived habits
  const habits = useLiveQuery(
    () => db.habits.filter((h) => !h.isArchived && !h.deletedAt).toArray(),
    []
  );

  // Get all entries in the date range
  const entries = useLiveQuery(
    () =>
      db.habitEntries.filter((e) => {
        if (e.deletedAt) return false;
        return e.date >= startDate && e.date <= endDate;
      }).toArray(),
    [startDate, endDate]
  );

  // Calculate completion rate for each day
  const trendData = useLiveQuery(
    async () => {
      if (!habits || !entries) return [];

      const habitCount = habits.length;
      if (habitCount === 0) return [];

      // Group entries by date
      const completionsByDate = new Map<string, number>();
      for (const entry of entries) {
        if (entry.completed) {
          completionsByDate.set(
            entry.date,
            (completionsByDate.get(entry.date) || 0) + 1
          );
        }
      }

      // Build array of all dates in range
      const dataPoints: Array<{ date: string; value: number }> = [];
      const current = new Date(startDate);
      const end = new Date(endDate);

      while (current <= end) {
        const dateStr = current.toISOString().split('T')[0];
        const completed = completionsByDate.get(dateStr) || 0;
        const percentage = Math.round((completed / habitCount) * 100);
        dataPoints.push({ date: dateStr, value: percentage });
        current.setDate(current.getDate() + 1);
      }

      return dataPoints;
    },
    [habits, entries, startDate, endDate]
  );

  return {
    trendData: trendData ?? [],
    isLoading: habits === undefined || entries === undefined || trendData === undefined,
    habitCount: habits?.length ?? 0,
  };
}
