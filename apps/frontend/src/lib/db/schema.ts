import Dexie, { type EntityTable } from 'dexie';

// Sync status for offline-first tracking
export type SyncStatus = 'synced' | 'pending' | 'conflict';

// Base interface for all syncable entities
interface SyncMeta {
  syncStatus: SyncStatus;
  lastModified: number;
  deletedAt?: number; // Soft delete tombstone
}

// Habit entity for IndexedDB
export interface HabitRecord extends SyncMeta {
  id: string;
  userId: string;
  name: string;
  description?: string;
  icon?: string;
  color?: string;
  category: string;
  frequency: string;
  targetDays?: number[];
  reminderTime?: string;
  isArchived: boolean;
  sortOrder: number;
  createdAt: number;
  updatedAt: number;
}

// Habit entry entity for IndexedDB
export interface HabitEntryRecord extends SyncMeta {
  id: string;
  habitId: string;
  date: string;
  completed: boolean;
  notes?: string;
  createdAt: number;
}

// Health metric entity for IndexedDB
export interface HealthMetricRecord extends SyncMeta {
  id: string;
  userId: string;
  type: string;
  value: number;
  secondaryValue?: number;
  unit?: string;
  date: string;
  time?: string;
  notes?: string;
  createdAt: number;
}

// Journal entry entity for IndexedDB
export interface JournalEntryRecord extends SyncMeta {
  id: string;
  userId: string;
  date: string;
  content?: string;
  mood?: number;
  moodNote?: string;
  tags?: string[];
  isPrivate: boolean;
  weatherNote?: string;
  location?: string;
  createdAt: number;
  updatedAt: number;
}

// Consumption entry entity for IndexedDB
export interface ConsumptionEntryRecord extends SyncMeta {
  id: string;
  userId: string;
  type: string;
  amount: number;
  subtype?: string;
  timestamp: number; // Store as epoch milliseconds
  notes?: string;
  createdAt: number;
}

// Consumption goal entity for IndexedDB
export interface ConsumptionGoalRecord extends SyncMeta {
  id: string;
  userId: string;
  type: string;
  dailyTarget?: number;
  dailyLimit?: number;
  weeklyLimit?: number;
  isActive: boolean;
  createdAt: number;
  updatedAt: number;
}

// Sync queue item for pending changes
export interface SyncQueueItem {
  id: string;
  entity: 'habits' | 'habitEntries' | 'healthMetrics' | 'journalEntries' | 'consumptionEntries' | 'consumptionGoals';
  entityId: string;
  operation: 'create' | 'update' | 'delete';
  data?: Record<string, unknown>;
  timestamp: number;
  retryCount: number;
}

// App metadata for tracking sync state
export interface AppMeta {
  key: string;
  value: string | number | boolean;
}

// Dexie database class
class LifeTrackerDB extends Dexie {
  habits!: EntityTable<HabitRecord, 'id'>;
  habitEntries!: EntityTable<HabitEntryRecord, 'id'>;
  healthMetrics!: EntityTable<HealthMetricRecord, 'id'>;
  journalEntries!: EntityTable<JournalEntryRecord, 'id'>;
  consumptionEntries!: EntityTable<ConsumptionEntryRecord, 'id'>;
  consumptionGoals!: EntityTable<ConsumptionGoalRecord, 'id'>;
  syncQueue!: EntityTable<SyncQueueItem, 'id'>;
  appMeta!: EntityTable<AppMeta, 'key'>;

  constructor() {
    super('LifeTrackerDB');

    this.version(1).stores({
      // Habits: indexed by category, archived status, sort order, and sync status
      habits: 'id, category, isArchived, sortOrder, syncStatus, deletedAt',

      // Habit entries: indexed by habitId, date, compound index, and sync status
      habitEntries: 'id, habitId, date, [habitId+date], syncStatus, deletedAt',

      // Health metrics: indexed by type, date, compound index, and sync status
      healthMetrics: 'id, type, date, [type+date], syncStatus, deletedAt',

      // Journal entries: indexed by date and sync status
      journalEntries: 'id, date, syncStatus, deletedAt',

      // Consumption entries: indexed by type, timestamp, and sync status
      consumptionEntries: 'id, type, timestamp, syncStatus, deletedAt',

      // Consumption goals: indexed by type and sync status
      consumptionGoals: 'id, type, syncStatus, deletedAt',

      // Sync queue: indexed by entity, entityId, and timestamp for processing order
      syncQueue: 'id, entity, entityId, timestamp, retryCount',

      // App metadata: key-value store for app state
      appMeta: 'key',
    });
  }
}

// Singleton database instance
export const db = new LifeTrackerDB();
