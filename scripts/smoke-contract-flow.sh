#!/usr/bin/env bash
# Smoke: proposta aprovada -> contrato ACTIVE (TD-0006 walking skeleton)
set -euo pipefail
cd "$(dirname "$0")/.."

API="${API_BASE:-http://localhost:3000}"
EMAIL="${SEED_ADMIN_EMAIL:-admin@platform.com}"
PASS="${SEED_ADMIN_PASSWORD:-password123}"
CORR="smoke-contract-$(date +%s)"

json_get() {
  local url="$1"
  shift
  curl -sf "$url" "$@" -H "content-type: application/json" -H "x-correlation-id: $CORR"
}

echo "==> Health"
curl -sf "$API/healthz" >/dev/null
curl -sf "http://localhost:3013/healthz" >/dev/null

echo "==> Login"
TOKEN=$(curl -sf "$API/api/v1/auth/login" \
  -H "content-type: application/json" \
  -H "x-correlation-id: $CORR" \
  -d "{\"email\":\"$EMAIL\",\"password\":\"$PASS\"}" | node -e "let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>console.log(JSON.parse(d).accessToken))")

BANKER=$(curl -sf "$API/api/v1/bankers?limit=1" \
  -H "authorization: Bearer $TOKEN" \
  -H "x-correlation-id: $CORR" | node -e "let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>console.log(JSON.parse(d).items[0].id))")

CUSTOMER=$(curl -sf "$API/api/v1/customers?bankerId=$BANKER&limit=1" \
  -H "authorization: Bearer $TOKEN" \
  -H "x-correlation-id: $CORR" | node -e "let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>{const j=JSON.parse(d);console.log((j.items&&j.items[0]&&j.items[0].id)||j[0].id)})")

echo "Banker=$BANKER Customer=$CUSTOMER"

echo "==> Simulation"
SIM=$(curl -sf "$API/api/v1/simulations" \
  -H "authorization: Bearer $TOKEN" \
  -H "x-correlation-id: $CORR" \
  -d "{\"bankerId\":\"$BANKER\",\"customerId\":\"$CUSTOMER\",\"productVertical\":\"vehicle-financing\",\"requestedAmount\":80000,\"desiredTermMonths\":48,\"vehicle\":{\"brand\":\"VW\",\"model\":\"Gol\",\"year\":2022,\"assetValue\":90000}}" \
  | node -e "let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>console.log(JSON.parse(d).id))")

echo "Simulation=$SIM — waiting offers..."
sleep 4
RANKED=$(curl -sf "$API/api/v1/rankings/simulations/$SIM?strategy=lowest-rate" \
  -H "authorization: Bearer $TOKEN" \
  -H "x-correlation-id: $CORR")
OFFER_ID=$(echo "$RANKED" | node -e "let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>console.log(JSON.parse(d).offers[0].offerId))")
INST_ID=$(echo "$RANKED" | node -e "let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>console.log(JSON.parse(d).offers[0].institutionId))")
VAULT=$(echo "$RANKED" | node -e "let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>{const o=JSON.parse(d).offers[0];console.log(o.institutionVaultRef||'INSTITUTION_VEHICLE_MOCK_A_API_KEY')})")
SNAPSHOT=$(echo "$RANKED" | node -e "let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>console.log(JSON.stringify(JSON.parse(d).offers[0]))))")

echo "==> Proposal"
PROP=$(curl -sf "$API/api/v1/proposals" \
  -H "authorization: Bearer $TOKEN" \
  -H "x-correlation-id: $CORR" \
  -d "{\"simulationId\":\"$SIM\",\"offerId\":\"$OFFER_ID\",\"bankerId\":\"$BANKER\",\"customerId\":\"$CUSTOMER\",\"institutionId\":\"$INST_ID\",\"institutionVaultRef\":\"$VAULT\",\"offerSnapshot\":$SNAPSHOT}" \
  | node -e "let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>console.log(JSON.parse(d).id))")

for doc in RG CNH; do
  curl -sf "$API/api/v1/proposals/$PROP/documents?bankerId=$BANKER" \
    -H "authorization: Bearer $TOKEN" \
    -H "x-correlation-id: $CORR" \
    -d "{\"documentType\":\"$doc\",\"fileName\":\"${doc,,}.pdf\",\"mimeType\":\"application/pdf\",\"sizeBytes\":1024,\"contentBase64\":\"$(echo -n smoke | base64)\"}" >/dev/null
done

curl -sf "$API/api/v1/proposals/$PROP/submit?bankerId=$BANKER" \
  -H "authorization: Bearer $TOKEN" \
  -H "x-correlation-id: $CORR" \
  -X POST >/dev/null

echo "Proposal=$PROP — waiting APPROVED + contract..."
for i in $(seq 1 20); do
  PSTATUS=$(curl -sf "$API/api/v1/proposals/$PROP?bankerId=$BANKER" \
    -H "authorization: Bearer $TOKEN" \
    -H "x-correlation-id: $CORR" \
    | node -e "let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>console.log(JSON.parse(d).status))")
  if [ "$PSTATUS" = "APPROVED" ]; then
    echo "Proposal APPROVED after ${i}s"
    break
  fi
  sleep 1
done

if [ "${PSTATUS:-}" != "APPROVED" ]; then
  echo "FAIL: proposal status=$PSTATUS (expected APPROVED)"
  exit 1
fi

for i in $(seq 1 15); do
  if curl -sf "$API/api/v1/contracts/by-proposal/$PROP?bankerId=$BANKER" \
    -H "authorization: Bearer $TOKEN" \
    -H "x-correlation-id: $CORR" -o /tmp/contract-smoke.json 2>/dev/null; then
    CSTATUS=$(node -e "console.log(JSON.parse(require('fs').readFileSync('/tmp/contract-smoke.json','utf8')).status)")
    CID=$(node -e "console.log(JSON.parse(require('fs').readFileSync('/tmp/contract-smoke.json','utf8')).id)")
    echo "Contract $CID status=$CSTATUS (attempt $i)"
    if [ "$CSTATUS" = "ACTIVE" ]; then
      echo "==> SMOKE PASS: contract ACTIVE"
      exit 0
    fi
  fi
  sleep 1
done

echo "FAIL: contract did not reach ACTIVE"
cat /tmp/contract-smoke.json 2>/dev/null || true
exit 1
