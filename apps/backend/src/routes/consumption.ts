import { consumptionGoalSchema, createConsumptionEntrySchema } from '@lifetracker/shared';
import { and, desc, eq, gte, lte, sql } from 'drizzle-orm';
import type { FastifyInstance } from 'fastify';
import { nanoid } from 'nanoid';
import { getDb, saveDatabase } from '../db';
import { consumptionEntries, consumptionGoals } from '../db/schema';
import { authMiddleware } from '../middleware/auth';

export async function consumptionRoutes(app: FastifyInstance) {
  const db = getDb();
  app.addHook('preHandler', authMiddleware);

  // Get consumption entries
  app.get<{ Querystring: { type?: string; startDate?: string; endDate?: string; limit?: string } }>(
    '/',
    async (request) => {
      const { type, startDate, endDate, limit } = request.query;

      let query = db.select()
        .from(consumptionEntries)
        .where(eq(consumptionEntries.userId, request.userId));

      if (type) {
        query = query.where(eq(consumptionEntries.type, type));
      }
      if (startDate) {
        const startTimestamp = new Date(startDate);
        query = query.where(gte(consumptionEntries.timestamp, startTimestamp));
      }
      if (endDate) {
        const endTimestamp = new Date(endDate);
        endTimestamp.setHours(23, 59, 59, 999);
        query = query.where(lte(consumptionEntries.timestamp, endTimestamp));
      }

      const entries = await query
        .orderBy(desc(consumptionEntries.timestamp))
        .limit(limit ? parseInt(limit, 10) : 100);

      return entries;
    }
  );

  // Get today's summary
  app.get('/today', async (request) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const entries = await db.select()
      .from(consumptionEntries)
      .where(and(
        eq(consumptionEntries.userId, request.userId),
        gte(consumptionEntries.timestamp, today),
        lte(consumptionEntries.timestamp, tomorrow)
      ));

    const summary = {
      water: 0,
      coffee: 0,
      alcohol: 0,
      entries: entries,
    };

    for (const entry of entries) {
      if (entry.type === 'water') summary.water += entry.amount;
      if (entry.type === 'coffee') summary.coffee += entry.amount;
      if (entry.type === 'alcohol') summary.alcohol += entry.amount;
    }

    // Get goals
    const goals = await db.select()
      .from(consumptionGoals)
      .where(and(
        eq(consumptionGoals.userId, request.userId),
        eq(consumptionGoals.isActive, true)
      ));

    return { ...summary, goals };
  });

  // Get summary for a specific date
  app.get<{ Params: { date: string } }>('/date/:date', async (request) => {
    const dateParam = request.params.date;
    const targetDate = new Date(dateParam);
    targetDate.setHours(0, 0, 0, 0);
    const nextDay = new Date(targetDate);
    nextDay.setDate(nextDay.getDate() + 1);

    const entries = await db.select()
      .from(consumptionEntries)
      .where(and(
        eq(consumptionEntries.userId, request.userId),
        gte(consumptionEntries.timestamp, targetDate),
        lte(consumptionEntries.timestamp, nextDay)
      ));

    const summary = {
      date: dateParam,
      water: 0,
      coffee: 0,
      alcohol: 0,
      entries: entries,
    };

    for (const entry of entries) {
      if (entry.type === 'water') summary.water += entry.amount;
      if (entry.type === 'coffee') summary.coffee += entry.amount;
      if (entry.type === 'alcohol') summary.alcohol += entry.amount;
    }

    // Get goals
    const goals = await db.select()
      .from(consumptionGoals)
      .where(and(
        eq(consumptionGoals.userId, request.userId),
        eq(consumptionGoals.isActive, true)
      ));

    return { ...summary, goals };
  });

  // Quick add consumption
  app.post('/', async (request, reply) => {
    const result = createConsumptionEntrySchema.safeParse(request.body);
    if (!result.success) {
      return reply.status(400).send({ error: 'Validation failed', details: result.error.flatten() });
    }

    const entryId = nanoid();
    await db.insert(consumptionEntries).values({
      id: entryId,
      userId: request.userId,
      timestamp: result.data.timestamp || new Date(),
      type: result.data.type,
      amount: result.data.amount,
      subtype: result.data.subtype,
      notes: result.data.notes,
    });

    const entry = await db.select().from(consumptionEntries).where(eq(consumptionEntries.id, entryId)).get();
    return entry;
  });

  // Delete consumption entry
  app.delete<{ Params: { id: string } }>('/:id', async (request, reply) => {
    const entry = await db.select()
      .from(consumptionEntries)
      .where(and(
        eq(consumptionEntries.id, request.params.id),
        eq(consumptionEntries.userId, request.userId)
      ))
      .get();

    if (!entry) {
      return reply.status(404).send({ error: 'Entry not found' });
    }

    await db.delete(consumptionEntries).where(eq(consumptionEntries.id, request.params.id));
    return { success: true };
  });

  // Get consumption goals
  app.get('/goals', async (request) => {
    const goals = await db.select()
      .from(consumptionGoals)
      .where(eq(consumptionGoals.userId, request.userId));

    return goals;
  });

  // Update consumption goal
  app.put<{ Params: { type: string } }>('/goals/:type', async (request, reply) => {
    const result = consumptionGoalSchema.safeParse({ ...request.body as object, type: request.params.type });
    if (!result.success) {
      return reply.status(400).send({ error: 'Validation failed', details: result.error.flatten() });
    }

    const existing = await db.select()
      .from(consumptionGoals)
      .where(and(
        eq(consumptionGoals.userId, request.userId),
        eq(consumptionGoals.type, request.params.type)
      ))
      .get();

    if (existing) {
      await db.update(consumptionGoals)
        .set({ ...result.data, updatedAt: new Date() })
        .where(eq(consumptionGoals.id, existing.id));

      return { ...existing, ...result.data };
    }

    const goalId = nanoid();
    await db.insert(consumptionGoals).values({
      id: goalId,
      userId: request.userId,
      ...result.data,
    });

    const goal = await db.select().from(consumptionGoals).where(eq(consumptionGoals.id, goalId)).get();
    return goal;
  });
}
