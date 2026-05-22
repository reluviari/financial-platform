#!/usr/bin/env bash
# Rebuild de todas as imagens Nest + portal (após mudança de código ou primeira vez).
set -euo pipefail
cd "$(dirname "$0")/.."
# shellcheck source=compose-lib.sh
source "$(dirname "$0")/compose-lib.sh"

echo "==> Building application images (13 Nest + portal)..."
echo "    Isso pode levar 10–20 min na primeira vez; builds seguintes usam cache do Docker/Nx."
docker compose build \
  "${COMPOSE_APPS[@]}"

echo ""
echo "Build concluído. Suba o stack com: npm run compose:up"
