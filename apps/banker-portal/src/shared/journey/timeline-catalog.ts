import type { JourneyTimelineEntry } from '../api/types';

let seq = 0;

export function timelineEntry(
  partial: Omit<JourneyTimelineEntry, 'id' | 'at'> & { at?: string },
): JourneyTimelineEntry {
  seq += 1;
  return {
    id: `tl-${seq}`,
    at: partial.at ?? new Date().toISOString(),
    label: partial.label,
    detail: partial.detail,
    bus: partial.bus,
    nodeId: partial.nodeId,
  };
}

export const JOURNEY_NODES = [
  { id: 'portal', label: 'Portal' },
  { id: 'gateway', label: 'API Gateway' },
  { id: 'simulation', label: 'Credit Simulation' },
  { id: 'kafka-sim', label: 'Kafka' },
  { id: 'orchestrator', label: 'Orchestrator' },
  { id: 'rabbit-offer', label: 'RabbitMQ' },
  { id: 'adapters', label: 'Bank Adapters' },
  { id: 'ranking', label: 'Offer Ranking' },
  { id: 'proposal', label: 'Proposal' },
  { id: 'rabbit-proposal', label: 'RabbitMQ' },
  { id: 'contract', label: 'Contract' },
  { id: 'rabbit-signature', label: 'RabbitMQ' },
  { id: 'signature', label: 'Signature Mock' },
] as const;
