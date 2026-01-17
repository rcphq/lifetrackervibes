import { useLiveQuery } from 'dexie-react-hooks';
import { db, type HealthMetricRecord } from '@/lib/db';
import {
  healthRepository,
  type CreateHealthMetricInput,
} from '@/lib/db/repositories';

/**
 * Hook for accessing and managing health metrics
 */
export function useHealth() {
  // Get latest metric for each type
  const latestMetrics = useLiveQuery(async () => {
    const all = await db.healthMetrics
      .filter((h) => !h.deletedAt)
      .toArray();

    // Group by type and get the latest for each
    const byType: Record<string, HealthMetricRecord> = {};

    for (const metric of all) {
      const existing = byType[metric.type];
      if (!existing || metric.date > existing.date) {
        byType[metric.type] = metric;
      }
    }

    return byType;
  }, []);

  return {
    latestMetrics: latestMetrics ?? {},
    isLoading: latestMetrics === undefined,

    // Create a new health metric
    createMetric: (input: CreateHealthMetricInput) =>
      healthRepository.create(input),
  };
}

/**
 * Hook for getting health metrics by type and date range (for trend charts)
 */
export function useHealthMetrics(type?: string, startDate?: string, endDate?: string) {
  const metrics = useLiveQuery(
    () => {
      return db.healthMetrics.filter((h) => {
        if (h.deletedAt) return false;
        if (type && h.type !== type) return false;
        if (startDate && h.date < startDate) return false;
        if (endDate && h.date > endDate) return false;
        return true;
      }).toArray();
    },
    [type, startDate, endDate]
  );

  // Sort by date
  const sortedMetrics = metrics
    ? [...metrics].sort((a, b) => a.date.localeCompare(b.date))
    : [];

  // Convert to trend data format
  const trendData = sortedMetrics.map((m) => ({
    date: m.date,
    value: m.value,
  }));

  return {
    metrics: sortedMetrics,
    trendData,
    isLoading: metrics === undefined,
  };
}

/**
 * Hook for getting metrics for a specific date
 */
export function useHealthMetricsByDate(date: string) {
  const metrics = useLiveQuery(
    () =>
      db.healthMetrics
        .where('date')
        .equals(date)
        .filter((h) => !h.deletedAt)
        .toArray(),
    [date]
  );

  // Create a map of type -> metric
  const metricsMap: Record<string, HealthMetricRecord> = {};
  if (metrics) {
    for (const metric of metrics) {
      metricsMap[metric.type] = metric;
    }
  }

  return {
    metrics: metrics ?? [],
    metricsMap,
    isLoading: metrics === undefined,
  };
}
