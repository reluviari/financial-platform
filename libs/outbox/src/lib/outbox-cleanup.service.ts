import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { OutboxService } from './outbox.service';

/** ADR-0025: delete published outbox rows older than 7 days in batches of 1000. */
@Injectable()
export class OutboxCleanupService {
  private readonly logger = new Logger(OutboxCleanupService.name);
  private readonly retentionDays = Number(process.env['OUTBOX_RETENTION_DAYS'] ?? 7);
  private readonly batchSize = Number(process.env['OUTBOX_CLEANUP_BATCH'] ?? 1000);

  constructor(private readonly outbox: OutboxService) {}

  @Cron(CronExpression.EVERY_DAY_AT_3AM)
  async cleanupPublished(): Promise<void> {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - this.retentionDays);
    const removed = await this.outbox.deletePublishedOlderThan(cutoff, this.batchSize);
    if (removed > 0) {
      this.logger.log(`Outbox cleanup removed ${removed} published rows older than ${this.retentionDays}d`);
    }
  }
}
