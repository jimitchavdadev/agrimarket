# System Architecture — AgriMarket

Next.js 15 App Router UI (`:5104`) communicates with NestJS REST API (`:8105`) backed by `MarketStoreService` + optional atomic JSON persistence (`AGRIMARKET_STATE_FILE`). Prisma/Redis/Meilisearch are not wired at runtime.
