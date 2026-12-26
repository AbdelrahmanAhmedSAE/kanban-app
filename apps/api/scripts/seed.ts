import { hash } from '@node-rs/argon2';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { users } from '../src/database/schema.ts';

export async function seedAuthor(
  db: NodePgDatabase,
  author: { email: string; password: string },
): Promise<void> {
  await db.insert(users).values({
    email: author.email,
    passwordHash: await hash(author.password),
  });
}
