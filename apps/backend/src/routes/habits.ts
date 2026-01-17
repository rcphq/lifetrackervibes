import { createHabitSchema, habitEntrySchema, updateHabitSchema } from '@lifetracker/shared';
import { and, desc, eq, gte, lte } from 'drizzle-orm';
import type { FastifyInstance } from 'fastify';
import { nanoid } from 'nanoid';
import { getDb, saveDatabase } from '../db';
import { habitEntries, habits } from '../db/schema';
import { authMiddleware } from '../middleware/auth';

export async function habitsRoutes(app: FastifyInstance) {
  const db = getDb();
  // Apply auth to all routes
  app.addHook('preHandler', authMiddleware);

  // Get all habits
  app.get('/', async (request) => {
    const userHabits = await db.select()
      .from(habits)
      .where(and(
        eq(habits.userId, request.userId),
        eq(habits.isArchived, false)
      ))
      .orderBy(habits.sortOrder);

    return userHabits;
  });

  // Get habit by ID
  app.get<{ Params: { id: string } }>('/:id', async (request, reply) => {
    const habit = await db.select()
      .from(habits)
      .where(and(
        eq(habits.id, request.params.id),
        eq(habits.userId, request.userId)
      ))
      .get();

    if (!habit) {
      return reply.status(404).send({ error: 'Habit not found' });
    }

    return habit;
  });

  // Create habit
  app.post('/', async (request, reply) => {
    const result = createHabitSchema.safeParse(request.body);
    if (!result.success) {
      return reply.status(400).send({ error: 'Validation failed', details: result.error.flatten() });
    }

    const habitId = nanoid();
    await db.insert(habits).values({
      id: habitId,
      userId: request.userId,
      ...result.data,
    });

    const habit = await db.select().from(habits).where(eq(habits.id, habitId)).get();
    return habit;
  });

  // Update habit
  app.patch<{ Params: { id: string } }>('/:id', async (request, reply) => {
    const result = updateHabitSchema.safeParse(request.body);
    if (!result.success) {
      return reply.status(400).send({ error: 'Validation failed', details: result.error.flatten() });
    }

    await db.update(habits)
      .set({ ...result.data, updatedAt: new Date() })
      .where(and(
        eq(habits.id, request.params.id),
        eq(habits.userId, request.userId)
      ));

    const habit = await db.select().from(habits).where(eq(habits.id, request.params.id)).get();
    return habit;
  });

  // Delete (archive) habit
  app.delete<{ Params: { id: string } }>('/:id', async (request) => {
    await db.update(habits)
      .set({ isArchived: true, updatedAt: new Date() })
      .where(and(
        eq(habits.id, request.params.id),
        eq(habits.userId, request.userId)
      ));

    return { success: true };
  });

  // Get entries for a habit within date range
  app.get<{ Params: { id: string }; Querystring: { startDate?: string; endDate?: string } }>(
    '/:id/entries',
    async (request) => {
      const { startDate, endDate } = request.query;

      let query = db.select()
        .from(habitEntries)
        .where(eq(habitEntries.habitId, request.params.id));

      if (startDate) {
        query = query.where(gte(habitEntries.date, startDate));
      }
      if (endDate) {
        query = query.where(lte(habitEntries.date, endDate));
      }

      const entries = await query.orderBy(desc(habitEntries.date));
      return entries;
    }
  );

  // Create/update habit entry
  app.post('/entries', async (request, reply) => {
    const result = habitEntrySchema.safeParse(request.body);
    if (!result.success) {
      return reply.status(400).send({ error: 'Validation failed', details: result.error.flatten() });
    }

    // Verify habit belongs to user
    const habit = await db.select()
      .from(habits)
      .where(and(
        eq(habits.id, result.data.habitId),
        eq(habits.userId, request.userId)
      ))
      .get();

    if (!habit) {
      return reply.status(404).send({ error: 'Habit not found' });
    }

    // Check for existing entry
    const existing = await db.select()
      .from(habitEntries)
      .where(and(
        eq(habitEntries.habitId, result.data.habitId),
        eq(habitEntries.date, result.data.date)
      ))
      .get();

    if (existing) {
      // Update existing entry
      await db.update(habitEntries)
        .set({ completed: result.data.completed, notes: result.data.notes })
        .where(eq(habitEntries.id, existing.id));

      return { ...existing, ...result.data };
    }

    // Create new entry
    const entryId = nanoid();
    await db.insert(habitEntries).values({
      id: entryId,
      ...result.data,
    });

    const entry = await db.select().from(habitEntries).where(eq(habitEntries.id, entryId)).get();
    return entry;
  });
}
