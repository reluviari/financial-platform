import { Body, Controller, Post } from '@nestjs/common';
import { OffersService } from './offers.service';

@Controller('api/v1/offers')
export class OffersController {
  constructor(private readonly offers: OffersService) {}

  @Post('request')
  async request(@Body() body: Record<string, unknown>) {
    const result = await this.offers.requestOffer(body as Parameters<OffersService['requestOffer']>[0]);
    if (!result) {
      return { status: 'no_offer', offer: null };
    }
    return { status: 'ok', offer: result.offer };
  }
}
