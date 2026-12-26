import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Inject,
  Logger,
} from '@nestjs/common';
import { ErrorCode, type ApiErrorResponse } from '@repo/contracts';
import type { Response } from 'express';
import { ValidationException } from '../exceptions/validation.exception.js';
import { ConfigService } from '@nestjs/config';

const CODE_BY_STATUS: Partial<Record<number, ErrorCode>> = {
  [HttpStatus.BAD_REQUEST]: ErrorCode.BAD_REQUEST,
  [HttpStatus.UNAUTHORIZED]: ErrorCode.UNAUTHORIZED,
  [HttpStatus.FORBIDDEN]: ErrorCode.FORBIDDEN,
  [HttpStatus.NOT_FOUND]: ErrorCode.NOT_FOUND,
  [HttpStatus.CONFLICT]: ErrorCode.CONFLICT,
};

function codeFor(status: number): ErrorCode {
  const code = CODE_BY_STATUS[status];
  if (code) return code;
  return status >= 500 ? ErrorCode.INTERNAL_ERROR : ErrorCode.BAD_REQUEST;
}

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  constructor(
    @Inject(ConfigService) private readonly configService: ConfigService,
  ) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();

    if (exception instanceof ValidationException) {
      response.status(HttpStatus.BAD_REQUEST).json({
        statusCode: HttpStatus.BAD_REQUEST,
        code: ErrorCode.VALIDATION_FAILED,
        details: { fields: exception.fields },
      } satisfies ApiErrorResponse);

      return;
    }

    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus();
      if (statusCode >= 500) this.logger.error(exception);

      response.status(statusCode).json({
        statusCode,
        code: codeFor(statusCode),
      } satisfies ApiErrorResponse);

      return;
    }

    // Unknown error: log the details, never send them to the client.
    this.logUnknown(exception);
    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      code: ErrorCode.INTERNAL_ERROR,
    } satisfies ApiErrorResponse);
  }

  private logUnknown(exception: unknown): void {
    const isDrizzleError =
      exception instanceof Error && exception.name === 'DrizzleQueryError';

    if (
      isDrizzleError &&
      this.configService.get('NODE_ENV', { infer: true }) === 'production'
    ) {
      // The message of a Drizzle error contains the query values (emails, password hashes).
      const cause = (
        exception as {
          cause?: { code?: string; constraint?: string; table?: string };
        }
      ).cause;
      this.logger.error('Database error', {
        code: cause?.code,
        constraint: cause?.constraint,
        table: cause?.table,
      });
      return;
    }

    this.logger.error(exception);
  }
}
