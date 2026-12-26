import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ConfigService } from '@nestjs/config';
import { Env } from './config/env.schema.js';
import { ConsoleLogger } from '@nestjs/common';

// NODE_ENV is read directly here: the logger must exist before ConfigModule loads.
// Redaction masks values by key name in log params, never inside the message text:
// do not put a secret in a log message string.
const production: boolean = process.env.NODE_ENV === 'production';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, {
    logger: new ConsoleLogger({
      json: production,
      logLevels: production
        ? ['log', 'warn', 'error', 'fatal']
        : ['log', 'warn', 'error', 'fatal', 'debug', 'verbose'],
      redact: [
        'password',
        'authorization',
        'cookie',
        'set-cookie',
        'token',
        'refreshToken',
      ],
    }),
  });

  app.enableShutdownHooks();

  const config = app.get<ConfigService<Env, true>>(ConfigService);

  await app.listen(config.get('PORT', { infer: true }));
}
await bootstrap();
