# Technical Decisions — AgriMarket: Agricultural Trading Network (A04)

**Verification Status:** `IMPLEMENTED AND VERIFIED`

## Recorded Architectural & Implementation Decisions
# Architecture Decisions — AgriMarket
## ADR-001: NestJS + Prisma + Next.js 15
Selected NestJS for modular DI, Prisma for type-safe PostgreSQL modeling, and Next.js 15 App Router for the trading UI.

- Local Docker networking uses `docker-compose.host.yml` alongside `docker-compose.yml` on hosts where bridge `veth` creation is restricted.
