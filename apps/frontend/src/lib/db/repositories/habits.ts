import { api } from '@/lib/api';
import { db, type HabitRecord, type HabitEntryRecord } from '../schema';
import { generateId, now, isOnline, OfflineError } from './base';

// Input types for creating/updating
export interface CreateHabitInput {
  name: string;
  description?: string;
  icon?: string;
  color?: string;
  category?: string;
  frequency?: string;
  targetDays?: number[];
  reminderTime?: string;
}

export interface UpdateHabitInput {
  name?: string;
  description?: string;
  icon?: string;
  color?: string;
  category?: string;
  frequency?: string;
  targetDays?: number[];
  reminderTime?: string;
  isArchived?: boolean;
  sortOrder?: number;
}

export interface CreateHabitEntryInput {
  habitId: string;
  date: string;
  completed: boolean;
  notes?: string;
}

// Habits repository
export const habitsRepository = {
  // Get all active habits (not archived, not deleted)
  async getAll(): Promise<HabitRecord[]> {
    return db.habits
      .filter((h) => !h.isArchived && !h.deletedAt)
      .sortBy('sortOrder');
  },

  // Get all habits including archived (but not deleted)
  async getAllIncludingArchived(): Promise<HabitRecord[]> {
    return db.habits.filter((h) => !h.deletedAt).sortBy('sortOrder');
  },

  // Get a single habit by ID
  async getById(id: string): Promise<HabitRecord | undefined> {
    const habit = await db.habits.get(id);
    return habit && !habit.deletedAt ? habit : undefined;
  },

  // Get habits by category
  async getByCategory(category: string): Promise<HabitRecord[]> {
    return db.habits
      .where('category')
      .equals(category)
      .filter((h) => !h.isArchived && !h.deletedAt)
      .sortBy('sortOrder');
  },

  // Create a new habit
  async create(input: CreateHabitInput): Promise<HabitRecord> {
    if (!isOnline()) {
      throw new OfflineError('create habit');
    }

    const id = generateId();
    const timestamp = now();

    const record: HabitRecord = {
      id,
      userId: '', // Will be set by server
      name: input.name,
      description: input.description,
      icon: input.icon,
      color: input.color,
      category: input.category || 'other',
      frequency: input.frequency || 'daily',
      targetDays: input.targetDays,
      reminderTime: input.reminderTime,
      isArchived: false,
      sortOrder: 0,
      createdAt: timestamp,
      updatedAt: timestamp,
      syncStatus: 'synced',
      lastModified: timestamp,
    };

    // Create on server first
    const serverResult = (await api.createHabit(input)) as HabitRecord;

    // Update local record with server data
    const finalRecord: HabitRecord = {
      ...record,
      id: serverResult.id,
      userId: serverResult.userId,
      sortOrder: serverResult.sortOrder,
    };

    // Store in IndexedDB
    await db.habits.add(finalRecord);

    return finalRecord;
  },

  // Update an existing habit
  async update(id: string, input: UpdateHabitInput): Promise<HabitRecord> {
    if (!isOnline()) {
      throw new OfflineError('update habit');
    }

    const existing = await db.habits.get(id);
    if (!existing || existing.deletedAt) {
      throw new Error(`Habit ${id} not found`);
    }

    // Update on server first
    await api.updateHabit(id, input);

    const timestamp = now();
    const updated: Partial<HabitRecord> = {
      ...input,
      updatedAt: timestamp,
      lastModified: timestamp,
      syncStatus: 'synced',
    };

    await db.habits.update(id, updated);

    return { ...existing, ...updated } as HabitRecord;
  },

  // Archive a habit (soft delete from UI, but keep data)
  async archive(id: string): Promise<void> {
    if (!isOnline()) {
      throw new OfflineError('archive habit');
    }

    await api.updateHabit(id, { isArchived: true });

    await db.habits.update(id, {
      isArchived: true,
      updatedAt: now(),
      lastModified: now(),
      syncStatus: 'synced',
    });
  },

  // Delete a habit (soft delete with tombstone)
  async delete(id: string): Promise<void> {
    if (!isOnline()) {
      throw new OfflineError('delete habit');
    }

    await api.deleteHabit(id);

    const timestamp = now();
    await db.habits.update(id, {
      deletedAt: timestamp,
      lastModified: timestamp,
      syncStatus: 'synced',
    });

    // Also soft-delete all entries for this habit
    await db.habitEntries
      .where('habitId')
      .equals(id)
      .modify({
        deletedAt: timestamp,
        lastModified: timestamp,
        syncStatus: 'synced',
      });
  },
};

// Habit entries repository
export const habitEntriesRepository = {
  // Get entries for a habit in a date range
  async getByHabitAndDateRange(
    habitId: string,
    startDate?: string,
    endDate?: string
  ): Promise<HabitEntryRecord[]> {
    let query = db.habitEntries.where('habitId').equals(habitId);

    const entries = await query.filter((e) => {
      if (e.deletedAt) return false;
      if (startDate && e.date < startDate) return false;
      if (endDate && e.date > endDate) return false;
      return true;
    }).toArray();

    return entries.sort((a, b) => a.date.localeCompare(b.date));
  },

  // Get entry for a specific habit and date
  async getByHabitAndDate(
    habitId: string,
    date: string
  ): Promise<HabitEntryRecord | undefined> {
    const entries = await db.habitEntries
      .where('[habitId+date]')
      .equals([habitId, date])
      .filter((e) => !e.deletedAt)
      .toArray();

    return entries[0];
  },

  // Get all entries for a date (across all habits)
  async getByDate(date: string): Promise<HabitEntryRecord[]> {
    return db.habitEntries
      .where('date')
      .equals(date)
      .filter((e) => !e.deletedAt)
      .toArray();
  },

  // Create or update a habit entry (upsert behavior)
  async upsert(input: CreateHabitEntryInput): Promise<HabitEntryRecord> {
    if (!isOnline()) {
      throw new OfflineError('log habit');
    }

    const timestamp = now();

    // Check if entry already exists for this habit+date
    const existing = await this.getByHabitAndDate(input.habitId, input.date);

    // Call API (it handles upsert)
    await api.createHabitEntry(input);

    if (existing) {
      // Update existing entry
      const updated: Partial<HabitEntryRecord> = {
        completed: input.completed,
        notes: input.notes,
        lastModified: timestamp,
        syncStatus: 'synced',
      };

      await db.habitEntries.update(existing.id, updated);

      return { ...existing, ...updated } as HabitEntryRecord;
    } else {
      // Create new entry
      const record: HabitEntryRecord = {
        id: generateId(),
        habitId: input.habitId,
        date: input.date,
        completed: input.completed,
        notes: input.notes,
        createdAt: timestamp,
        syncStatus: 'synced',
        lastModified: timestamp,
      };

      await db.habitEntries.add(record);

      return record;
    }
  },

  // Delete a habit entry
  async delete(id: string): Promise<void> {
    if (!isOnline()) {
      throw new OfflineError('delete habit entry');
    }

    const timestamp = now();
    await db.habitEntries.update(id, {
      deletedAt: timestamp,
      lastModified: timestamp,
      syncStatus: 'synced',
    });
  },
};
