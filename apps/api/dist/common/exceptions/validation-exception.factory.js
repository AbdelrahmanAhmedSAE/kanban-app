import { ErrorCode } from '@repo/contracts';
import { AppException } from './app.exception.js';
// Groups messages by field path, e.g. { 'items.0.name': ['Too small'] }.
// An issue with no path (for example a body that is not an object) goes under "root".
export function validationExceptionFactory(issues) {
    const fields = {};
    for (const issue of issues){
        const path = (issue.path ?? []).map((segment)=>String(typeof segment === 'object' ? segment.key : segment)).join('.');
        (fields[path === '' ? 'root' : path] ??= []).push(issue.message);
    }
    return new AppException(ErrorCode.VALIDATION_FAILED, {
        fields
    });
}

//# sourceMappingURL=validation-exception.factory.js.map