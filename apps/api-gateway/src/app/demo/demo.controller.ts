import { Controller, Get } from '@nestjs/common';
import { DemoService } from './demo.service';

@Controller('api/v1/demo')
export class DemoController {
  constructor(private readonly demo: DemoService) {}

  @Get('health-matrix')
  async healthMatrix() {
    const services = await this.demo.healthMatrix();
    return { services, checkedAt: new Date().toISOString() };
  }

  @Get('infra-links')
  infraLinks() {
    return this.demo.infraLinks();
  }
}
