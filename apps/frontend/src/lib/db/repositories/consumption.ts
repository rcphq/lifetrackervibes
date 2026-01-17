import { api } from '@/lib/api';
import { db, type ConsumptionEntryRecord, type ConsumptionGoalRecord } from '../schema';
import { generateId, now, isOnline, OfflineError } from './base';

// Input types
export interface CreateConsumptionInput {
  type: 'water' | 'coffee' | 'alcohol';
  amount: number;
  subtype?: string;
  timestamp?: Date;
  notes?: string;
}

export interface UpdateConsumptionGoalInput {
  dailyTarget?: number;
  dailyLimit?: number;
  weeklyLimit?: number;
  isActive?: boolean;
}

// Helper to get start/end of a day in milliseconds
function getDateBounds(dateStr: string): { start: number; end: number } {
  const start = new Date(`${dateStr}T00:00:00`).getTime();
  const end = new Date(`${dateStr}T23:59:59.999`).getTime();
  return { start, end };
}

// Helper to get today's date string
function getTodayISO(): string {
  return new Date().toISOString().split('T')[0];
}

// Consumption entries repository
export const consumptionRepository = {
  // Get all entries
  async getAll(): Promise<ConsumptionEntryRecord[]> {
    return db.consumptionEntries.filter((c) => !c.deletedAt).toArray();
  },

  // Get entries by type
  async getByType(type: string): Promise<ConsumptionEntryRecord[]> {
    return db.consumptionEntries
      .where('type')
      .equals(type)
      .filter((c) => !c.deletedAt)
      .toArray();
  },

  // Get entries by type and date range
  async getByTypeAndDateRange(
    type?: string,
    startDate?: string,
    endDate?: string
  ): Promise<ConsumptionEntryRecord[]> {
    const startTime = startDate
      ? new Date(`${startDate}T00:00:00`).getTime()
      : 0;
    const endTime = endDate
      ? new Date(`${endDate}T23:59:59.999`).getTime()
      : Date.now();

    const entries = await db.consumptionEntries.filter((c) => {
      if (c.deletedAt) return false;
      if (type && c.type !== type) return false;
      if (c.timestamp < startTime) return false;
      if (c.timestamp > endTime) return false;
      return true;
    }).toArray();

    return entries.sort((a, b) => a.timestamp - b.timestamp);
  },

  // Get entries for a specific date
  async getByDate(date: string): Promise<ConsumptionEntryRecord[]> {
    const { start, end } = getDateBounds(date);

    return db.consumptionEntries.filter((c) => {
      if (c.deletedAt) return false;
      return c.timestamp >= start && c.timestamp <= end;
    }).toArray();
  },

  // Get today's consumption summary
  async getTodaySummary(): Promise<{
    date: string;
    water: number;
    coffee: number;
    alcohol: number;
    entries: ConsumptionEntryRecord[];
    goals: ConsumptionGoalRecord[];
  }> {
    const today = getTodayISO();
    return this.getSummaryByDate(today);
  },

  // Get consumption summary for a specific date
  async getSummaryByDate(date: string): Promise<{
    date: string;
    water: number;
    coffee: number;
    alcohol: number;
    entries: ConsumptionEntryRecord[];
    goals: ConsumptionGoalRecord[];
  }> {
    const entries = await this.getByDate(date);
    const goals = await consumptionGoalsRepository.getAll();

    const totals = { water: 0, coffee: 0, alcohol: 0 };
    for (const entry of entries) {
      if (entry.type in totals) {
        totals[entry.type as keyof typeof totals] += entry.amount;
      }
    }

    return {
      date,
      ...totals,
      entries,
      goals,
    };
  },

  // Get a single entry by ID
  async getById(id: string): Promise<ConsumptionEntryRecord | undefined> {
    const entry = await db.consumptionEntries.get(id);
    return entry && !entry.deletedAt ? entry : undefined;
  },

  // Create a new consumption entry
  async create(input: CreateConsumptionInput): Promise<ConsumptionEntryRecord> {
    if (!isOnline()) {
      throw new OfflineError('add consumption');
    }

    const timestamp = now();
    const entryTimestamp = input.timestamp?.getTime() ?? timestamp;

    // Create on server first
    const serverResult = (await api.addConsumption(input)) as ConsumptionEntryRecord;

    const record: ConsumptionEntryRecord = {
      id: serverResult.id || generateId(),
      userId: serverResult.userId || '',
      type: input.type,
      amount: input.amount,
      subtype: input.subtype,
      timestamp: entryTimestamp,
      notes: input.notes,
      createdAt: timestamp,
      syncStatus: 'synced',
      lastModified: timestamp,
    };

    // Store in IndexedDB
    await db.consumptionEntries.add(record);

    return record;
  },

  // Delete a consumption entry
  async delete(id: string): Promise<void> {
    if (!isOnline()) {
      throw new OfflineError('delete consumption');
    }

    // Delete on server first
    await api.deleteConsumption(id);

    // Soft delete locally
    const timestamp = now();
    await db.consumptionEntries.update(id, {
      deletedAt: timestamp,
      lastModified: timestamp,
      syncStatus: 'synced',
    });
  },
};

// Consumption goals repository
export const consumptionGoalsRepository = {
  // Get all active goals
  async getAll(): Promise<ConsumptionGoalRecord[]> {
    return db.consumptionGoals.filter((g) => !g.deletedAt && g.isActive).toArray();
  },

  // Get goal by type
  async getByType(type: string): Promise<ConsumptionGoalRecord | undefined> {
    const goals = await db.consumptionGoals
      .where('type')
      .equals(type)
      .filter((g) => !g.deletedAt && g.isActive)
      .toArray();

    return goals[0];
  },

  // Update or create a goal for a type
  async upsert(
    type: string,
    input: UpdateConsumptionGoalInput
  ): Promise<ConsumptionGoalRecord> {
    if (!isOnline()) {
      throw new OfflineError('update consumption goal');
    }

    // Update on server first
    await api.updateConsumptionGoal(type, input);

    const timestamp = now();
    const existing = await this.getByType(type);

    if (existing) {
      // Update existing goal
      const updated: Partial<ConsumptionGoalRecord> = {
        ...input,
        updatedAt: timestamp,
        lastModified: timestamp,
        syncStatus: 'synced',
      };

      await db.consumptionGoals.update(existing.id, updated);

      return { ...existing, ...updated } as ConsumptionGoalRecord;
    } else {
      // Create new goal
      const record: ConsumptionGoalRecord = {
        id: generateId(),
        userId: '',
        type,
        dailyTarget: input.dailyTarget,
        dailyLimit: input.dailyLimit,
        weeklyLimit: input.weeklyLimit,
        isActive: input.isActive ?? true,
        createdAt: timestamp,
        updatedAt: timestamp,
        syncStatus: 'synced',
        lastModified: timestamp,
      };

      await db.consumptionGoals.add(record);

      return record;
    }
  },
};
