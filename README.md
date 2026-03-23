# x402-dns

Single-endpoint x402 API for paid DNS and TLS certificate intelligence on Base mainnet.

## Routes

- `GET /healthz`
- `GET /readyz`
- `GET /meta`
- `GET /catalog`
- `POST /v1/dns`

`POST /v1/dns` accepts:

```json
{
  "domain": "example.com",
  "records": ["A", "MX", "TXT"]
}
```

Successful responses return the standard x402 envelope:

```json
{
  "ok": true,
  "data": {
    "domain": "example.com",
    "records": {
      "A": ["93.184.216.34"],
      "MX": [{ "priority": 10, "exchange": "mail.example.com" }]
    },
    "ssl": {
      "issuer": "Example CA",
      "validFrom": "2026-01-01",
      "validTo": "2026-02-10",
      "daysRemaining": 31
    },
    "request_id": "..."
  },
  "receipt": {
    "chainId": 8453,
    "currency": "USDC",
    "amount": "0.003",
    "receiver": "0x...",
    "txHash": "",
    "payer": "0x...",
    "idempotencyKey": "..."
  }
}
```

## Required Environment

- `CHAIN_ID=8453`
- `BASE_RPC_URL=...`
- `SELLER_PRIVATE_KEY=...`
- `USDC_CONTRACT=...`
- `RECEIVER_ADDRESS=...`
- `PRICE_USDC=0.003`
- `SERVICE_NAME=x402-dns`
- `PUBLIC_BASE_URL=https://your-service.up.railway.app`

Recommended production runtime variables in Railway:

- `BASE_RPC_URL`
- `SELLER_PRIVATE_KEY`
- `USDC_CONTRACT`
- `RECEIVER_ADDRESS`
- `PRICE_USDC`
- `SERVICE_NAME`
- `PUBLIC_BASE_URL`

Keep `X402_DEV_BYPASS` unset or `false` in production.

## Local Development

```bash
npm ci
npm run dev
```

## Verification

```bash
npm test
npm run smoke
VERIFY_BASE_URL=https://your-service.up.railway.app VERIFY_ROUTE=/v1/dns npm run verify:railway
```

`BUYER_PRIVATE_KEY` is only needed for `verify:prod` and `verify:railway`. It is not a runtime secret for the deployed API.
