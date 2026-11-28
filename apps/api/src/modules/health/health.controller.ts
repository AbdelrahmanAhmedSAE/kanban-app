import { Controller, Get } from '@nestjs/common';
import type { HealthResponse } from '@repo/contracts';

@Controller('health')
export class HealthController {
  @Get()
  public check(): HealthResponse {
    return { status: 'ok' };
  }
}
