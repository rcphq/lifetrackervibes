import { createJournalEntrySchema, updateJournalEntrySchema } from '@lifetracker/shared';
import { and, desc, eq, gte, lte } from 'drizzle-orm';
import type { FastifyInstance } from 'fastify';
import { nanoid } from 'nanoid';
import { getDb, saveDatabase } from '../db';
import { journalEntries } from '../db/schema';
import { authMiddleware } from '../middleware/auth';

export async function journalRoutes(app: FastifyInstance) {
  const db = getDb();
  app.addHook('preHandler', authMiddleware);

  // Get journal entries
  app.get<{ Querystring: { startDate?: string; endDate?: string; limit?: string } }>(
    '/',
    async (request) => {
      const { startDate, endDate, limit } = request.query;

      let query = db.select()
        .from(journalEntries)
        .where(eq(journalEntries.userId, request.userId));

      if (startDate) {
        query = query.where(gte(journalEntries.date, startDate));
      }
      if (endDate) {
        query = query.where(lte(journalEntries.date, endDate));
      }

      const entries = await query
        .orderBy(desc(journalEntries.date))
        .limit(limit ? parseInt(limit, 10) : 30);

      return entries;
    }
  );

  // Get entry by date
  app.get<{ Params: { date: string } }>('/date/:date', async (request) => {
    const entry = await db.select()
      .from(journalEntries)
      .where(and(
        eq(journalEntries.userId, request.userId),
        eq(journalEntries.date, request.params.date)
      ))
      .get();

    return entry || null;
  });

  // Get entry by ID
  app.get<{ Params: { id: string } }>('/:id', async (request, reply) => {
    const entry = await db.select()
      .from(journalEntries)
      .where(and(
        eq(journalEntries.id, request.params.id),
        eq(journalEntries.userId, request.userId)
      ))
      .get();

    if (!entry) {
      return reply.status(404).send({ error: 'Entry not found' });
    }

    return entry;
  });

  // Create journal entry
  app.post('/', async (request, reply) => {
    const result = createJournalEntrySchema.safeParse(request.body);
    if (!result.success) {
      return reply.status(400).send({ error: 'Validation failed', details: result.error.flatten() });
    }

    // Check if entry exists for this date
    const existing = await db.select()
      .from(journalEntries)
      .where(and(
        eq(journalEntries.userId, request.userId),
        eq(journalEntries.date, result.data.date)
      ))
      .get();

    if (existing) {
      return reply.status(409).send({ error: 'Entry already exists for this date', entryId: existing.id });
    }

    const entryId = nanoid();
    await db.insert(journalEntries).values({
      id: entryId,
      userId: request.userId,
      isPrivate: true,
      ...result.data,
    });

    const entry = await db.select().from(journalEntries).where(eq(journalEntries.id, entryId)).get();
    return entry;
  });

  // Update journal entry
  app.patch<{ Params: { id: string } }>('/:id', async (request, reply) => {
    const result = updateJournalEntrySchema.safeParse(request.body);
    if (!result.success) {
      return reply.status(400).send({ error: 'Validation failed', details: result.error.flatten() });
    }

    await db.update(journalEntries)
      .set({ ...result.data, updatedAt: new Date() })
      .where(and(
        eq(journalEntries.id, request.params.id),
        eq(journalEntries.userId, request.userId)
      ));

    const entry = await db.select().from(journalEntries).where(eq(journalEntries.id, request.params.id)).get();
    return entry;
  });

  // Delete journal entry
  app.delete<{ Params: { id: string } }>('/:id', async (request, reply) => {
    const entry = await db.select()
      .from(journalEntries)
      .where(and(
        eq(journalEntries.id, request.params.id),
        eq(journalEntries.userId, request.userId)
      ))
      .get();

    if (!entry) {
      return reply.status(404).send({ error: 'Entry not found' });
    }

    await db.delete(journalEntries).where(eq(journalEntries.id, request.params.id));
    return { success: true };
  });

  // Get mood history
  app.get<{ Querystring: { startDate?: string; endDate?: string } }>('/moods', async (request) => {
    const { startDate, endDate } = request.query;

    let query = db.select({
      date: journalEntries.date,
      mood: journalEntries.mood,
      moodNote: journalEntries.moodNote,
    })
      .from(journalEntries)
      .where(eq(journalEntries.userId, request.userId));

    if (startDate) {
      query = query.where(gte(journalEntries.date, startDate));
    }
    if (endDate) {
      query = query.where(lte(journalEntries.date, endDate));
    }

    const moods = await query.orderBy(desc(journalEntries.date));
    return moods.filter(m => m.mood !== null);
  });
}
