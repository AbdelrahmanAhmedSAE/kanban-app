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
import { Module, StandardSchemaValidationPipe } from '@nestjs/common';
import { LoggerModule } from 'nestjs-pino';
import { HealthModule } from './modules/health/health.module.js';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_FILTER, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { GlobalExceptionsFilter } from './common/filters/global-exception.filter.js';
import { validationExceptionFactory } from './common/exceptions/validation-exception.factory.js';
import { ResponseInterceptor } from './common/interceptors/response.interceptor.js';
export class AppModule {
}
AppModule = _ts_decorate([
    Module({
        imports: [
            ConfigModule.forRoot({
                isGlobal: true,
                envFilePath: '.env'
            }),
            LoggerModule.forRootAsync({
                inject: [
                    ConfigService
                ],
                useFactory: (configService)=>({
                        pinoHttp: {
                            level: configService.get('LOG_LEVEL'),
                            // Never log a token or a cookie.
                            redact: [
                                'req.headers.authorization',
                                'req.headers.cookie',
                                'res.headers["set-cookie"]'
                            ]
                        }
                    })
            }),
            HealthModule
        ],
        providers: [
            {
                provide: APP_FILTER,
                useClass: GlobalExceptionsFilter
            },
            {
                provide: APP_INTERCEPTOR,
                useClass: ResponseInterceptor
            },
            {
                provide: APP_PIPE,
                useValue: new StandardSchemaValidationPipe({
                    exceptionFactory: validationExceptionFactory
                })
            }
        ]
    })
], AppModule);

//# sourceMappingURL=app.module.js.map