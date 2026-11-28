import type { ErrorCode } from './error-code.js';

// Hand-written object shape, so it is an interface (CONVENTIONS.md 1.2).
// The frontend branches on code only; message is for logs and developers.
export interface ApiError {
  code: ErrorCode;
  message: string;
  details?: Record<string, unknown>;
}
