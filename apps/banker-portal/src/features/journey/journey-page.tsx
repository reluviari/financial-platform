import { FormEvent, useState } from 'react';
import { API_BASE, SEED_CUSTOMER_DOCUMENT } from '../../shared/api/config';
import type { CustomerSummary, RankedOffer } from '../../shared/api/types';
import { useAuth } from '../../shared/context/auth-context';
import { useJourneyTrace } from '../../shared/context/journey-trace-context';
import { timelineEntry } from '../../shared/journey/timeline-catalog';
import { Badge } from '../../shared/ui/badge';
import { Button } from '../../shared/ui/button';
import { Card, CardDescription, CardTitle } from '../../shared/ui/card';
import { Input, Label } from '../../shared/ui/input';
import { Spinner } from '../../shared/ui/spinner';
import { Stepper, type Step } from '../../shared/ui/stepper';
import { contractStatusLabel, proposalStatusLabel } from './status-labels';

const PLACEHOLDER_DOC = btoa('walking-skeleton-document');

const WIZARD_STEPS: Step[] = [
  { id: 'customer', label: 'Cliente' },
  { id: 'simulation', label: 'Simulação' },
  { id: 'offers', label: 'Ofertas' },
  { id: 'closing', label: 'Fechamento' },
];

export function JourneyPage() {
  const { bankerId, authHeaders, refreshCorrelationId } = useAuth();
  const { append, activateNode, reset: resetTrace } = useJourneyTrace();

  const [step, setStep] = useState('customer');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const [customer, setCustomer] = useState<CustomerSummary | null>(null);
  const [documentQuery, setDocumentQuery] = useState(SEED_CUSTOMER_DOCUMENT);

  const [simulationId, setSimulationId] = useState('');
  const [vehicleBrand, setVehicleBrand] = useState('Fiat');
  const [vehicleModel, setVehicleModel] = useState('Argo');
  const [requestedAmount, setRequestedAmount] = useState('80000');

  const [offers, setOffers] = useState<RankedOffer[]>([]);
  const [proposalStatus, setProposalStatus] = useState('');
  const [contractStatus, setContractStatus] = useState('');

  async function loadCustomer(e?: FormEvent) {
    e?.preventDefault();
    if (!bankerId) return;
    setLoading(true);
    setMessage('');
    try {
      activateNode('gateway');
      const res = await fetch(
        `${API_BASE}/api/v1/customers?bankerId=${bankerId}&document=${documentQuery}`,
        { headers: authHeaders() },
      );
      const data = await res.json();
      if (!res.ok || !data?.id) {
        throw new Error(
          'Cliente não encontrado. Execute npm run seed:portal ou ajuste o CPF.',
        );
      }
      setCustomer({
        id: data.id,
        name: data.name,
        type: data.type,
        document: data.document,
      });
      append(
        timelineEntry({
          label: 'Cliente carregado',
          detail: `${data.name} (${data.type})`,
          bus: 'http',
          nodeId: 'gateway',
        }),
      );
      setStep('simulation');
      setMessage(`Cliente ${data.name} selecionado.`);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }

  async function runSimulation(e: FormEvent) {
    e.preventDefault();
    if (!bankerId || !customer) return;
    refreshCorrelationId();
    resetTrace();
    activateNode('portal');
    setLoading(true);
    setOffers([]);
    setProposalStatus('');
    setContractStatus('');
    setMessage('Consultando instituições parceiras…');
    try {
      activateNode('gateway');
      activateNode('simulation');
      const simRes = await fetch(`${API_BASE}/api/v1/simulations`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          bankerId,
          customerId: customer.id,
          requestedAmount: Number(requestedAmount),
          desiredTermMonths: 48,
          vehicle: {
            brand: vehicleBrand,
            model: vehicleModel,
            year: 2023,
            assetValue: Number(requestedAmount) + 15000,
          },
        }),
      });
      const sim = await simRes.json();
      if (!simRes.ok) throw new Error(sim.message ?? 'Falha na simulação');
      setSimulationId(sim.id);
      append(
        timelineEntry({
          label: 'Simulação criada',
          detail: 'POST /simulations → credit-simulation-service',
          bus: 'http',
          nodeId: 'simulation',
        }),
      );
      append(
        timelineEntry({
          label: 'CreditSimulationCreated',
          detail: 'platform.credit-simulation.v1',
          bus: 'kafka',
          nodeId: 'kafka-sim',
        }),
      );
      activateNode('kafka-sim');
      activateNode('orchestrator');
      append(
        timelineEntry({
          label: 'RequestBankOffer',
          detail: 'Filas por instituição (vehicle-mock-a/b)',
          bus: 'rabbitmq',
          nodeId: 'rabbit-offer',
        }),
      );
      activateNode('rabbit-offer');
      activateNode('adapters');
      await new Promise((r) => setTimeout(r, 3500));
      activateNode('ranking');
      const rankRes = await fetch(`${API_BASE}/api/v1/rankings/${sim.id}`, {
        headers: authHeaders(),
      });
      const ranked = await rankRes.json();
      if (!rankRes.ok) throw new Error(ranked.message ?? 'Ofertas ainda não disponíveis');
      setOffers((ranked.offers ?? []) as RankedOffer[]);
      append(
        timelineEntry({
          label: 'Ofertas ranqueadas',
          detail: `${ranked.offers?.length ?? 0} oferta(s) — menor taxa`,
          bus: 'http',
          nodeId: 'ranking',
        }),
      );
      setStep('offers');
      setMessage(`${ranked.offers?.length ?? 0} oferta(s) disponíveis.`);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }

  async function chooseOffer(offer: RankedOffer) {
    if (!simulationId || !bankerId || !customer) return;
    setLoading(true);
    setStep('closing');
    setMessage('Formalizando proposta…');
    try {
      activateNode('proposal');
      const res = await fetch(`${API_BASE}/api/v1/proposals`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          simulationId,
          offerId: offer.offerId,
          bankerId,
          customerId: customer.id,
          institutionId: offer.institutionId,
          institutionVaultRef:
            offer.institutionVaultRef ??
            (offer.institutionName.includes('B')
              ? 'INSTITUTION_VEHICLE_MOCK_B_API_KEY'
              : 'INSTITUTION_VEHICLE_MOCK_A_API_KEY'),
          offerSnapshot: offer,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message ?? 'Falha ao criar proposta');
      for (const docType of ['RG', 'CNH'] as const) {
        await fetch(
          `${API_BASE}/api/v1/proposals/${data.id}/documents?bankerId=${bankerId}`,
          {
            method: 'POST',
            headers: authHeaders(),
            body: JSON.stringify({
              documentType: docType,
              fileName: `${docType.toLowerCase()}.pdf`,
              mimeType: 'application/pdf',
              sizeBytes: 1024,
              contentBase64: PLACEHOLDER_DOC,
            }),
          },
        );
      }
      append(
        timelineEntry({
          label: 'SubmitProposal',
          detail: 'platform.cmd.submit-proposal.vehicle-mock-*',
          bus: 'rabbitmq',
          nodeId: 'rabbit-proposal',
        }),
      );
      activateNode('rabbit-proposal');
      await fetch(`${API_BASE}/api/v1/proposals/${data.id}/submit?bankerId=${bankerId}`, {
        method: 'POST',
        headers: authHeaders(),
      });
      setMessage('Proposta enviada — aguardando análise do parceiro…');
      let approved = false;
      for (let i = 0; i < 20; i++) {
        await new Promise((r) => setTimeout(r, 1000));
        const poll = await fetch(
          `${API_BASE}/api/v1/proposals/${data.id}?bankerId=${bankerId}`,
          { headers: authHeaders() },
        );
        const final = await poll.json();
        setProposalStatus(proposalStatusLabel(final.status));
        if (final.status === 'APPROVED') {
          approved = true;
          append(
            timelineEntry({
              label: 'ProposalApproved',
              detail: 'platform.proposals.v1',
              bus: 'kafka',
              nodeId: 'contract',
            }),
          );
          activateNode('contract');
          break;
        }
      }
      if (!approved) {
        setMessage('Proposta ainda não aprovada — verifique os serviços.');
        return;
      }
      append(
        timelineEntry({
          label: 'RequestSignature',
          detail: 'platform.cmd.request-signature.mock',
          bus: 'rabbitmq',
          nodeId: 'rabbit-signature',
        }),
      );
      activateNode('rabbit-signature');
      activateNode('signature');
      for (let i = 0; i < 12; i++) {
        await new Promise((r) => setTimeout(r, 1000));
        const contractRes = await fetch(
          `${API_BASE}/api/v1/contracts/by-proposal/${data.id}?bankerId=${bankerId}`,
          { headers: authHeaders() },
        );
        if (contractRes.status === 404) continue;
        const contract = await contractRes.json();
        setContractStatus(contractStatusLabel(contract.status));
        if (contract.status === 'ACTIVE') {
          append(
            timelineEntry({
              label: 'ContractSigned / ACTIVE',
              detail: 'platform.contracts.v1',
              bus: 'kafka',
              nodeId: 'contract',
            }),
          );
          setMessage('Jornada concluída — contrato ativo.');
          return;
        }
      }
      setMessage('Contrato em processamento — confira a aba Arquitetura.');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Jornada — Financiamento de veículos</h2>
        <p className="mt-1 text-sm text-slate-600">
          Simule, compare ofertas e formalize proposta e contrato em um fluxo guiado.
        </p>
      </div>

      <Stepper steps={WIZARD_STEPS} currentId={step} />

      {step === 'customer' && (
        <Card>
          <CardTitle>Selecionar cliente</CardTitle>
          <CardDescription>Busca por CPF/CNPJ do cliente da sua carteira.</CardDescription>
          <form onSubmit={(e) => void loadCustomer(e)} className="mt-4 space-y-4">
            <div>
              <Label htmlFor="document">CPF/CNPJ</Label>
              <Input
                id="document"
                value={documentQuery}
                onChange={(e) => setDocumentQuery(e.target.value)}
              />
            </div>
            <Button type="submit" disabled={loading}>
              {loading ? <Spinner /> : 'Carregar cliente'}
            </Button>
          </form>
        </Card>
      )}

      {step === 'simulation' && customer && (
        <Card>
          <CardTitle>Simulação</CardTitle>
          <CardDescription>
            Cliente: <strong>{customer.name}</strong> ({customer.type})
          </CardDescription>
          <form onSubmit={(e) => void runSimulation(e)} className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="brand">Marca</Label>
              <Input id="brand" value={vehicleBrand} onChange={(e) => setVehicleBrand(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="model">Modelo</Label>
              <Input id="model" value={vehicleModel} onChange={(e) => setVehicleModel(e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="amount">Valor financiado (R$)</Label>
              <Input
                id="amount"
                type="number"
                value={requestedAmount}
                onChange={(e) => setRequestedAmount(e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" disabled={loading} className="w-full sm:w-auto">
                {loading ? <Spinner /> : 'Simular e buscar ofertas'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {step === 'offers' && offers.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {offers.map((o) => (
            <Card key={o.offerId}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <CardTitle>{o.institutionName}</CardTitle>
                  <CardDescription>
                    Taxa {o.ratePercent}% · {o.termMonths} meses
                  </CardDescription>
                </div>
                <Badge tone="info">Ranqueada</Badge>
              </div>
              <p className="mt-4 text-2xl font-bold text-slate-900">
                R$ {o.monthlyPaymentAmount.toLocaleString('pt-BR')}
                <span className="text-sm font-normal text-slate-500"> /mês</span>
              </p>
              <Button
                className="mt-4 w-full"
                disabled={loading}
                onClick={() => void chooseOffer(o)}
              >
                Escolher esta oferta
              </Button>
            </Card>
          ))}
        </div>
      )}

      {step === 'closing' && (
        <Card>
          <CardTitle>Fechamento</CardTitle>
          <div className="mt-4 flex flex-wrap gap-2">
            {proposalStatus && <Badge tone="warning">Proposta: {proposalStatus}</Badge>}
            {contractStatus && <Badge tone="success">Contrato: {contractStatus}</Badge>}
          </div>
        </Card>
      )}

      {message && (
        <p className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
          {loading && <Spinner className="mr-2 inline-block" />}
          {message}
        </p>
      )}
    </div>
  );
}
