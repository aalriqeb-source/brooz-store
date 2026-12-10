import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { seed } from './seed.js';

const here = dirname(fileURLToPath(import.meta.url));
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

try {
  const schema = await readFile(join(here, 'schema.sql'), 'utf8');
  await pool.query(schema);
  console.log('✅ Schema applied (idempotent)');
  await pool.end();

  await seed();
  console.log('✅ Database setup complete');
} catch (error) {
  console.error('❌ Database setup failed:', error.message);
  await pool.end().catch(() => {});
  process.exitCode = 1;
}
