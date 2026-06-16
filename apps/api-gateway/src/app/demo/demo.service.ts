import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';

export type ServiceHealthDto = {
  id: string;
  name: string;
  role: string;
  status: 'up' | 'down' | 'unknown';
  latencyMs?: number;
};

type ServiceDef = { id: string; name: string; role: string; envKey: string; fallback: string };

const SERVICE_DEFS: ServiceDef[] = [
  { id: 'identity', name: 'Identity', role: 'Auth / JWT', envKey: 'IDENTITY_SERVICE_URL', fallback: 'http://localhost:3001' },
  { id: 'banker', name: 'Banker', role: 'Originadores', envKey: 'BANKER_SERVICE_URL', fallback: 'http://localhost:3002' },
  { id: 'catalog', name: 'Product Catalog', role: 'Produtos', envKey: 'CATALOG_SERVICE_URL', fallback: 'http://localhost:3003' },
  { id: 'customer', name: 'Customer', role: 'Clientes', envKey: 'CUSTOMER_SERVICE_URL', fallback: 'http://localhost:3004' },
  { id: 'simulation', name: 'Credit Simulation', role: 'Simulações + outbox', envKey: 'CREDIT_SIMULATION_SERVICE_URL', fallback: 'http://localhost:3005' },
  { id: 'orchestrator', name: 'Offer Orchestrator', role: 'Kafka + Redis', envKey: 'OFFER_ORCHESTRATOR_SERVICE_URL', fallback: 'http://localhost:3006' },
  { id: 'ranking', name: 'Offer Ranking', role: 'Ranking', envKey: 'OFFER_RANKING_SERVICE_URL', fallback: 'http://localhost:3007' },
  { id: 'institution', name: 'Institution', role: 'Parceiros', envKey: 'INSTITUTION_SERVICE_URL', fallback: 'http://localhost:3008' },
  { id: 'adapter-a', name: 'Adapter Mock A', role: 'RabbitMQ consumer', envKey: 'BANK_ADAPTER_VEHICLE_MOCK_A_URL', fallback: 'http://localhost:3010' },
  { id: 'adapter-b', name: 'Adapter Mock B', role: 'RabbitMQ consumer', envKey: 'BANK_ADAPTER_VEHICLE_MOCK_B_URL', fallback: 'http://localhost:3011' },
  { id: 'proposal', name: 'Proposal', role: 'Propostas + outbox', envKey: 'PROPOSAL_SERVICE_URL', fallback: 'http://localhost:3012' },
  { id: 'contract', name: 'Contract', role: 'Contratos + outbox', envKey: 'CONTRACT_SERVICE_URL', fallback: 'http://localhost:3013' },
  { id: 'signature', name: 'Signature Mock', role: 'Assinatura mock', envKey: 'SIGNATURE_ADAPTER_MOCK_URL', fallback: 'http://localhost:3014' },
];

@Injectable()
export class DemoService {
  private readonly logger = new Logger(DemoService.name);

  constructor(private readonly http: HttpService) {}

  async healthMatrix(): Promise<ServiceHealthDto[]> {
    const checks = await Promise.all(SERVICE_DEFS.map((s) => this.checkOne(s)));
    const gatewayUp: ServiceHealthDto = {
      id: 'gateway',
      name: 'API Gateway',
      role: 'Entrada / proxy',
      status: 'up',
      latencyMs: 0,
    };
    return [gatewayUp, ...checks];
  }

  infraLinks(): { rabbitmqManagement: string; kafkaUi: string } {
    return {
      rabbitmqManagement:
        process.env['RABBITMQ_MANAGEMENT_PUBLIC_URL'] ?? 'http://localhost:15672',
      kafkaUi: process.env['KAFKA_UI_PUBLIC_URL'] ?? 'http://localhost:8088',
    };
  }

  private async checkOne(def: ServiceDef): Promise<ServiceHealthDto> {
    const base = (process.env[def.envKey] ?? def.fallback).replace(/\/$/, '');
    const started = Date.now();
    try {
      const res = await firstValueFrom(
        this.http.get(`${base}/healthz`, { timeout: 2000, validateStatus: () => true }),
      );
      const up = res.status >= 200 && res.status < 300;
      return {
        id: def.id,
        name: def.name,
        role: def.role,
        status: up ? 'up' : 'down',
        latencyMs: Date.now() - started,
      };
    } catch (err) {
      this.logger.debug(`Health check failed for ${def.id}: ${String(err)}`);
      return {
        id: def.id,
        name: def.name,
        role: def.role,
        status: 'down',
        latencyMs: Date.now() - started,
      };
    }
  }
}
