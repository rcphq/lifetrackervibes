import { useLiveQuery } from 'dexie-react-hooks';
import { db, type JournalEntryRecord } from '@/lib/db';
import {
  journalRepository,
  type CreateJournalEntryInput,
  type UpdateJournalEntryInput,
} from '@/lib/db/repositories';

/**
 * Hook for accessing a journal entry for a specific date
 */
export function useJournalEntry(date: string) {
  const entry = useLiveQuery(
    () =>
      db.journalEntries
        .where('date')
        .equals(date)
        .filter((j) => !j.deletedAt)
        .first(),
    [date]
  );

  return {
    entry: entry ?? null,
    isLoading: entry === undefined,

    // Create a new entry for this date
    createEntry: (input: Omit<CreateJournalEntryInput, 'date'>) =>
      journalRepository.create({ ...input, date }),

    // Update the existing entry
    updateEntry: (input: UpdateJournalEntryInput) => {
      if (!entry) {
        throw new Error('No entry exists to update');
      }
      return journalRepository.update(entry.id, input);
    },

    // Create or update entry (upsert)
    saveEntry: (input: Omit<CreateJournalEntryInput, 'date'>) =>
      journalRepository.upsert({ ...input, date }),
  };
}

/**
 * Hook for getting journal entries in a date range
 */
export function useJournalEntries(startDate?: string, endDate?: string) {
  const entries = useLiveQuery(
    () => {
      return db.journalEntries.filter((j) => {
        if (j.deletedAt) return false;
        if (startDate && j.date < startDate) return false;
        if (endDate && j.date > endDate) return false;
        return true;
      }).toArray();
    },
    [startDate, endDate]
  );

  // Sort by date (most recent first)
  const sortedEntries = entries
    ? [...entries].sort((a, b) => b.date.localeCompare(a.date))
    : [];

  return {
    entries: sortedEntries,
    isLoading: entries === undefined,
  };
}

/**
 * Hook for getting moods in a date range (for trend charts)
 */
export function useMoodTrend(startDate?: string, endDate?: string) {
  const entries = useLiveQuery(
    () => {
      return db.journalEntries.filter((j) => {
        if (j.deletedAt) return false;
        if (j.mood === undefined || j.mood === null) return false;
        if (startDate && j.date < startDate) return false;
        if (endDate && j.date > endDate) return false;
        return true;
      }).toArray();
    },
    [startDate, endDate]
  );

  // Sort by date and convert to trend data format
  const trendData = entries
    ? [...entries]
        .sort((a, b) => a.date.localeCompare(b.date))
        .map((e) => ({
          date: e.date,
          value: e.mood!,
        }))
    : [];

  return {
    trendData,
    isLoading: entries === undefined,
  };
}
