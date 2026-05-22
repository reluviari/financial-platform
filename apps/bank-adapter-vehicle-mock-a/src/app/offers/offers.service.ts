import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class OffersService {
  private readonly logger = new Logger(OffersService.name);
  private readonly upstream =
    process.env['UPSTREAM_URL'] ?? process.env['WIREMOCK_VEHICLE_MOCK_A_URL'] ?? 'http://localhost:9101';
  private readonly institutionId = 'vehicle-mock-a';
  private readonly institutionName = 'BancoVeicA';
  private readonly vaultRef =
    process.env['INSTITUTION_VAULT_REF'] ?? 'INSTITUTION_VEHICLE_MOCK_A_API_KEY';

  async requestOffer(payload: {
    simulationId: string;
    institutionId?: string;
    requestedAmount: number;
    desiredTermMonths: number;
    vehicle: Record<string, unknown>;
    timeoutMs?: number;
  }): Promise<{ offer: Record<string, unknown> } | null> {
    const timeout = payload.timeoutMs ?? 5000;
    try {
      const { data, status } = await axios.post(
        `${this.upstream}/api/v1/vehicle/simulate`,
        payload,
        { timeout, validateStatus: () => true },
      );
      if (status < 200 || status >= 300) {
        this.logger.warn(`WireMock A returned ${status}`);
        return null;
      }
      const raw = data?.offers?.[0];
      if (!raw) return null;
      return {
        offer: {
          offerId: raw.offerId ?? `a-${payload.simulationId}`,
          simulationId: payload.simulationId,
          institutionId: payload.institutionId ?? this.institutionId,
          institutionName: data.institutionName ?? this.institutionName,
          ratePercent: raw.ratePercent,
          cetPercent: raw.cetPercent,
          termMonths: raw.termMonths ?? payload.desiredTermMonths,
          monthlyPaymentAmount: raw.monthlyPaymentAmount,
          bankerCommissionPercent: raw.bankerCommissionPercent ?? 1.25,
          expiresAt: raw.expiresAt ?? new Date(Date.now() + 3600000).toISOString(),
          institutionVaultRef: this.vaultRef,
        },
      };
    } catch (err) {
      this.logger.warn(`Adapter A upstream error: ${String(err)}`);
      return null;
    }
  }
}
