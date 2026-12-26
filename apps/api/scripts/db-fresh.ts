import { Logger } from '@nestjs/common';
import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { z } from 'zod';
import { envSchema } from '../src/config/env.schema.ts';
import { seedAuthor } from './seed.ts';

const logger = new Logger('db-fresh');

const scriptEnvSchema = envSchema.extend({
  SEED_EMAIL: z.string().trim().toLowerCase().pipe(z.email()),
  SEED_PASSWORD: z.string().min(10),
});

try {
  process.loadEnvFile(); // does not override variables already set in the shell
} catch {
  // No .env file: use the environment as it is (CI).
}

const parsed = scriptEnvSchema.safeParse(process.env);
if (!parsed.success) {
  const problems = parsed.error.issues.map(
    (i) => `${i.path.join('.')}: ${i.message}`,
  );
  logger.error(`Invalid environment: ${problems.join('; ')}`);
  process.exit(1);
}
const env = parsed.data;

// This command deletes every table: it only ever runs against a local database.
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);
const host = new URL(env.DATABASE_URL).hostname;
if (env.NODE_ENV === 'production' || !LOCAL_HOSTS.has(host)) {
  logger.error(
    `Refusing to run: the database host is "${host}" and NODE_ENV is "${env.NODE_ENV}". db:fresh only runs on a local database.`,
  );
  process.exit(1);
}

const db = drizzle(env.DATABASE_URL);
try {
  logger.log('Dropping all tables');
  await db.execute(sql`DROP SCHEMA IF EXISTS drizzle CASCADE`);
  await db.execute(sql`DROP SCHEMA public CASCADE`);
  await db.execute(sql`CREATE SCHEMA public`);

  logger.log('Applying migrations');
  await migrate(db, { migrationsFolder: './drizzle' });

  logger.log('Seeding the author account');
  await seedAuthor(db, { email: env.SEED_EMAIL, password: env.SEED_PASSWORD });

  logger.log('Done');
} finally {
  await db.$client.end();
}
