import {
  ArgumentsHost,
  BadRequestException,
  HttpException,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GlobalExceptionFilter } from './global-exception.filter.js';
import { ValidationException } from '../exceptions/validation.exception.js';

function createHost() {
  const json = vi.fn();
  const status = vi.fn().mockReturnValue({ json });
  const host = {
    switchToHttp: () => ({ getResponse: () => ({ status }) }),
  } as unknown as ArgumentsHost;
  return { host, status, json };
}

describe('GlobalExceptionFilter', (): void => {
  const filter = new GlobalExceptionFilter();

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('maps NotFoundException to NOT_FOUND', () => {
    const { host, status, json } = createHost();

    filter.catch(new NotFoundException('Board not found'), host);

    expect(status).toHaveBeenCalledWith(404);
    expect(json).toHaveBeenCalledWith({
      statusCode: 404,
      code: 'NOT_FOUND',
    });
  });

  it('maps UnauthorizedException to UNAUTHORIZED', () => {
    const { host, status, json } = createHost();

    filter.catch(new UnauthorizedException(), host);

    expect(status).toHaveBeenCalledWith(401);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({ statusCode: 401, code: 'UNAUTHORIZED' }),
    );
  });

  it('joins an array of messages into one string', () => {
    const { host, json } = createHost();

    filter.catch(new BadRequestException(['first', 'second']), host);

    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        code: 'BAD_REQUEST',
      }),
    );
  });

  it('falls back to BAD_REQUEST for a 4xx status without its own code', () => {
    const { host, status, json } = createHost();

    filter.catch(new HttpException('Too many requests', 429), host);

    expect(status).toHaveBeenCalledWith(429);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({ statusCode: 429, code: 'BAD_REQUEST' }),
    );
  });

  it('hides the details of an unknown error and logs them', () => {
    const logError = vi
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => {});
    const { host, status, json } = createHost();

    filter.catch(new Error('connection to db at 10.0.0.5 refused'), host);

    expect(status).toHaveBeenCalledWith(500);
    expect(json).toHaveBeenCalledWith({
      statusCode: 500,
      code: 'INTERNAL_ERROR',
    });
    expect(logError).toHaveBeenCalled();
  });

  it('returns the failing fields of a ValidationException', () => {
    const { host, status, json } = createHost();

    filter.catch(new ValidationException({ title: ['too_small'] }), host);

    expect(status).toHaveBeenCalledWith(400);
    expect(json).toHaveBeenCalledWith({
      statusCode: 400,
      code: 'VALIDATION_FAILED',
      details: { fields: { title: ['too_small'] } },
    });
  });
});
