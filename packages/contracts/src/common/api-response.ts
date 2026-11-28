import type { ApiError } from './api-error.ts';
import type { PaginationMeta } from './pagination.ts';

// Hand-written object shapes, so they are interfaces
export interface ApiResponse<T> {
  data: T;
}

export interface ApiListResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface ApiErrorResponse {
  error: ApiError;
}
