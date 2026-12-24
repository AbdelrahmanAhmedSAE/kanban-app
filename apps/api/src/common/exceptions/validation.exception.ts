import { HttpException, HttpStatus } from '@nestjs/common';
import type { FieldErrors } from '@repo/contracts';

/** Thrown by the validation pipe; the global filter turns it into VALIDATION_FAILED. */
export class ValidationException extends HttpException {
  readonly fields: FieldErrors;

  constructor(fields: FieldErrors) {
    super('Validation failed', HttpStatus.BAD_REQUEST);
    this.fields = fields;
  }
}

// Structural copy of a Standard Schema issue. Zod adds a `code` property to it.
interface Issue {
  readonly message: string;
  readonly path?: ReadonlyArray<PropertyKey | { readonly key: PropertyKey }>;
  readonly code?: unknown;
}

/** Key used for an issue that belongs to the body itself, not to a field. */
const ROOT_KEY = '$';

function keyOf(path: Issue['path']): string {
  if (!path || path.length === 0) return ROOT_KEY;
  return path
    .map((segment) =>
      String(typeof segment === 'object' ? segment.key : segment),
    )
    .join('.');
}

export function validationExceptionFactory(
  issues: readonly Issue[],
): ValidationException {
  const fields: FieldErrors = {};
  for (const issue of issues) {
    const key = keyOf(issue.path);
    const code = typeof issue.code === 'string' ? issue.code : 'invalid';
    (fields[key] ??= []).push(code);
  }
  return new ValidationException(fields);
}
