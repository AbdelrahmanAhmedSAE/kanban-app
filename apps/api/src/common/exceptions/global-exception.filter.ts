import { Catch, HttpStatus, type ArgumentsHost, type ExceptionFilter } from '@nestjs/common';
import type { Response } from 'express';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { AppException } from '../exceptions/app.exception.js';
import type { ApiErrorResponse } from '@repo/contracts';

@Catch()
export class GlobalExceptionsFilter implements ExceptionFilter {
  constructor(
    @InjectPinoLogger(GlobalExceptionsFilter.name)
    private readonly logger: PinoLogger,
  ) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const appException = AppException.from(exception);
    const status = appException.getStatus();

    // 5xx only, with the original error and its stack. Expected 4xx are normal flow.
    if (status >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error({ err: exception }, 'Unhandled exception');
    }

    const { code, details, message } = appException;
    const body: ApiErrorResponse = {
      error: details === undefined ? { code, message } : { code, message, details },
    };

    host.switchToHttp().getResponse<Response>().status(status).json(body);
  }
}
