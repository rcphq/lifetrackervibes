import { api } from '@/lib/api';
import {
  db,
  type HabitRecord,
  type HabitEntryRecord,
  type HealthMetricRecord,
  type JournalEntryRecord,
  type ConsumptionEntryRecord,
  type ConsumptionGoalRecord,
} from './schema';

export { db } from './schema';
export * from './schema';

// Check if database has been seeded
export async function isDatabaseSeeded(): Promise<boolean> {
  const meta = await db.appMeta.get('seeded');
  return meta?.value === true;
}

// Mark database as seeded
async function markAsSeeded(): Promise<void> {
  await db.appMeta.put({ key: 'seeded', value: true });
}

// Clear seed status (for re-syncing)
export async function clearSeedStatus(): Promise<void> {
  await db.appMeta.delete('seeded');
}

// Seed database from server (first load only)
export async function seedFromServer(): Promise<void> {
  const seeded = await isDatabaseSeeded();
  if (seeded) {
    console.log('[DB] Database already seeded, skipping');
    return;
  }

  console.log('[DB] Seeding database from server...');

  try {
    // Fetch all data from server in parallel
    const [
      habits,
      healthMetrics,
      journalEntries,
      consumptionData,
      consumptionGoals,
    ] = await Promise.all([
      api.getHabits(),
      api.getHealthMetrics(),
      api.getJournalEntries(),
      api.getConsumptionHistory(),
      api.getConsumptionGoals(),
    ]);

    // Transform and store habits
    const habitRecords: HabitRecord[] = (habits as Array<Record<string, unknown>>).map((h) => ({
      id: h.id as string,
      userId: h.userId as string,
      name: h.name as string,
      description: h.description as string | undefined,
      icon: h.icon as string | undefined,
      color: h.color as string | undefined,
      category: h.category as string,
      frequency: h.frequency as string,
      targetDays: h.targetDays as number[] | undefined,
      reminderTime: h.reminderTime as string | undefined,
      isArchived: h.isArchived as boolean,
      sortOrder: h.sortOrder as number,
      createdAt: new Date(h.createdAt as string).getTime(),
      updatedAt: new Date(h.updatedAt as string).getTime(),
      syncStatus: 'synced',
      lastModified: Date.now(),
    }));

    // Fetch habit entries for each habit
    const habitEntryRecords: HabitEntryRecord[] = [];
    for (const habit of habitRecords) {
      const entries = await api.getHabitEntries(habit.id) as Array<Record<string, unknown>>;
      for (const e of entries) {
        habitEntryRecords.push({
          id: e.id as string,
          habitId: e.habitId as string,
          date: e.date as string,
          completed: e.completed as boolean,
          notes: e.notes as string | undefined,
          createdAt: new Date(e.createdAt as string).getTime(),
          syncStatus: 'synced',
          lastModified: Date.now(),
        });
      }
    }

    // Transform health metrics
    const healthRecords: HealthMetricRecord[] = (healthMetrics as Array<Record<string, unknown>>).map((h) => ({
      id: h.id as string,
      userId: h.userId as string,
      type: h.type as string,
      value: h.value as number,
      secondaryValue: h.secondaryValue as number | undefined,
      unit: h.unit as string | undefined,
      date: h.date as string,
      time: h.time as string | undefined,
      notes: h.notes as string | undefined,
      createdAt: new Date(h.createdAt as string).getTime(),
      syncStatus: 'synced',
      lastModified: Date.now(),
    }));

    // Transform journal entries
    const journalRecords: JournalEntryRecord[] = (journalEntries as Array<Record<string, unknown>>).map((j) => ({
      id: j.id as string,
      userId: j.userId as string,
      date: j.date as string,
      content: j.content as string | undefined,
      mood: j.mood as number | undefined,
      moodNote: j.moodNote as string | undefined,
      tags: j.tags as string[] | undefined,
      isPrivate: j.isPrivate as boolean,
      weatherNote: j.weatherNote as string | undefined,
      location: j.location as string | undefined,
      createdAt: new Date(j.createdAt as string).getTime(),
      updatedAt: new Date(j.updatedAt as string).getTime(),
      syncStatus: 'synced',
      lastModified: Date.now(),
    }));

    // Transform consumption entries
    const consumptionRecords: ConsumptionEntryRecord[] = (consumptionData as Array<Record<string, unknown>>).map((c) => ({
      id: c.id as string,
      userId: c.userId as string,
      type: c.type as string,
      amount: c.amount as number,
      subtype: c.subtype as string | undefined,
      timestamp: new Date(c.timestamp as string).getTime(),
      notes: c.notes as string | undefined,
      createdAt: new Date(c.createdAt as string).getTime(),
      syncStatus: 'synced',
      lastModified: Date.now(),
    }));

    // Transform consumption goals
    const goalRecords: ConsumptionGoalRecord[] = (consumptionGoals as Array<Record<string, unknown>>).map((g) => ({
      id: g.id as string,
      userId: g.userId as string,
      type: g.type as string,
      dailyTarget: g.dailyTarget as number | undefined,
      dailyLimit: g.dailyLimit as number | undefined,
      weeklyLimit: g.weeklyLimit as number | undefined,
      isActive: g.isActive as boolean,
      createdAt: new Date(g.createdAt as string).getTime(),
      updatedAt: new Date(g.updatedAt as string).getTime(),
      syncStatus: 'synced',
      lastModified: Date.now(),
    }));

    // Bulk insert all data in a transaction
    await db.transaction('rw', [
      db.habits,
      db.habitEntries,
      db.healthMetrics,
      db.journalEntries,
      db.consumptionEntries,
      db.consumptionGoals,
      db.appMeta,
    ], async () => {
      // Clear existing data first (in case of partial seed)
      await Promise.all([
        db.habits.clear(),
        db.habitEntries.clear(),
        db.healthMetrics.clear(),
        db.journalEntries.clear(),
        db.consumptionEntries.clear(),
        db.consumptionGoals.clear(),
      ]);

      // Bulk insert all records
      if (habitRecords.length > 0) {
        await db.habits.bulkAdd(habitRecords);
      }
      if (habitEntryRecords.length > 0) {
        await db.habitEntries.bulkAdd(habitEntryRecords);
      }
      if (healthRecords.length > 0) {
        await db.healthMetrics.bulkAdd(healthRecords);
      }
      if (journalRecords.length > 0) {
        await db.journalEntries.bulkAdd(journalRecords);
      }
      if (consumptionRecords.length > 0) {
        await db.consumptionEntries.bulkAdd(consumptionRecords);
      }
      if (goalRecords.length > 0) {
        await db.consumptionGoals.bulkAdd(goalRecords);
      }

      await markAsSeeded();
    });

    console.log('[DB] Database seeded successfully:', {
      habits: habitRecords.length,
      habitEntries: habitEntryRecords.length,
      healthMetrics: healthRecords.length,
      journalEntries: journalRecords.length,
      consumptionEntries: consumptionRecords.length,
      consumptionGoals: goalRecords.length,
    });
  } catch (error) {
    console.error('[DB] Failed to seed database:', error);
    throw error;
  }
}

// Clear all data (for logout)
export async function clearDatabase(): Promise<void> {
  await db.transaction('rw', [
    db.habits,
    db.habitEntries,
    db.healthMetrics,
    db.journalEntries,
    db.consumptionEntries,
    db.consumptionGoals,
    db.syncQueue,
    db.appMeta,
  ], async () => {
    await Promise.all([
      db.habits.clear(),
      db.habitEntries.clear(),
      db.healthMetrics.clear(),
      db.journalEntries.clear(),
      db.consumptionEntries.clear(),
      db.consumptionGoals.clear(),
      db.syncQueue.clear(),
      db.appMeta.clear(),
    ]);
  });

  console.log('[DB] Database cleared');
}
