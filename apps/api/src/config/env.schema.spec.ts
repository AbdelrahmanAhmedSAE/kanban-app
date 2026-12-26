import { describe, expect, it } from 'vitest';
import { envSchema } from './env.schema.js';

const base = { DATABASE_URL: 'postgres://kanban:kanban@localhost:5432/kanban' };

describe('envSchema', () => {
  it('applies the defaults when only the required variables are set', () => {
    expect(envSchema.parse(base)).toEqual({
      NODE_ENV: 'development',
      PORT: 8000,
      DATABASE_URL: base.DATABASE_URL,
    });
  });

  it('converts PORT from a string to a number', () => {
    expect(envSchema.parse({ ...base, PORT: '4000' }).PORT).toBe(4000);
  });

  it('rejects a PORT that is not a number', () => {
    expect(envSchema.safeParse({ ...base, PORT: 'abc' }).success).toBe(false);
  });

  it('rejects an unknown NODE_ENV', () => {
    expect(envSchema.safeParse({ ...base, NODE_ENV: 'staging' }).success).toBe(
      false,
    );
  });

  it('requires DATABASE_URL', () => {
    expect(envSchema.safeParse({}).success).toBe(false);
  });

  it('rejects a DATABASE_URL that is not PostgreSQL', () => {
    expect(
      envSchema.safeParse({ DATABASE_URL: 'mysql://root@localhost/db' })
        .success,
    ).toBe(false);
  });
});
