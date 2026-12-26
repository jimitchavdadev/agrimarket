# AgriMarket — Agricultural Produce Exchange

NestJS REST API + Next.js 15 frontend for commodity listings, buyer offers, order escrow lifecycle, dispatch tracking, and dispute logging with optional atomic JSON file persistence (`AGRIMARKET_STATE_FILE`).

> **Scope Note:** Uses `MarketStoreService` with optional atomic JSON file persistence (`AGRIMARKET_STATE_FILE`); Prisma/PostgreSQL, Redis/BullMQ, Meilisearch, and OTel exporters are not wired at runtime.
