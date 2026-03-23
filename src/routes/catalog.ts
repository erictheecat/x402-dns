import type { FastifyInstance } from "fastify";

import type { AppConfig } from "../config.js";
import { DNS_ROUTE_PRICE_USDC } from "../lib/dnsLookup.js";

export interface EndpointEntry {
  method: string;
  path: string;
  description: string;
  priceUsdc: string;
  requiredHeaders: Record<string, string>;
  body?: Record<string, string>;
  response: Record<string, string>;
}

export const PAID_ENDPOINTS: EndpointEntry[] = [
  {
    method: "POST",
    path: "/v1/dns",
    description: "Resolve DNS records and inspect TLS certificate metadata for a hostname",
    priceUsdc: DNS_ROUTE_PRICE_USDC,
    requiredHeaders: {
      "Idempotency-Key": "Unique key per request (UUID recommended)",
      "X-PAYMENT": "x402 payment header (auto-added by compliant x402 clients)",
    },
    body: {
      domain: "string (required) — hostname to inspect",
      records: "array (required) — any of A, AAAA, CNAME, MX, TXT, NS, SOA",
    },
    response: {
      "data.domain": "Normalized hostname",
      "data.records": "Requested DNS record sets keyed by record type",
      "data.ssl": "TLS certificate summary or null when unavailable",
      "data.request_id": "Server-assigned request ID",
      "receipt.*": "Payment receipt with chainId, txHash, payer, receiver, amount",
    },
  },
];

export async function registerCatalogRoute(app: FastifyInstance, config: AppConfig): Promise<void> {
  app.get(
    "/catalog",
    {
      schema: {
        response: {
          200: {
            type: "object",
            properties: {
              ok: { type: "boolean" },
              service: { type: "string" },
              publicBaseUrl: { type: "string" },
              chainId: { type: "number" },
              currency: { type: "string" },
              receiver: { type: "string" },
              x402: {
                type: "object",
                properties: {
                  protocol: { type: "string" },
                  facilitatorUrl: { type: "string" },
                  howToPayUrl: { type: "string" },
                },
              },
              endpoints: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    method: { type: "string" },
                    path: { type: "string" },
                    description: { type: "string" },
                    priceUsdc: { type: "string" },
                    requiredHeaders: { type: "object", additionalProperties: { type: "string" } },
                    body: { type: "object", additionalProperties: { type: "string" } },
                    response: { type: "object", additionalProperties: { type: "string" } },
                  },
                  required: ["method", "path", "description", "priceUsdc"],
                },
              },
            },
            required: ["ok", "service", "publicBaseUrl", "chainId", "currency", "receiver", "endpoints"],
          },
        },
      },
    },
    async (_request, reply) => {
      reply.header("cache-control", "public, max-age=60");

      return {
        ok: true,
        service: config.serviceName,
        publicBaseUrl: config.publicBaseUrl,
        chainId: config.chainId,
        currency: "USDC",
        receiver: config.receiverAddress,
        x402: {
          protocol: "x402",
          facilitatorUrl: "https://x402.org/facilitator",
          howToPayUrl: "https://x402.org/how-to-pay",
        },
        endpoints: PAID_ENDPOINTS.map((ep) => ({
          ...ep,
          url: `${config.publicBaseUrl}${ep.path}`,
        })),
      };
    },
  );
}
