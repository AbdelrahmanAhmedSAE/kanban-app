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

/** Field path -> error codes, for example { "title": ["too_small"] }. The web app writes the text. */
export type FieldErrors = Record<string, string[]>;

/** The single error body shape of the API. */
export interface ApiErrorResponse {
  statusCode: number;
  code: ErrorCode;
  details?: {
    fields?: FieldErrors;
  };
}
