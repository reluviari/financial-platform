import { Body, Controller, Get, NotFoundException, Param, Post } from '@nestjs/common';
import { RankingsService } from './rankings.service';

@Controller('api/v1')
export class RankingsController {
  constructor(private readonly rankings: RankingsService) {}

  @Post('offers/ingest')
  async ingest(@Body() body: { simulationId: string; offer: Record<string, unknown> }) {
    await this.rankings.ingest(body.simulationId, body.offer);
    return { status: 'ingested' };
  }

  @Get('rankings/:simulationId')
  async ranked(@Param('simulationId') simulationId: string) {
    const offers = await this.rankings.getRanked(simulationId);
    if (offers.length === 0) {
      throw new NotFoundException('No offers ranked yet for this simulation');
    }
    return { simulationId, offers, sortedBy: 'lowest_rate' };
  }
}
