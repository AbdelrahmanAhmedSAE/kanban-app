import { hash } from '@node-rs/argon2';
import { Client } from 'pg';
import { pino } from 'pino';

// Standalone on purpose: Node runs this file directly, and a relative `.js` import
// does not resolve to a `.ts` file, so it cannot import other project files.
// It also reads process.env itself, because it runs outside Nest.

const MIN_PASSWORD_LENGTH = 12;

const logger = pino({ level: process.env.LOG_LEVEL ?? 'info' });

function requireEnv(name: string): string {
  const value = process.env[name];
  if (value === undefined || value === '') {
    throw new Error(`Missing environment variable: ${name}`);
  }
  return value;
}

async function seed(): Promise<void> {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Refusing to seed a production environment.');
  }

  const databaseUrl = requireEnv('DATABASE_URL');
  // Emails are always stored in lowercase (docs/erd.md).
  const email = requireEnv('SEED_EMAIL').trim().toLowerCase();
  const password = requireEnv('SEED_PASSWORD');

  if (!email.includes('@')) {
    throw new Error('SEED_EMAIL is not a valid email address.');
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`SEED_PASSWORD must be at least ${MIN_PASSWORD_LENGTH} characters.`);
  }

  const passwordHash = await hash(password);

  const client = new Client({ connectionString: databaseUrl });
  await client.connect();
  try {
    // Idempotent: running it twice leaves the existing account untouched.
    const result = await client.query(
      `INSERT INTO users (email, password_hash)
       VALUES ($1, $2)
       ON CONFLICT ON CONSTRAINT uq_users_email DO NOTHING`,
      [email, passwordHash],
    );
    logger.info(
      result.rowCount === 1 ? 'Seed user created.' : 'Seed user already exists. Nothing to do.',
    );
  } finally {
    await client.end();
  }
}

try {
  await seed();
} catch (error) {
  // Only the message is logged: never the email, the password, the hash, or the connection string.
  logger.error(
    { reason: error instanceof Error ? error.message : 'Unknown error' },
    'Seed failed.',
  );
  process.exitCode = 1;
}
