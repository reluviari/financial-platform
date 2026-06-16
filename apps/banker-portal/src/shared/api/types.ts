export type RankedOffer = {
  offerId: string;
  institutionId: string;
  institutionName: string;
  institutionVaultRef?: string;
  ratePercent: number;
  monthlyPaymentAmount: number;
  termMonths: number;
  cetPercent?: number;
};

export type CustomerSummary = {
  id: string;
  name: string;
  type: string;
  document: string;
};

export type JourneyTimelineEntry = {
  id: string;
  at: string;
  label: string;
  detail: string;
  bus: 'http' | 'kafka' | 'rabbitmq';
  nodeId?: string;
};

export type ServiceHealth = {
  id: string;
  name: string;
  role: string;
  status: 'up' | 'down' | 'unknown';
  latencyMs?: number;
};

export type DemoInfraLinks = {
  rabbitmqManagement: string;
  kafkaUi: string;
};
