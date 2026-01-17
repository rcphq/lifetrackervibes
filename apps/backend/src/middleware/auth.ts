import type { FastifyReply, FastifyRequest } from 'fastify';

declare module 'fastify' {
  interface FastifyRequest {
    userId: string;
  }
}

export async function authMiddleware(request: FastifyRequest, reply: FastifyReply) {
  try {
    await request.jwtVerify();
    const decoded = request.user as { userId: string };
    request.userId = decoded.userId;
  } catch {
    reply.status(401).send({ error: 'Unauthorized' });
  }
}
