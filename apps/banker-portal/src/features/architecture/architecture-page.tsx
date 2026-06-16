import { useCallback, useEffect, useState } from 'react';
import { API_BASE } from '../../shared/api/config';
import type { DemoInfraLinks, ServiceHealth } from '../../shared/api/types';
import { useAuth } from '../../shared/context/auth-context';
import { useJourneyTrace } from '../../shared/context/journey-trace-context';
import { JOURNEY_NODES } from '../../shared/journey/timeline-catalog';
import { Badge } from '../../shared/ui/badge';
import { Button } from '../../shared/ui/button';
import { Card, CardDescription, CardTitle } from '../../shared/ui/card';
import { cn } from '../../shared/lib/cn';

export function ArchitecturePage() {
  const { authHeaders } = useAuth();
  const { timeline, activeNodes } = useJourneyTrace();
  const [services, setServices] = useState<ServiceHealth[]>([]);
  const [infra, setInfra] = useState<DemoInfraLinks | null>(null);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    try {
      const [healthRes, infraRes] = await Promise.all([
        fetch(`${API_BASE}/api/v1/demo/health-matrix`, { headers: authHeaders() }),
        fetch(`${API_BASE}/api/v1/demo/infra-links`, { headers: authHeaders() }),
      ]);
      const health = (await healthRes.json()) as { services?: ServiceHealth[]; message?: string };
      const links = (await infraRes.json()) as DemoInfraLinks;
      if (!healthRes.ok) throw new Error(health.message ?? 'Health matrix failed');
      setServices(health.services ?? []);
      setInfra(links);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }, [authHeaders]);

  useEffect(() => {
    void refresh();
    const id = setInterval(() => void refresh(), 5000);
    return () => clearInterval(id);
  }, [refresh]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Arquitetura ao vivo</h2>
          <p className="mt-1 text-sm text-slate-600">
            Microsserviços, Kafka (eventos) e RabbitMQ (comandos) — visão para demo executiva.
          </p>
        </div>
        <Button variant="outline" onClick={() => void refresh()}>
          Atualizar
        </Button>
      </div>

      {error && (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">{error}</p>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardTitle>Microsserviços</CardTitle>
          <CardDescription>Health check via API Gateway (atualiza a cada 5s)</CardDescription>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {services.map((s) => (
              <li
                key={s.id}
                className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-sm"
              >
                <div>
                  <p className="font-medium text-slate-900">{s.name}</p>
                  <p className="text-xs text-slate-500">{s.role}</p>
                </div>
                <span
                  className={cn(
                    'h-2.5 w-2.5 rounded-full',
                    s.status === 'up' && 'bg-emerald-500',
                    s.status === 'down' && 'bg-red-500',
                    s.status === 'unknown' && 'bg-slate-300',
                  )}
                  title={s.status}
                />
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <CardTitle>Infraestrutura de mensageria</CardTitle>
          <CardDescription>Acesso às consoles locais (Docker Compose)</CardDescription>
          <div className="mt-4 flex flex-col gap-2">
            {infra && (
              <>
                <a
                  href={infra.rabbitmqManagement}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border border-orange-200 bg-orange-50 px-4 py-3 text-sm font-medium text-orange-900 hover:bg-orange-100"
                >
                  RabbitMQ Management — filas e comandos
                </a>
                <a
                  href={infra.kafkaUi}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border border-violet-200 bg-violet-50 px-4 py-3 text-sm font-medium text-violet-900 hover:bg-violet-100"
                >
                  Kafka UI — tópicos e eventos de domínio
                </a>
              </>
            )}
          </div>
          <div className="mt-4 grid gap-2 text-xs text-slate-600 sm:grid-cols-2">
            <div className="rounded-lg bg-violet-50 p-3">
              <strong className="text-violet-900">Kafka</strong>
              <p className="mt-1">Fatos: CreditSimulationCreated, ProposalApproved, ContractSigned</p>
            </div>
            <div className="rounded-lg bg-orange-50 p-3">
              <strong className="text-orange-900">RabbitMQ</strong>
              <p className="mt-1">Comandos: RequestBankOffer, SubmitProposal, RequestSignature</p>
            </div>
          </div>
        </Card>
      </div>

      <Card>
        <CardTitle>Mapa da jornada (última execução)</CardTitle>
        <CardDescription>Nós acendem conforme você avança na aba Jornada</CardDescription>
        <div className="mt-4 flex flex-wrap gap-2">
          {JOURNEY_NODES.map((n) => (
            <span
              key={n.id}
              className={cn(
                'rounded-full px-3 py-1 text-xs font-medium',
                activeNodes.has(n.id)
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-500',
              )}
            >
              {n.label}
            </span>
          ))}
        </div>
        {timeline.length > 0 && (
          <ol className="mt-4 space-y-2 border-t border-slate-100 pt-4">
            {timeline.map((t) => (
              <li key={t.id} className="flex flex-wrap items-start gap-2 text-sm">
                <Badge tone={t.bus === 'kafka' ? 'kafka' : t.bus === 'rabbitmq' ? 'rabbit' : 'neutral'}>
                  {t.bus === 'kafka' ? 'Kafka' : t.bus === 'rabbitmq' ? 'RabbitMQ' : 'HTTP'}
                </Badge>
                <span className="font-medium text-slate-900">{t.label}</span>
                <span className="text-slate-500">{t.detail}</span>
              </li>
            ))}
          </ol>
        )}
      </Card>
    </div>
  );
}
