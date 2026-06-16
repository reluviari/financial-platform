# Shared helpers for compose-up / compose-build (source only).
COMPOSE_INFRA=(
  postgres redis zookeeper kafka kafka-ui rabbitmq dynamodb-local minio
  wiremock-vehicle-a wiremock-vehicle-b wiremock-signature
)
COMPOSE_APPS=(
  banker-service institution-service product-catalog-service customer-service
  identity-service offer-ranking-service proposal-service contract-service
  signature-adapter-mock
  bank-adapter-vehicle-mock-a bank-adapter-vehicle-mock-b
  offer-orchestrator-service credit-simulation-service
  api-gateway banker-portal
)

compose_wait_stack() {
  local portal_port="${BANKER_PORTAL_PORT:-5173}"
  local gateway_port="${API_GATEWAY_PORT:-3000}"

  echo "==> Waiting for Zookeeper..."
  compose_wait_healthy zookeeper 30

  echo "==> Waiting for Kafka (up to ~3 min)..."
  compose_wait_healthy kafka 45 || {
    echo "Kafka failed. Try: docker volume rm financial-platform_kafka-data && npm run compose:up"
    return 1
  }

  echo "==> Waiting for WireMock..."
  compose_wait_healthy wiremock-vehicle-a 30
  compose_wait_healthy wiremock-vehicle-b 30

  echo "==> Waiting for HTTP health endpoints..."
  compose_wait_http "http://localhost:3002/healthz" ":3002 banker-service"
  compose_wait_http "http://localhost:3003/healthz" ":3003 product-catalog"
  compose_wait_http "http://localhost:3004/healthz" ":3004 customer"
  compose_wait_http "http://localhost:3008/healthz" ":3008 institution"
  compose_wait_http "http://localhost:3005/healthz" ":3005 credit-simulation"
  compose_wait_http "http://localhost:${gateway_port}/healthz" ":${gateway_port} api-gateway"
  compose_wait_http "http://localhost:${portal_port}/" ":${portal_port} banker-portal"
}

compose_wait_healthy() {
  local service="$1"
  local max="${2:-30}"
  local i
  for i in $(seq 1 "$max"); do
    if docker compose ps "$service" 2>/dev/null | grep -q '(healthy)'; then
      return 0
    fi
    if docker compose ps "$service" 2>/dev/null | grep -q 'Exited'; then
      echo "Container $service exited — logs:"
      docker compose logs "$service" 2>&1 | tail -25
      return 1
    fi
    sleep 2
  done
  echo "Timeout waiting for $service healthy"
  return 1
}

compose_wait_http() {
  local url="$1"
  local label="$2"
  local max="${3:-30}"
  local i
  for i in $(seq 1 "$max"); do
    if curl -sf "$url" >/dev/null 2>&1; then
      echo "  OK $label"
      return 0
    fi
    sleep 2
  done
  echo "Timeout: $label ($url)"
  return 1
}

compose_images_missing() {
  docker image inspect financial-platform-api-gateway:latest >/dev/null 2>&1 || return 0
  docker image inspect financial-platform-banker-portal:latest >/dev/null 2>&1 || return 0
  return 1
}

compose_print_ready() {
  local portal_port="${BANKER_PORTAL_PORT:-5173}"
  local gateway_port="${API_GATEWAY_PORT:-3000}"
  echo ""
  echo "Stack pronto."
  echo "  Portal:       http://localhost:${portal_port}"
  echo "  API Gateway:  http://localhost:${gateway_port}"
  echo "  Login:        admin@platform.com / password123"
  echo ""
  echo "Próximo passo: npm run seed:portal"
}
