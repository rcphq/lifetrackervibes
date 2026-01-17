import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { existsSync, mkdirSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { env } from '../config/env';
import * as schema from './schema';

// Get the backend app root directory
const __dirname = dirname(fileURLToPath(import.meta.url));
const appRoot = join(__dirname, '../..');

// Use absolute path for database
const dbPath = env.DATABASE_PATH.startsWith('.')
  ? join(appRoot, env.DATABASE_PATH)
  : env.DATABASE_PATH;

// Ensure data directory exists
const dbDir = dirname(dbPath);
if (!existsSync(dbDir)) {
  mkdirSync(dbDir, { recursive: true });
}

console.log('Database path:', dbPath);

// Create SQLite connection with optimizations for mini PC
const sqlite = new Database(dbPath);

// Performance optimizations
sqlite.pragma('journal_mode = WAL');
sqlite.pragma('synchronous = NORMAL');
sqlite.pragma('cache_size = -64000'); // 64MB cache
sqlite.pragma('temp_store = MEMORY');
sqlite.pragma('mmap_size = 268435456'); // 256MB memory-mapped I/O

export const db = drizzle(sqlite, { schema });

export { sqlite };
