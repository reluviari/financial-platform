/**
 * Seeds Phase 1 foundation data (idempotent — safe to re-run).
 *
 * Prerequisites: npm run compose:build && npm run compose:up
 *
 * Usage: npm run seed:portal  (alias: seed:phase1)
 */
import axios, { type AxiosInstance } from 'axios';

const GATEWAY_URL = process.env['API_GATEWAY_URL'] ?? process.env['VITE_API_BASE_URL'];
const BANKER_URL = process.env['BANKER_SERVICE_URL'] ?? 'http://localhost:3002';
const INSTITUTION_URL = process.env['INSTITUTION_SERVICE_URL'] ?? 'http://localhost:3008';
const CATALOG_URL = process.env['CATALOG_SERVICE_URL'] ?? 'http://localhost:3003';
const CUSTOMER_URL = process.env['CUSTOMER_SERVICE_URL'] ?? 'http://localhost:3004';

const correlationId = 'seed-phase1';
const SEED_EMAIL = process.env['SEED_ADMIN_EMAIL'] ?? 'admin@platform.com';
const SEED_CUSTOMER_DOCUMENT = '98765432100';
const SEED_INST_A_DOCUMENT = '12345678000101';
const SEED_INST_B_DOCUMENT = '12345678000102';

function baseUrl(direct: string): string {
  return GATEWAY_URL ? GATEWAY_URL.replace(/\/$/, '') : direct.replace(/\/$/, '');
}

function headers(): Record<string, string> {
  return { 'x-correlation-id': correlationId };
}

async function waitForService(name: string, url: string, maxAttempts = 45): Promise<void> {
  const healthUrl = `${url.replace(/\/$/, '')}/healthz`;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      await axios.get(healthUrl, { timeout: 2000 });
      console.log(`✓ ${name} ready (${healthUrl})`);
      return;
    } catch {
      if (attempt === maxAttempts) {
        throw new Error(
          `${name} not reachable at ${healthUrl}\n` +
            `Kafka must be healthy before Nest services start. Try:\n` +
            `  npm run compose:up\n` +
            `  npm run seed:portal`,
        );
      }
      process.stdout.write(`  waiting for ${name} (${attempt}/${maxAttempts})...\r`);
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
}

async function ensureBanker(client: AxiosInstance, base: string): Promise<string> {
  const expiresAt = new Date();
  expiresAt.setFullYear(expiresAt.getFullYear() + 1);
  const body = {
    email: SEED_EMAIL,
    document: '12345678901',
    profile: 'admin',
    plan: 'premium',
    certifications: [
      { type: 'CPA-10', issuedAt: new Date().toISOString(), expiresAt: expiresAt.toISOString() },
      { type: 'AAI', issuedAt: new Date().toISOString(), expiresAt: expiresAt.toISOString() },
      { type: 'CRECI', issuedAt: new Date().toISOString(), expiresAt: expiresAt.toISOString() },
    ],
  };
  try {
    const res = await client.post(`${base}/api/v1/bankers`, body);
    console.log('Banker seeded:', res.data.id);
    return res.data.id as string;
  } catch (err) {
    if (axios.isAxiosError(err) && err.response?.status === 400) {
      const lookup = await client.get(`${base}/api/v1/bankers/lookup/by-email`, {
        params: { email: SEED_EMAIL },
      });
      console.log('Banker already exists:', lookup.data.id);
      return lookup.data.id as string;
    }
    throw err;
  }
}

async function ensureInstitution(
  client: AxiosInstance,
  base: string,
  body: Record<string, unknown>,
  document: string,
): Promise<string> {
  try {
    const res = await client.get(`${base}/api/v1/institutions/lookup/by-document`, {
      params: { document },
    });
    console.log(`Institution ${body['name']} already exists:`, res.data.id);
    return res.data.id as string;
  } catch (err) {
    if (!axios.isAxiosError(err) || err.response?.status !== 404) throw err;
  }
  const res = await client.post(`${base}/api/v1/institutions`, body);
  console.log(`Institution ${body['name']} seeded:`, res.data.id);
  return res.data.id as string;
}

