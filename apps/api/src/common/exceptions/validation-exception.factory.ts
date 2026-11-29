import { ErrorCode } from '@repo/contracts';
import { AppException } from './app.exception.js';

// Structural shape of the issues that StandardSchemaValidationPipe passes to exceptionFactory.
interface ValidationIssue {
  readonly message: string;
  readonly path?: ReadonlyArray<PropertyKey | { readonly key: PropertyKey }> | undefined;
}

// Groups messages by field path, e.g. { 'items.0.name': ['Too small'] }.
// An issue with no path (for example a body that is not an object) goes under "root".
export function validationExceptionFactory(issues: ReadonlyArray<ValidationIssue>): AppException {
  const fields: Record<string, string[]> = {};

  for (const issue of issues) {
    const path = (issue.path ?? [])
      .map((segment) => String(typeof segment === 'object' ? segment.key : segment))
      .join('.');
    (fields[path === '' ? 'root' : path] ??= []).push(issue.message);
  }

  return new AppException(ErrorCode.VALIDATION_FAILED, { fields });
}
