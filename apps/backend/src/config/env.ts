import 'dotenv/config';

export const env = {
  PORT: parseInt(process.env.PORT || '3000', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',
  JWT_SECRET: process.env.JWT_SECRET || 'dev-secret-change-in-production',
  DATABASE_PATH: process.env.DATABASE_PATH || './data/lifetracker.db',
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:5173',
};

export function validateEnv() {
  if (env.NODE_ENV === 'production' && env.JWT_SECRET === 'dev-secret-change-in-production') {
    throw new Error('JWT_SECRET must be set in production');
  }
}
