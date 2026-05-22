#!/usr/bin/env bash
# Sobe o stack sem rebuild (uso diário). Imagens devem existir — senão: npm run compose:build
set -euo pipefail
cd "$(dirname "$0")/.."
# shellcheck source=compose-lib.sh
source "$(dirname "$0")/compose-lib.sh"

if compose_images_missing; then
  echo "Imagens da aplicação não encontradas."
  echo "Primeira vez ou após mudança de código: npm run compose:build"
  echo "Depois: npm run compose:up"
  exit 1
fi

echo "==> Starting stack (sem rebuild)..."
docker compose up -d \
  "${COMPOSE_INFRA[@]}" \
  "${COMPOSE_APPS[@]}"

compose_wait_stack
compose_print_ready
