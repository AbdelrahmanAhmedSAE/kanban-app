import { Injectable } from '@nestjs/common';
import type { HealthResponse } from '@repo/contracts';

@Injectable()
export class AppService {
  getHello(): HealthResponse {
    return { status: 'ok' };
  }
}
