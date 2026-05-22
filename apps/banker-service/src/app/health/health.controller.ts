import { Controller, Get } from '@nestjs/common';

@Controller()
export class HealthController {
  @Get('/healthz')
  healthz(): { status: 'ok'; service: string; uptimeSeconds: number } {
    return {
      status: 'ok',
      service: process.env.SERVICE_NAME ?? 'unknown',
      uptimeSeconds: Math.round(process.uptime()),
    };
  }

  @Get('/readyz')
  readyz(): { status: 'ready' } {
    return { status: 'ready' };
  }
}
