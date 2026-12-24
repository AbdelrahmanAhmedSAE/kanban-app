/**
 * Error codes returned by the API. The web app imports the same constants,
 * so a code is never retyped as a string by hand.
 */
export const ErrorCode = {
  BAD_REQUEST: 'BAD_REQUEST',
  VALIDATION_FAILED: 'VALIDATION_FAILED',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
} as const;

export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];

/** The single error body shape of the API. */
export interface ApiErrorResponse {
  statusCode: number;
  code: ErrorCode;
  details?: {
    fields?: Record<string, string[]>;
  };
}
