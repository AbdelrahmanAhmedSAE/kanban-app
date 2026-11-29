import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { ErrorCode, healthResponseSchema } from '@repo/contracts';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { AppModule } from '../src/app.module.js';

// Supertest bodies are untrusted: each response is parsed with a strict schema built from the
// contracts, so a missing envelope, a changed payload, or an extra key fails the test.
const healthEnvelopeSchema = z.strictObject({
  data: z.strictObject(healthResponseSchema.shape),
});

const errorEnvelopeSchema = z.strictObject({
  error: z.strictObject({
    code: z.enum(ErrorCode),
    message: z.string(),
  }),
});

describe('Health (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    // Silence the request log. ConfigService reads the value when the module is created.
    vi.stubEnv('LOG_LEVEL', 'silent');

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
    vi.unstubAllEnvs();
  });

  it('GET /health returns the envelope with the contracts payload', async () => {
    const response = await request(app.getHttpServer()).get('/health').expect(200);
    const body = healthEnvelopeSchema.parse(response.body);

    expect(body.data.status).toBe('ok');
  });

  it('answers an unknown route with the ApiErrorResponse shape', async () => {
    const response = await request(app.getHttpServer()).get('/nope').expect(404);
    const body = errorEnvelopeSchema.parse(response.body);

    expect(body.error.code).toBe(ErrorCode.NOT_FOUND);
  });
});
