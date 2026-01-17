import { drizzle } from 'drizzle-orm/sql-js';
import initSqlJs, { type Database as SqlJsDatabase } from 'sql.js';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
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

// Initialize sql.js and database
let sqliteDb: SqlJsDatabase;
let db: ReturnType<typeof drizzle>;

// Save database to disk
function saveDatabase() {
  if (sqliteDb) {
    const data = sqliteDb.export();
    const buffer = Buffer.from(data);
    writeFileSync(dbPath, buffer);
  }
}

// Initialize the database (must be called before using db)
export async function initDatabase() {
  const SQL = await initSqlJs();

  // Load existing database or create new one
  if (existsSync(dbPath)) {
    const fileBuffer = readFileSync(dbPath);
    sqliteDb = new SQL.Database(fileBuffer);
  } else {
    sqliteDb = new SQL.Database();
  }

  // Create drizzle instance
  db = drizzle(sqliteDb, { schema });

  // Save database periodically (every 30 seconds)
  setInterval(() => {
    saveDatabase();
  }, 30000);

  // Save on process exit
  process.on('beforeExit', saveDatabase);
  process.on('SIGINT', () => {
    saveDatabase();
    process.exit(0);
  });
  process.on('SIGTERM', () => {
    saveDatabase();
    process.exit(0);
  });

  return db;
}

// Export a function to get the database (ensures it's initialized)
export function getDb() {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return db;
}

// Export save function for manual saves after important operations
export { saveDatabase };

// Export for migration script
export function getSqliteDb() {
  if (!sqliteDb) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return sqliteDb;
}
