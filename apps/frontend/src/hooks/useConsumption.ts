import { useLiveQuery } from 'dexie-react-hooks';
import { db, type ConsumptionEntryRecord, type ConsumptionGoalRecord } from '@/lib/db';
import {
  consumptionRepository,
  consumptionGoalsRepository,
  type CreateConsumptionInput,
  type UpdateConsumptionGoalInput,
} from '@/lib/db/repositories';

// Helper to get start/end of a day in milliseconds
function getDateBounds(dateStr: string): { start: number; end: number } {
  const start = new Date(`${dateStr}T00:00:00`).getTime();
  const end = new Date(`${dateStr}T23:59:59.999`).getTime();
  return { start, end };
}

/**
 * Hook for accessing consumption data for a specific date
 */
export function useConsumption(date: string) {
  const { start, end } = getDateBounds(date);

  // Get all entries for the date
  const entries = useLiveQuery(
    () =>
      db.consumptionEntries.filter((c) => {
        if (c.deletedAt) return false;
        return c.timestamp >= start && c.timestamp <= end;
      }).toArray(),
    [start, end]
  );

  // Get all goals
  const goals = useLiveQuery(
    () => db.consumptionGoals.filter((g) => !g.deletedAt && g.isActive).toArray(),
    []
  );

  // Calculate totals by type
  const totals = { water: 0, coffee: 0, alcohol: 0 };
  if (entries) {
    for (const entry of entries) {
      if (entry.type in totals) {
        totals[entry.type as keyof typeof totals] += entry.amount;
      }
    }
  }

  // Sort entries by timestamp (newest first)
  const sortedEntries = entries
    ? [...entries].sort((a, b) => b.timestamp - a.timestamp)
    : [];

  return {
    date,
    water: totals.water,
    coffee: totals.coffee,
    alcohol: totals.alcohol,
    entries: sortedEntries,
    goals: goals ?? [],
    isLoading: entries === undefined || goals === undefined,

    // Add a new consumption entry
    addEntry: (input: CreateConsumptionInput) =>
      consumptionRepository.create(input),

    // Delete an entry
    deleteEntry: (id: string) => consumptionRepository.delete(id),

    // Update a goal
    updateGoal: (type: string, input: UpdateConsumptionGoalInput) =>
      consumptionGoalsRepository.upsert(type, input),
  };
}

/**
 * Hook for getting consumption history by type and date range (for trend charts)
 */
export function useConsumptionTrend(
  type: 'water' | 'coffee' | 'alcohol',
  startDate: string,
  endDate: string
) {
  const startTime = new Date(`${startDate}T00:00:00`).getTime();
  const endTime = new Date(`${endDate}T23:59:59.999`).getTime();

  const entries = useLiveQuery(
    () =>
      db.consumptionEntries.filter((c) => {
        if (c.deletedAt) return false;
        if (c.type !== type) return false;
        return c.timestamp >= startTime && c.timestamp <= endTime;
      }).toArray(),
    [type, startTime, endTime]
  );

  // Group entries by date and sum amounts
  const trendData = useLiveQuery(
    async () => {
      if (!entries) return [];

      // Group by date
      const dailyTotals = new Map<string, number>();
      for (const entry of entries) {
        const dateStr = new Date(entry.timestamp).toISOString().split('T')[0];
        dailyTotals.set(dateStr, (dailyTotals.get(dateStr) || 0) + entry.amount);
      }

      // Build array of all dates in range
      const dataPoints: Array<{ date: string; value: number }> = [];
      const current = new Date(startDate);
      const end = new Date(endDate);

      while (current <= end) {
        const dateStr = current.toISOString().split('T')[0];
        dataPoints.push({
          date: dateStr,
          value: dailyTotals.get(dateStr) || 0,
        });
        current.setDate(current.getDate() + 1);
      }

      return dataPoints;
    },
    [entries, startDate, endDate]
  );

  return {
    trendData: trendData ?? [],
    isLoading: entries === undefined || trendData === undefined,
  };
}

/**
 * Hook for today's consumption (shorthand)
 */
export function useTodayConsumption() {
  const today = new Date().toISOString().split('T')[0];
  return useConsumption(today);
}
