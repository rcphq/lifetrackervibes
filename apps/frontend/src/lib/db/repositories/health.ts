import { api } from '@/lib/api';
import { db, type HealthMetricRecord } from '../schema';
import { generateId, now, isOnline, OfflineError } from './base';

// Input types
export interface CreateHealthMetricInput {
  type: string;
  value: number;
  secondaryValue?: number;
  unit?: string;
  date: string;
  time?: string;
  notes?: string;
}

// Health metrics repository
export const healthRepository = {
  // Get all health metrics
  async getAll(): Promise<HealthMetricRecord[]> {
    return db.healthMetrics.filter((h) => !h.deletedAt).toArray();
  },

  // Get health metrics by type
  async getByType(type: string): Promise<HealthMetricRecord[]> {
    return db.healthMetrics
      .where('type')
      .equals(type)
      .filter((h) => !h.deletedAt)
      .toArray();
  },

  // Get health metrics by type and date range
  async getByTypeAndDateRange(
    type?: string,
    startDate?: string,
    endDate?: string
  ): Promise<HealthMetricRecord[]> {
    let collection = type
      ? db.healthMetrics.where('type').equals(type)
      : db.healthMetrics.toCollection();

    const entries = await collection.filter((h) => {
      if (h.deletedAt) return false;
      if (startDate && h.date < startDate) return false;
      if (endDate && h.date > endDate) return false;
      return true;
    }).toArray();

    return entries.sort((a, b) => a.date.localeCompare(b.date));
  },

  // Get latest metric for each type
  async getLatest(): Promise<Record<string, HealthMetricRecord>> {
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
  },

  // Get a single metric by ID
  async getById(id: string): Promise<HealthMetricRecord | undefined> {
    const metric = await db.healthMetrics.get(id);
    return metric && !metric.deletedAt ? metric : undefined;
  },

  // Create a new health metric
  async create(input: CreateHealthMetricInput): Promise<HealthMetricRecord> {
    if (!isOnline()) {
      throw new OfflineError('log health metric');
    }

    const timestamp = now();

    // Create on server first
    const serverResult = (await api.createHealthMetric(input)) as HealthMetricRecord;

    const record: HealthMetricRecord = {
      id: serverResult.id || generateId(),
      userId: serverResult.userId || '',
      type: input.type,
      value: input.value,
      secondaryValue: input.secondaryValue,
      unit: input.unit,
      date: input.date,
      time: input.time,
      notes: input.notes,
      createdAt: timestamp,
      syncStatus: 'synced',
      lastModified: timestamp,
    };

    // Store in IndexedDB
    await db.healthMetrics.add(record);

    return record;
  },

  // Update a health metric
  async update(
    id: string,
    input: Partial<CreateHealthMetricInput>
  ): Promise<HealthMetricRecord> {
    if (!isOnline()) {
      throw new OfflineError('update health metric');
    }

    const existing = await db.healthMetrics.get(id);
    if (!existing || existing.deletedAt) {
      throw new Error(`Health metric ${id} not found`);
    }

    // For now, health metrics don't have an update endpoint
    // We'll just update locally (this would need API support for full sync)
    const timestamp = now();
    const updated: Partial<HealthMetricRecord> = {
      ...input,
      lastModified: timestamp,
      syncStatus: 'synced',
    };

    await db.healthMetrics.update(id, updated);

    return { ...existing, ...updated } as HealthMetricRecord;
  },

  // Delete a health metric
  async delete(id: string): Promise<void> {
    if (!isOnline()) {
      throw new OfflineError('delete health metric');
    }

    // Health metrics don't have a delete endpoint yet
    // Soft delete locally
    const timestamp = now();
    await db.healthMetrics.update(id, {
      deletedAt: timestamp,
      lastModified: timestamp,
      syncStatus: 'synced',
    });
  },
};
