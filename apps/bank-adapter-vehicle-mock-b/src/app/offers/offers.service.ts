import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class OffersService {
  private readonly logger = new Logger(OffersService.name);
  private readonly upstream =
    process.env['UPSTREAM_URL'] ?? process.env['WIREMOCK_VEHICLE_MOCK_B_URL'] ?? 'http://localhost:9102';
  private readonly institutionId = 'vehicle-mock-b';
  private readonly institutionName = 'BancoVeicB';

  async requestOffer(payload: {
    simulationId: string;
    institutionId?: string;
    requestedAmount: number;
    desiredTermMonths: number;
    vehicle: Record<string, unknown>;
  }): Promise<{ offer: Record<string, unknown> } | null> {
    try {
      const { data, status } = await axios.post(
        `${this.upstream}/api/v1/vehicle/simulate`,
        payload,
        { timeout: 5000, validateStatus: () => true },
      );
      if (status < 200 || status >= 300) {
        this.logger.warn(`WireMock B returned ${status}`);
        return null;
      }
      const raw = data?.offers?.[0];
      if (!raw) return null;
      return {
        offer: {
          offerId: raw.offerId ?? `b-${payload.simulationId}`,
          simulationId: payload.simulationId,
          institutionId: this.institutionId,
          institutionName: data.institutionName ?? this.institutionName,
          ratePercent: raw.ratePercent,
          cetPercent: raw.cetPercent,
          termMonths: raw.termMonths ?? payload.desiredTermMonths,
          monthlyPaymentAmount: raw.monthlyPaymentAmount,
          bankerCommissionPercent: raw.bankerCommissionPercent ?? 1.25,
          expiresAt: raw.expiresAt ?? new Date(Date.now() + 3600000).toISOString(),
        },
      };
    } catch (err) {
      this.logger.warn(`Adapter B upstream error: ${String(err)}`);
      return null;
    }
  }
}
