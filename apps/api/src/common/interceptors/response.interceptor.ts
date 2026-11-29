import {
  HttpStatus,
  Injectable,
  type CallHandler,
  type ExecutionContext,
  type NestInterceptor,
} from '@nestjs/common';
import type { ApiListResponse, ApiResponse, Paginated } from '@repo/contracts';
import type { Response } from 'express';
import { map, type Observable } from 'rxjs';

type AnyResponse = ApiResponse<unknown> | ApiListResponse<unknown> | undefined;

// A paginated list is recognized by its shape: `items` (array) and `meta` (object).
function isPaginated(value: unknown): value is Paginated<unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    'items' in value &&
    Array.isArray(value.items) &&
    'meta' in value &&
    typeof value.meta === 'object' &&
    value.meta !== null
  );
}

@Injectable()
export class ResponseInterceptor implements NestInterceptor<unknown, AnyResponse> {
  public intercept(context: ExecutionContext, next: CallHandler): Observable<AnyResponse> {
    return next.handle().pipe(
      map((payload: unknown): AnyResponse => {
        // An operation with no body answers 204, outside the envelope.
        if (payload === undefined) {
          context.switchToHttp().getResponse<Response>().status(HttpStatus.NO_CONTENT);
          return undefined;
        }

        if (isPaginated(payload)) {
          return { data: payload.items, meta: payload.meta } satisfies ApiListResponse<unknown>;
        }

        return { data: payload } satisfies ApiResponse<unknown>;
      }),
    );
  }
}
