import { loginSchema, registerSchema } from '@lifetracker/shared';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import type { FastifyInstance } from 'fastify';
import { nanoid } from 'nanoid';
import { getDb, saveDatabase } from '../db';
import { users } from '../db/schema';
import { authMiddleware } from '../middleware/auth';

export async function authRoutes(app: FastifyInstance) {
  const db = getDb();

  // Register new user
  app.post('/register', async (request, reply) => {
    const result = registerSchema.safeParse(request.body);
    if (!result.success) {
      return reply.status(400).send({ error: 'Validation failed', details: result.error.flatten() });
    }

    const { username, password } = result.data;

    // Check if user exists
    const existing = await db.select().from(users).where(eq(users.username, username)).get();
    if (existing) {
      return reply.status(409).send({ error: 'Username already exists' });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Create user
    const userId = nanoid();
    await db.insert(users).values({
      id: userId,
      username,
      passwordHash,
      settings: {
        theme: 'system',
        timezone: 'America/New_York',
        weekStartsOn: 0,
        units: { weight: 'lbs', volume: 'oz', distance: 'miles' },
        notifications: { enabled: true, habitReminders: true, dailyReview: false, reminderTime: '09:00' },
      },
    });

    // Generate token
    const token = app.jwt.sign({ userId }, { expiresIn: '30d' });

    return { token, userId };
  });

  // Login
  app.post('/login', async (request, reply) => {
    const result = loginSchema.safeParse(request.body);
    if (!result.success) {
      return reply.status(400).send({ error: 'Validation failed', details: result.error.flatten() });
    }

    const { username, password } = result.data;

    // Find user
    const user = await db.select().from(users).where(eq(users.username, username)).get();
    if (!user) {
      return reply.status(401).send({ error: 'Invalid credentials' });
    }

    // Verify password
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return reply.status(401).send({ error: 'Invalid credentials' });
    }

    // Generate token
    const token = app.jwt.sign({ userId: user.id }, { expiresIn: '30d' });

    return { token, userId: user.id };
  });

  // Get current user
  app.get('/me', { preHandler: authMiddleware }, async (request) => {
    const user = await db.select({
      id: users.id,
      username: users.username,
      settings: users.settings,
      createdAt: users.createdAt,
    }).from(users).where(eq(users.id, request.userId)).get();

    return user;
  });

  // Update settings
  app.patch('/settings', { preHandler: authMiddleware }, async (request, reply) => {
    const settings = request.body as Record<string, unknown>;

    await db.update(users)
      .set({ settings, updatedAt: new Date() })
      .where(eq(users.id, request.userId));

    return { success: true };
  });
}
