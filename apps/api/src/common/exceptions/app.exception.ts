import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  HttpException,
  HttpStatus,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';

import { ErrorCode } from '@repo/contracts';

// The only place where an ErrorCode is mapped to an HTTP status. Record<ErrorCode, ...>
// makes the compiler reject a new code that has no status here.
const STATUS_BY_CODE: Record<ErrorCode, HttpStatus> = {
  VALIDATION_FAILED: HttpStatus.BAD_REQUEST,
  UNAUTHENTICATED: HttpStatus.UNAUTHORIZED,
  FORBIDDEN: HttpStatus.FORBIDDEN,
  NOT_FOUND: HttpStatus.NOT_FOUND,
  CONFLICT: HttpStatus.CONFLICT,
  INTERNAL_ERROR: HttpStatus.INTERNAL_SERVER_ERROR,
};

// For logs and developers only. The frontend branches on `code` and never reads `message`.
const DEFAULT_MESSAGE_BY_CODE: Record<ErrorCode, string> = {
  VALIDATION_FAILED: 'Request validation failed.',
  UNAUTHENTICATED: 'Authentication is required.',
  FORBIDDEN: 'You do not have permission to perform this action.',
  NOT_FOUND: 'The requested resource was not found.',
  CONFLICT: 'The request conflicts with the current state of the resource.',
  INTERNAL_ERROR: 'An unexpected error occurred.',
};

export class AppException extends HttpException {
  constructor(
    readonly code: ErrorCode,
    readonly details?: Record<string, unknown>,
    message: string = DEFAULT_MESSAGE_BY_CODE[code],
  ) {
    super(message, STATUS_BY_CODE[code]);
  }

  public static from(exception: unknown): AppException {
    if (exception instanceof AppException) return exception;

    if (exception instanceof UnauthorizedException)
      return new AppException(ErrorCode.UNAUTHENTICATED);
    if (exception instanceof ForbiddenException) return new AppException(ErrorCode.FORBIDDEN);
    if (exception instanceof NotFoundException) return new AppException(ErrorCode.NOT_FOUND);
    if (exception instanceof ConflictException) return new AppException(ErrorCode.CONFLICT);
    if (exception instanceof BadRequestException)
      return new AppException(ErrorCode.VALIDATION_FAILED);
    return new AppException(ErrorCode.INTERNAL_ERROR);
  }
}
