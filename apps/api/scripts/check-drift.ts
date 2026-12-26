import { execFileSync } from 'node:child_process';
import { Logger } from '@nestjs/common';

const logger = new Logger('db-check');

// drizzle-kit writes a new migration only when schema.ts differs from the committed migrations.
execFileSync(
  'pnpm',
  ['exec', 'drizzle-kit', 'generate', '--name=drift-check'],
  {
    stdio: 'inherit',
  },
);

const changes = execFileSync(
  'git',
  ['status', '--porcelain', '--', 'drizzle'],
  {
    encoding: 'utf8',
  },
).trim();

if (changes) {
  logger.error(
    'Schema drift: schema.ts has changes that no committed migration contains. ' +
      'A migration was just generated in apps/api/drizzle: review it and commit it, ' +
      'or revert the schema change.',
  );
  process.exit(1);
}

logger.log('No drift: the committed migrations match schema.ts');
