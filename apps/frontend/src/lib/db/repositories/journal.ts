import { api } from '@/lib/api';
import { db, type JournalEntryRecord } from '../schema';
import { generateId, now, isOnline, OfflineError } from './base';

// Input types
export interface CreateJournalEntryInput {
  date: string;
  content?: string;
  mood?: number;
  moodNote?: string;
  tags?: string[];
  isPrivate?: boolean;
  weatherNote?: string;
  location?: string;
}

export interface UpdateJournalEntryInput {
  content?: string;
  mood?: number;
  moodNote?: string;
  tags?: string[];
  isPrivate?: boolean;
  weatherNote?: string;
  location?: string;
}

// Journal repository
export const journalRepository = {
  // Get all journal entries
  async getAll(): Promise<JournalEntryRecord[]> {
    return db.journalEntries
      .filter((j) => !j.deletedAt)
      .toArray();
  },

  // Get journal entries by date range
  async getByDateRange(
    startDate?: string,
    endDate?: string
  ): Promise<JournalEntryRecord[]> {
    const entries = await db.journalEntries.filter((j) => {
      if (j.deletedAt) return false;
      if (startDate && j.date < startDate) return false;
      if (endDate && j.date > endDate) return false;
      return true;
    }).toArray();

    return entries.sort((a, b) => b.date.localeCompare(a.date)); // Most recent first
  },

  // Get a single entry by date
  async getByDate(date: string): Promise<JournalEntryRecord | undefined> {
    const entries = await db.journalEntries
      .where('date')
      .equals(date)
      .filter((j) => !j.deletedAt)
      .toArray();

    return entries[0];
  },

  // Get a single entry by ID
  async getById(id: string): Promise<JournalEntryRecord | undefined> {
    const entry = await db.journalEntries.get(id);
    return entry && !entry.deletedAt ? entry : undefined;
  },

  // Get moods for a date range
  async getMoods(
    startDate?: string,
    endDate?: string
  ): Promise<Array<{ date: string; mood: number }>> {
    const entries = await this.getByDateRange(startDate, endDate);

    return entries
      .filter((e) => e.mood !== undefined && e.mood !== null)
      .map((e) => ({ date: e.date, mood: e.mood! }))
      .sort((a, b) => a.date.localeCompare(b.date));
  },

  // Create a new journal entry
  async create(input: CreateJournalEntryInput): Promise<JournalEntryRecord> {
    if (!isOnline()) {
      throw new OfflineError('create journal entry');
    }

    const timestamp = now();

    // Create on server first
    const serverResult = (await api.createJournalEntry(input)) as JournalEntryRecord;

    const record: JournalEntryRecord = {
      id: serverResult.id || generateId(),
      userId: serverResult.userId || '',
      date: input.date,
      content: input.content,
      mood: input.mood,
      moodNote: input.moodNote,
      tags: input.tags,
      isPrivate: input.isPrivate ?? true,
      weatherNote: input.weatherNote,
      location: input.location,
      createdAt: timestamp,
      updatedAt: timestamp,
      syncStatus: 'synced',
      lastModified: timestamp,
    };

    // Store in IndexedDB
    await db.journalEntries.add(record);

    return record;
  },

  // Update an existing journal entry
  async update(
    id: string,
    input: UpdateJournalEntryInput
  ): Promise<JournalEntryRecord> {
    if (!isOnline()) {
      throw new OfflineError('update journal entry');
    }

    const existing = await db.journalEntries.get(id);
    if (!existing || existing.deletedAt) {
      throw new Error(`Journal entry ${id} not found`);
    }

    // Update on server first
    await api.updateJournalEntry(id, input);

    const timestamp = now();
    const updated: Partial<JournalEntryRecord> = {
      ...input,
      updatedAt: timestamp,
      lastModified: timestamp,
      syncStatus: 'synced',
    };

    await db.journalEntries.update(id, updated);

    return { ...existing, ...updated } as JournalEntryRecord;
  },

  // Create or update a journal entry for a date (upsert behavior)
  async upsert(input: CreateJournalEntryInput): Promise<JournalEntryRecord> {
    const existing = await this.getByDate(input.date);

    if (existing) {
      return this.update(existing.id, input);
    } else {
      return this.create(input);
    }
  },

  // Delete a journal entry
  async delete(id: string): Promise<void> {
    if (!isOnline()) {
      throw new OfflineError('delete journal entry');
    }

    // Journal entries don't have a delete endpoint yet
    // Soft delete locally
    const timestamp = now();
    await db.journalEntries.update(id, {
      deletedAt: timestamp,
      lastModified: timestamp,
      syncStatus: 'synced',
    });
  },
};
