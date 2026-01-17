import compress from '@fastify/compress';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import Fastify from 'fastify';
import { env } from './config/env';
import { authRoutes } from './routes/auth';
import { consumptionRoutes } from './routes/consumption';
import { habitsRoutes } from './routes/habits';
import { healthRoutes } from './routes/health';
import { journalRoutes } from './routes/journal';

export async function buildApp() {
  const app = Fastify({
    logger: env.NODE_ENV === 'development',
    bodyLimit: 1048576, // 1MB - optimized for mini PC
    maxParamLength: 100,
  });

  // Compression for smaller responses
  await app.register(compress, {
    global: true,
    encodings: ['gzip', 'deflate'],
  });

  // CORS for PWA
  await app.register(cors, {
    origin: env.NODE_ENV === 'production' ? true : env.CORS_ORIGIN,
    credentials: true,
  });

  // JWT authentication
  await app.register(jwt, {
    secret: env.JWT_SECRET,
  });

  // Health check
  app.get('/health', async () => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  });

  // API routes
  await app.register(authRoutes, { prefix: '/api/v1/auth' });
  await app.register(habitsRoutes, { prefix: '/api/v1/habits' });
  await app.register(healthRoutes, { prefix: '/api/v1/health' });
  await app.register(journalRoutes, { prefix: '/api/v1/journal' });
  await app.register(consumptionRoutes, { prefix: '/api/v1/consumption' });

  return app;
}
