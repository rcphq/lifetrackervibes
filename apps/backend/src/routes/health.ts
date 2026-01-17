import { createHealthMetricSchema } from '@lifetracker/shared';
import { and, desc, eq, gte, lte } from 'drizzle-orm';
import type { FastifyInstance } from 'fastify';
import { nanoid } from 'nanoid';
import { getDb, saveDatabase } from '../db';
import { healthMetrics } from '../db/schema';
import { authMiddleware } from '../middleware/auth';

export async function healthRoutes(app: FastifyInstance) {
  const db = getDb();
  app.addHook('preHandler', authMiddleware);

  // Get health metrics with optional filters
  app.get<{ Querystring: { type?: string; startDate?: string; endDate?: string; limit?: string } }>(
    '/',
    async (request) => {
      const { type, startDate, endDate, limit } = request.query;

      let query = db.select()
        .from(healthMetrics)
        .where(eq(healthMetrics.userId, request.userId));

      if (type) {
        query = query.where(eq(healthMetrics.type, type));
      }
      if (startDate) {
        query = query.where(gte(healthMetrics.date, startDate));
      }
      if (endDate) {
        query = query.where(lte(healthMetrics.date, endDate));
      }

      const metrics = await query
        .orderBy(desc(healthMetrics.date), desc(healthMetrics.createdAt))
        .limit(limit ? parseInt(limit, 10) : 100);

      return metrics;
    }
  );

  // Get latest metric of each type
  app.get('/latest', async (request) => {
    const types = ['weight', 'sleep_hours', 'sleep_quality', 'steps', 'exercise_minutes', 'energy_level'];
    const latest: Record<string, unknown> = {};

    for (const type of types) {
      const metric = await db.select()
        .from(healthMetrics)
        .where(and(
          eq(healthMetrics.userId, request.userId),
          eq(healthMetrics.type, type)
        ))
        .orderBy(desc(healthMetrics.date))
        .limit(1)
        .get();

      if (metric) {
        latest[type] = metric;
      }
    }

    return latest;
  });

  // Create health metric
  app.post('/', async (request, reply) => {
    const result = createHealthMetricSchema.safeParse(request.body);
    if (!result.success) {
      return reply.status(400).send({ error: 'Validation failed', details: result.error.flatten() });
    }

    const metricId = nanoid();
    await db.insert(healthMetrics).values({
      id: metricId,
      userId: request.userId,
      ...result.data,
    });

    const metric = await db.select().from(healthMetrics).where(eq(healthMetrics.id, metricId)).get();
    return metric;
  });

  // Delete health metric
  app.delete<{ Params: { id: string } }>('/:id', async (request, reply) => {
    const metric = await db.select()
      .from(healthMetrics)
      .where(and(
        eq(healthMetrics.id, request.params.id),
        eq(healthMetrics.userId, request.userId)
      ))
      .get();

    if (!metric) {
      return reply.status(404).send({ error: 'Metric not found' });
    }

    await db.delete(healthMetrics).where(eq(healthMetrics.id, request.params.id));
    return { success: true };
  });
}
