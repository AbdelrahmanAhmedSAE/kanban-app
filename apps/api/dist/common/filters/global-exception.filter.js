function _ts_decorate(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") {
        r = Reflect.decorate(decorators, target, key, desc);
    } else {
        for(var i = decorators.length - 1; i >= 0; i--){
            if (d = decorators[i]) {
                r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
            }
        }
    }
    return c > 3 && r && Object.defineProperty(target, key, r), r;
}
function _ts_metadata(metadataKey, metadataValue) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") {
        return Reflect.metadata(metadataKey, metadataValue);
    }
}
function _ts_param(paramIndex, decorator) {
    return function(target, key) {
        decorator(target, key, paramIndex);
    };
}
import { Catch, HttpStatus } from '@nestjs/common';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { AppException } from '../exceptions/app.exception.js';
export class GlobalExceptionsFilter {
    constructor(logger){
        this.logger = logger;
    }
    catch(exception, host) {
        const appException = AppException.from(exception);
        const status = appException.getStatus();
        // 5xx only, with the original error and its stack. Expected 4xx are normal flow.
        if (status >= HttpStatus.INTERNAL_SERVER_ERROR) {
            this.logger.error({
                err: exception
            }, 'Unhandled exception');
        }
        const { code, details, message } = appException;
        const body = {
            error: details === undefined ? {
                code,
                message
            } : {
                code,
                message,
                details
            }
        };
        host.switchToHttp().getResponse().status(status).json(body);
    }
}
GlobalExceptionsFilter = _ts_decorate([
    Catch(),
    _ts_param(0, InjectPinoLogger(GlobalExceptionsFilter.name)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof PinoLogger === "undefined" ? Object : PinoLogger
    ])
], GlobalExceptionsFilter);

//# sourceMappingURL=global-exception.filter.js.map