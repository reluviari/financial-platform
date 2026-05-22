import { FormEvent, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000';

type RankedOffer = {
  institutionName: string;
  ratePercent: number;
  monthlyPaymentAmount: number;
  termMonths: number;
};

export function App() {
  const [email, setEmail] = useState('admin@platform.com');
  const [password, setPassword] = useState('password123');
  const [token, setToken] = useState<string | null>(null);
  const [bankerId, setBankerId] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [simulationId, setSimulationId] = useState('');
  const [offers, setOffers] = useState<RankedOffer[]>([]);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const headers = (): HeadersInit => ({
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    'x-correlation-id': crypto.randomUUID(),
  });

  async function login(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setStatus('');
    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/login`, {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message ?? 'Login failed');
      setToken(data.accessToken);
      setBankerId(data.bankerId);
      setStatus('Login OK');
    } catch (err) {
      setStatus(String(err));
    } finally {
      setLoading(false);
    }
  }

  async function runSimulation(e: FormEvent) {
    e.preventDefault();
    if (!bankerId || !customerId) {
      setStatus('Informe bankerId e customerId (use npm run seed:phase1)');
      return;
    }
    setLoading(true);
    setOffers([]);
    setStatus('Criando simulação...');
    try {
      const simRes = await fetch(`${API_BASE}/api/v1/simulations`, {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify({
          bankerId,
          customerId,
          requestedAmount: 80000,
          desiredTermMonths: 48,
          vehicle: { brand: 'Fiat', model: 'Argo', year: 2023, assetValue: 95000 },
        }),
      });
      const sim = await simRes.json();
      if (!simRes.ok) throw new Error(sim.message ?? 'Simulation failed');
      setSimulationId(sim.id);
      setStatus(`Simulação ${sim.id} — aguardando ofertas...`);
      await new Promise((r) => setTimeout(r, 2500));
      const rankRes = await fetch(`${API_BASE}/api/v1/rankings/${sim.id}`, {
        headers: headers(),
      });
      const ranked = await rankRes.json();
      if (!rankRes.ok) throw new Error(ranked.message ?? 'Ranking not ready');
      setOffers(ranked.offers ?? []);
      setStatus(`${ranked.offers?.length ?? 0} oferta(s) ranqueadas`);
    } catch (err) {
      setStatus(String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ fontFamily: 'system-ui', maxWidth: 720, margin: '2rem auto', padding: '0 1rem' }}>
      <h1>Banker Portal — Veículos (walking skeleton)</h1>
      <p style={{ color: '#555' }}>
        API Gateway: <code>{API_BASE}</code>
      </p>

      <section style={{ marginBottom: '2rem' }}>
        <h2>1. Login</h2>
        <form onSubmit={login}>
          <label>
            E-mail
            <input value={email} onChange={(e) => setEmail(e.target.value)} style={{ display: 'block', width: '100%', marginBottom: 8 }} />
          </label>
          <label>
            Senha
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} style={{ display: 'block', width: '100%', marginBottom: 8 }} />
          </label>
          <button type="submit" disabled={loading}>
            Entrar
          </button>
        </form>
      </section>

      <section style={{ marginBottom: '2rem' }}>
        <h2>2. Simulação de veículo</h2>
        <form onSubmit={runSimulation}>
          <label>
            Banker ID
            <input value={bankerId} onChange={(e) => setBankerId(e.target.value)} style={{ display: 'block', width: '100%', marginBottom: 8 }} />
          </label>
          <label>
            Customer ID
            <input value={customerId} onChange={(e) => setCustomerId(e.target.value)} style={{ display: 'block', width: '100%', marginBottom: 8 }} />
          </label>
          <button type="submit" disabled={loading || !token}>
            Simular e buscar ofertas
          </button>
        </form>
        {simulationId && (
          <p>
            Simulação: <code>{simulationId}</code>
          </p>
        )}
      </section>

      {offers.length > 0 && (
        <section>
          <h2>Ofertas (menor taxa primeiro)</h2>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th align="left">Instituição</th>
                <th align="right">Taxa %</th>
                <th align="right">Parcela</th>
                <th align="right">Prazo</th>
              </tr>
            </thead>
            <tbody>
              {offers.map((o, i) => (
                <tr key={i} style={{ borderTop: '1px solid #ddd' }}>
                  <td>{o.institutionName}</td>
                  <td align="right">{o.ratePercent}</td>
                  <td align="right">{o.monthlyPaymentAmount}</td>
                  <td align="right">{o.termMonths}m</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {status && (
        <p style={{ marginTop: '1rem', padding: '0.75rem', background: '#f4f4f5', borderRadius: 6 }}>
          {status}
        </p>
      )}
    </div>
  );
}

export default App;
