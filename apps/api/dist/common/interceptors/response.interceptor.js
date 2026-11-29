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
import { HttpStatus, Injectable } from '@nestjs/common';
import { map } from 'rxjs';
// A paginated list is recognized by its shape: `items` (array) and `meta` (object).
function isPaginated(value) {
    return typeof value === 'object' && value !== null && 'items' in value && Array.isArray(value.items) && 'meta' in value && typeof value.meta === 'object' && value.meta !== null;
}
export class ResponseInterceptor {
    intercept(context, next) {
        return next.handle().pipe(map((payload)=>{
            // An operation with no body answers 204, outside the envelope.
            if (payload === undefined) {
                context.switchToHttp().getResponse().status(HttpStatus.NO_CONTENT);
                return undefined;
            }
            if (isPaginated(payload)) {
                return {
                    data: payload.items,
                    meta: payload.meta
                };
            }
            return {
                data: payload
            };
        }));
    }
}
ResponseInterceptor = _ts_decorate([
    Injectable()
], ResponseInterceptor);

//# sourceMappingURL=response.interceptor.js.map