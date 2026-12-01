import { existsSync } from 'node:fs';
import { defineConfig } from 'drizzle-kit';

// Loads apps/api/.env. `db:generate` needs no database, so a missing file is fine.
if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/database/schema',
  out: './src/database/migrations',
  casing: 'snake_case',
  dbCredentials: { url: process.env.DATABASE_URL ?? '' },
});
