import { db, type SyncStatus } from '../schema';

// Base sync metadata that all entities must have
export interface BaseSyncEntity {
  id: string;
  syncStatus: SyncStatus;
  lastModified: number;
  deletedAt?: number;
}

// Helper to generate unique IDs using crypto.randomUUID()
export function generateId(): string {
  return crypto.randomUUID();
}

// Helper to get current timestamp
export function now(): number {
  return Date.now();
}

// Helper to add item to sync queue (for future sync service)
export async function addToSyncQueue(
  entity: 'habits' | 'habitEntries' | 'healthMetrics' | 'journalEntries' | 'consumptionEntries' | 'consumptionGoals',
  entityId: string,
  operation: 'create' | 'update' | 'delete',
  data?: Record<string, unknown>
): Promise<void> {
  await db.syncQueue.add({
    id: generateId(),
    entity,
    entityId,
    operation,
    data,
    timestamp: now(),
    retryCount: 0,
  });
}

// Helper to check if online
export function isOnline(): boolean {
  return navigator.onLine;
}

// Error thrown when offline and write is attempted
export class OfflineError extends Error {
  constructor(operation: string) {
    super(`Cannot ${operation} while offline. Please check your internet connection.`);
    this.name = 'OfflineError';
  }
}