async function ensureCustomer(
  client: AxiosInstance,
  base: string,
  bankerId: string,
): Promise<string> {
  const existing = await client.get(`${base}/api/v1/customers`, {
    params: { bankerId, document: SEED_CUSTOMER_DOCUMENT },
  });
  if (existing.data?.id) {
    console.log('Customer already exists:', existing.data.id);
    return existing.data.id as string;
  }
  try {
    const res = await client.post(`${base}/api/v1/customers`, {
      bankerId,
      type: 'PF',
      document: SEED_CUSTOMER_DOCUMENT,
      name: 'Cliente Exemplo',
      email: 'cliente@example.com',
      phone: '11999998888',
    });
    console.log('Customer seeded:', res.data.id);
    return res.data.id as string;
  } catch (err) {
    if (axios.isAxiosError(err) && err.response?.status === 409) {
      const lookup = await client.get(`${base}/api/v1/customers`, {
        params: { bankerId, document: SEED_CUSTOMER_DOCUMENT },
      });
      console.log('Customer already exists:', lookup.data.id);
      return lookup.data.id as string;
    }
    throw err;
  }
}

async function main(): Promise<void> {
  console.log('Waiting for foundation services...');
  if (GATEWAY_URL) {
    console.log(`Using API Gateway: ${GATEWAY_URL}`);
    await waitForService('api-gateway', baseUrl('http://localhost:3000'));
  } else {
    await waitForService('banker-service', BANKER_URL);
    await waitForService('institution-service', INSTITUTION_URL);
    await waitForService('product-catalog-service', CATALOG_URL);
    await waitForService('customer-service', CUSTOMER_URL);
  }

  const client = axios.create({ headers: headers(), timeout: 10000 });
  const bankerBase = baseUrl(BANKER_URL);
  const institutionBase = baseUrl(INSTITUTION_URL);
  const catalogBase = baseUrl(CATALOG_URL);
  const customerBase = baseUrl(CUSTOMER_URL);

  const bankerId = await ensureBanker(client, bankerBase);

  const instAId = await ensureInstitution(
    client,
    institutionBase,
    {
      name: 'BancoVeicA',
      document: SEED_INST_A_DOCUMENT,
      supportedProducts: ['vehicle-financing'],
      credentialVaultRef: 'INSTITUTION_VEHICLE_MOCK_A_API_KEY',
      slaTargetMs: 1500,
      commercialAgreement: { revenueSharePercent: 1.2 },
    },
    SEED_INST_A_DOCUMENT,
  );
  const instBId = await ensureInstitution(
    client,
    institutionBase,
    {
      name: 'BancoVeicB',
      document: SEED_INST_B_DOCUMENT,
      supportedProducts: ['vehicle-financing'],
      credentialVaultRef: 'INSTITUTION_VEHICLE_MOCK_B_API_KEY',
      slaTargetMs: 1500,
      commercialAgreement: { revenueSharePercent: 1.4 },
    },
    SEED_INST_B_DOCUMENT,
  );

  const productRes = await client.post(`${catalogBase}/api/v1/products`, {
    name: 'Financiamento Veículos MVP',
    vertical: 'vehicle-financing',
    rateMin: 1.0,
    rateMax: 2.5,
    termMinMonths: 12,
    termMaxMonths: 60,
    valueMin: 10000,
    valueMax: 500000,
    eligibilityRules: {
      requiredCertifications: ['CPA-10'],
      allowedPlans: ['free', 'basic', 'premium'],
    },
    institutionIds: [instAId, instBId],
  });
  console.log('Product seeded:', productRes.data.id);

  const customerId = await ensureCustomer(client, customerBase, bankerId);

  console.log('\n--- IDs for banker portal / walking skeleton ---');
  console.log('SEED_BANKER_ID=' + bankerId);
  console.log('SEED_CUSTOMER_ID=' + customerId);
  console.log('\nAdd to .env for identity-service login JWT:');
  console.log('SEED_BANKER_ID=' + bankerId);
  console.log('\n--- Portal ---');
  console.log('URL:      http://localhost:5173  (npm run compose:up)');
  console.log('Login:    admin@platform.com / password123');
  console.log('Simulação: cole Banker ID e Customer ID acima no formulário');
  console.log('Phase 1 seed complete.');
}

main().catch((err) => {
  if (axios.isAxiosError(err) && err.code === 'ECONNREFUSED') {
    console.error('\n❌ Connection refused — NestJS services are not running on localhost.\n');
    console.error('Start the stack, then re-run:\n');
    console.error('  npm run compose:up\n');
    console.error('  npm run seed:portal\n');
  } else if (axios.isAxiosError(err)) {
    console.error(err.response?.data ?? err.message);
  } else {
    console.error(err);
  }
  process.exit(1);
});
