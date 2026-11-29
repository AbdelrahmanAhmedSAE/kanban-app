import {
  Body,
  Controller,
  Get,
  Post,
  StandardSchemaValidationPipe,
  UnauthorizedException,
  type INestApplication,
} from '@nestjs/common';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { ErrorCode } from '@repo/contracts';
import { getLoggerToken } from 'nestjs-pino';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { AppException } from '../exceptions/app.exception.js';
import { validationExceptionFactory } from '../exceptions/validation-exception.factory.js';
import { GlobalExceptionsFilter } from './global-exception.filter.js';

// Supertest bodies are untrusted, so each response is parsed instead of cast. The strict
// schema also catches any drift in the error shape.
const errorResponseSchema = z.strictObject({
  error: z.strictObject({
    code: z.enum(ErrorCode),
    message: z.string(),
    details: z.record(z.string(), z.unknown()).optional(),
  }),
});

const fieldsSchema = z.record(z.string(), z.array(z.string()));

const bodySchema = z.object({
  title: z.string().min(1),
  tags: z.array(z.string()).optional(),
});

const unknownError = new Error('secret database password');

@Controller('test')
class TestController {
  @Get('app-exception')
  appException(): never {
    throw new AppException(ErrorCode.NOT_FOUND, { studentId: 's1' });
  }

  @Get('unauthorized')
  unauthorized(): never {
    throw new UnauthorizedException('token expired');
  }

  @Get('unknown')
  unknown(): never {
    throw unknownError;
  }

  @Post('validate')
  validate(
    @Body({ schema: bodySchema }) body: z.infer<typeof bodySchema>,
  ): z.infer<typeof bodySchema> {
    return body;
  }
}

describe('GlobalExceptionsFilter', () => {
  const logger = { error: vi.fn() };
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [TestController],
      providers: [
        { provide: APP_FILTER, useClass: GlobalExceptionsFilter },
        {
          provide: APP_PIPE,
          useValue: new StandardSchemaValidationPipe({
            exceptionFactory: validationExceptionFactory,
          }),
        },
        { provide: getLoggerToken(GlobalExceptionsFilter.name), useValue: logger },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  beforeEach(() => {
    logger.error.mockClear();
  });

  afterAll(async () => {
    await app.close();
  });

  it('converts an AppException, keeping its code and details', async () => {
    const response = await request(app.getHttpServer()).get('/test/app-exception').expect(404);
    const body = errorResponseSchema.parse(response.body);

    expect(body).toEqual({
      error: {
        code: ErrorCode.NOT_FOUND,
        message: expect.any(String),
        details: { studentId: 's1' },
      },
    });
    expect(logger.error).not.toHaveBeenCalled();
  });

  it('converts a framework HttpException without forwarding its message', async () => {
    const response = await request(app.getHttpServer()).get('/test/unauthorized').expect(401);
    const body = errorResponseSchema.parse(response.body);

    expect(body.error.code).toBe(ErrorCode.UNAUTHENTICATED);
    expect(JSON.stringify(body)).not.toContain('token expired');
    expect(logger.error).not.toHaveBeenCalled();
  });

  it('converts an unknown route to NOT_FOUND', async () => {
    const response = await request(app.getHttpServer()).get('/test/nope').expect(404);

    expect(errorResponseSchema.parse(response.body).error.code).toBe(ErrorCode.NOT_FOUND);
  });

  it('hides an unknown error from the client and logs it with its stack', async () => {
    const response = await request(app.getHttpServer()).get('/test/unknown').expect(500);
    const body = errorResponseSchema.parse(response.body);

    expect(body.error.code).toBe(ErrorCode.INTERNAL_ERROR);
    expect(body.error.details).toBeUndefined();
    expect(JSON.stringify(body)).not.toContain('secret');
    expect(JSON.stringify(body)).not.toContain('stack');
    expect(logger.error).toHaveBeenCalledTimes(1);
    expect(logger.error).toHaveBeenCalledWith({ err: unknownError }, expect.any(String));
  });

  it('turns schema failures into VALIDATION_FAILED with messages grouped by field path', async () => {
    const response = await request(app.getHttpServer())
      .post('/test/validate')
      .send({ title: '', tags: [1] })
      .expect(400);
    const body = errorResponseSchema.parse(response.body);
    const fields = fieldsSchema.parse(body.error.details?.fields);

    expect(body.error.code).toBe(ErrorCode.VALIDATION_FAILED);
    expect(Object.keys(fields).sort()).toEqual(['tags.0', 'title']);
    expect(fields['title']?.length).toBeGreaterThan(0);
    expect(logger.error).not.toHaveBeenCalled();
  });

  it('puts an issue with no path under "root"', async () => {
    const response = await request(app.getHttpServer()).post('/test/validate').send([]).expect(400);
    const body = errorResponseSchema.parse(response.body);

    expect(Object.keys(fieldsSchema.parse(body.error.details?.fields))).toEqual(['root']);
  });

  it('passes a valid body through to the handler', async () => {
    const response = await request(app.getHttpServer())
      .post('/test/validate')
      .send({ title: 'Ship it', extra: 'stripped' })
      .expect(201);

    expect(response.body).toEqual({ title: 'Ship it' });
  });

  it('converts a malformed JSON body to VALIDATION_FAILED', async () => {
    const response = await request(app.getHttpServer())
      .post('/test/validate')
      .set('Content-Type', 'application/json')
      .send('{bad')
      .expect(400);

    expect(errorResponseSchema.parse(response.body).error.code).toBe(ErrorCode.VALIDATION_FAILED);
    expect(logger.error).not.toHaveBeenCalled();
  });
});
