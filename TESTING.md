# AgriMarket — Development, Testing, Deployment & Decisions
- **Testing**: `cd backend && npm test` (Vitest unit/workflow tests for offer acceptance, escrow release, over-quantity rejection, and dispute logging).
- **Deployment**: `docker compose up -d --build` (Postgres, Redis, Meilisearch, NestJS API, Next.js Web).
- **ADR-001**: In-memory service store paired with Prisma PostgreSQL schema enables zero-infra Vitest execution while preserving full relational contracts.
