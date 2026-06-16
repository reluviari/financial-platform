# Demo para diretoria de produto

## Preparação (local)

```bash
npm run compose:build   # após mudança de código
npm run compose:up
npm run seed:portal
```

Portal: http://localhost:5173 (ou porta `BANKER_PORTAL_PORT`)

Login seed: `admin@platform.com` / `password123`

## Roteiro (~7 min)

1. **Login** — tela “Entrar na plataforma”.
2. **Jornada** — Cliente (CPF seed `98765432100`) → Simulação → Ofertas → Escolher oferta → Fechamento até “Contrato ativo”.
3. **Arquitetura ao vivo** — `/arquitetura`: health dos microsserviços, mapa da jornada, links:
   - RabbitMQ: http://localhost:15672 (user/senha do `.env`)
   - Kafka UI: http://localhost:8088

## Mensagens-chave

- **Kafka** = fatos de domínio (simulação criada, proposta aprovada, contrato assinado).
- **RabbitMQ** = comandos com retry (consultar banco, enviar proposta, assinatura).
- Cada jornada tem **ID de correlação** no header (rastreio ponta a ponta).

## Spec

`docs/claude/specs/TD-0013-banker-portal-product-ui.md`
