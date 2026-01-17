import { drizzle } from 'drizzle-orm/sql-js';
import { migrate } from 'drizzle-orm/sql-js/migrator';
import initSqlJs from 'sql.js';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { env } from '../config/env';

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
console.log('Running migrations...');

async function runMigrations() {
  const SQL = await initSqlJs();

  // Load existing database or create new one
  let sqliteDb;
  if (existsSync(dbPath)) {
    const fileBuffer = readFileSync(dbPath);
    sqliteDb = new SQL.Database(fileBuffer);
  } else {
    sqliteDb = new SQL.Database();
  }

  const db = drizzle(sqliteDb);

  try {
    migrate(db, { migrationsFolder: join(__dirname, 'migrations') });
    console.log('Migrations complete!');

    // Save the database to disk
    const data = sqliteDb.export();
    const buffer = Buffer.from(data);
    writeFileSync(dbPath, buffer);
    console.log('Database saved to disk');
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  } finally {
    sqliteDb.close();
  }
}

runMigrations();
