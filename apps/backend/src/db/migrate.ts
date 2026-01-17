import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import { db, sqlite } from './index';

const __dirname = dirname(fileURLToPath(import.meta.url));

console.log('Running migrations...');

try {
  migrate(db, { migrationsFolder: join(__dirname, 'migrations') });
  console.log('Migrations complete!');
} catch (error) {
  console.error('Migration failed:', error);
  process.exit(1);
} finally {
  sqlite.close();
}
