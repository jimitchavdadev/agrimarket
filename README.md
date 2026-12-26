# AgriMarket — Agricultural Produce Exchange

AgriMarket is a B2B agricultural commodity marketplace built with **NestJS** and **Next.js 15 (App Router)**. It coordinates produce listings, search filtering, buyer offers, stock-safe order acceptance with escrow status tracking, multi-stage dispatch (`scheduled` -> `in_transit` -> `delivered`), and dispute holds, backed by optional atomic JSON persistence (`AGRIMARKET_STATE_FILE`).

## Table of Contents

- [Problem Statement](#problem-statement)
- [Key Capabilities](#key-capabilities)
- [Application Screenshots](#application-screenshots)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Workflows, Data Model & API](#workflows-data-model--api)
- [Security & Validation](#security--validation)
- [Project Structure](#project-structure)
- [Local Setup, Running & Testing](#local-setup-running--testing)
- [Verified Test Results](#verified-test-results)
- [Known Limitations & Roadmap](#known-limitations--roadmap)
- [Documentation Index](#documentation-index)
- [Contributing](#contributing)

## Problem Statement

Wholesale produce trading relies on fragmented phone/spreadsheet negotiation where stock gets double-allocated and quality disputes occur after delivery. AgriMarket enforces atomic offer-to-order stock deduction, prevents double-acceptance, and holds escrow release when a quality dispute is open.

## Key Capabilities

- **Commodity Listings & Search:** Publish validated harvest lots (`ListingForm.tsx`) and filter listings by commodity, location, or quality grade.
- **Buyer Offers & Stock Guards:** Submit custom-price offers up to available lot quantity; accept (converting to an `escrow_funded` order and deducting stock) or reject pending offers without overselling.
- **Dispatch & Dispute Lifecycle:** Advance orders through `scheduled` -> `in_transit` -> `delivered` (preventing backward transitions), releasing escrow only when `disputeStatus === "none"`.
- **Atomic Persistence:** Optional `AGRIMARKET_STATE_FILE` snapshot persists listings, offers, and orders across restarts.

## Application Screenshots

Captured from the live NestJS + Next.js 15 application during Chromium E2E verification (`frontend/e2e-verify.mjs`):

| Desktop Exchange & Order Dispatch | Mobile Responsive Layout (`375x812`) |
|---|---|
| ![AgriMarket Desktop Dashboard](./docs/assets/screenshots/dashboard.png) | ![AgriMarket Mobile Dashboard](./docs/assets/screenshots/mobile-dashboard.png) |

| Screenshot | What It Demonstrates | Verification Scenario |
|---|---|---|
| [`dashboard.png`](./docs/assets/screenshots/dashboard.png) | Published `Organic Oats`, filtered search, custom `$1.20/kg` offer, accepted order -> `in_transit` -> `delivered` (`released`), persisted across reload | `frontend/e2e-verify.mjs` |
| [`mobile-dashboard.png`](./docs/assets/screenshots/mobile-dashboard.png) | Mobile single-column layout with zero horizontal overflow and live `400` validation alert | `frontend/e2e-verify.mjs` |

## Technology Stack

- **Backend:** NestJS 10, TypeScript 5.7, `@opentelemetry/api` (tracer calls), Vitest 3.2
- **Frontend:** Next.js 15.5 (App Router), React 19, TypeScript 5.7
- **Schema / Unused Manifest Deps:** `backend/prisma/schema.prisma` defines PostgreSQL models; `@prisma/client`, `bullmq`, `ioredis`, and `meilisearch` are in `backend/package.json` but not wired at runtime.

## System Architecture

```mermaid
flowchart LR
  UI["Next.js 15 App Router (frontend/src/app/)"] -->|REST JSON| API["NestJS MarketController (backend/src/market.controller.ts)"]
  API --> Svc["MarketStoreService (backend/src/market.service.ts)"]
  Svc -->|Optional Atomic Write| Store["JSON State File (AGRIMARKET_STATE_FILE)"]
```

## Workflows, Data Model & API

- **Runtime Entities (`backend/src/market.persistence.ts`):** `ListingItem`, `OfferItem`, `OrderItem`.
- **Endpoints (`/api/v1`):**
  - `GET /api/v1/health`
  - `GET /api/v1/listings?q=` & `POST /api/v1/listings`
  - `GET /api/v1/offers`, `POST /api/v1/offers`, `POST /api/v1/offers/:id/accept`, `POST /api/v1/offers/:id/reject`
  - `GET /api/v1/orders`, `PATCH /api/v1/orders/:id/dispatch`, `POST /api/v1/orders/:id/dispute`

## Security & Validation

- `Number.isFinite` and positive bounds checks prevent `NaN`/`undefined` validation bypasses.
- `ConflictException` (`409`) prevents double-accepting offers, overselling stock, reverting delivered orders, or disputing released escrow.
- `CORS_ORIGINS` allowlist restricts cross-origin requests (`http://localhost:5104,http://127.0.0.1:5104` default).

## Project Structure

```text
agrimarket/
├── backend/
│   ├── prisma/schema.prisma         # Unused PostgreSQL schema reference
│   └── src/
│       ├── main.ts                  # NestJS bootstrap & CORS_ORIGINS
│       ├── market.controller.ts     # REST endpoints & HTTP error mapping
│       ├── market.persistence.ts    # Atomic JSON snapshot & seed data
│       ├── market.service.ts        # Business logic & state-machine guards
│       └── market.spec.ts           # Vitest controller & service tests
├── frontend/
│   ├── src/app/                     # page.tsx, layout.tsx, globals.css
│   ├── src/components/ListingForm.tsx
│   ├── src/lib/api.ts
│   └── e2e-verify.mjs
├── docs/                            # Audit reports & screenshots
└── scripts/check_line_limit.sh
```

## Local Setup, Running & Testing

### Environment Variables
- `API_PORT` — NestJS port (default `8105`)
- `AGRIMARKET_STATE_FILE` — Optional JSON state file path
- `CORS_ORIGINS` — Comma-separated allowed origins
- `NEXT_PUBLIC_API_BASE_URL` — Frontend API base URL (default `http://127.0.0.1:8105/api/v1`)

### Run & Test

```bash
# Backend build, unit tests & server
cd backend && npm ci && npm run build && npm test
AGRIMARKET_STATE_FILE=/tmp/agrimarket.json node dist/main.js

# Frontend build & server
cd frontend && npm ci && npm run build && npm start
```

## Verified Test Results

- `cd backend && npm run build && npm test`: **3/3 Vitest suites passed** (full offer/escrow/dispatch flow, oversell & `NaN` & dispute hold guards, `AGRIMARKET_STATE_FILE` reload persistence)
- `cd frontend && npx tsc --noEmit && npm run build`: **Passed** (`106 kB` First Load JS)
- `node frontend/e2e-verify.mjs`: **Passed** (publish listing, search, custom offer, accept, `in_transit`, `delivered`, reload persistence, `400` alert, mobile/tablet overflow check, 0 console/page errors)
- `bash scripts/check_line_limit.sh`: **Passed** (`<= 200` lines/file)

## Known Limitations & Roadmap

- **Limitations:** No user authentication or RBAC; Prisma/PostgreSQL, Redis/BullMQ, Meilisearch, and OTel exporter are not wired at runtime; `docker-compose.yml` references missing Dockerfiles.
- **Roadmap:** Wire PrismaService to PostgreSQL, add JWT farmer/buyer authentication, and integrate Meilisearch indexing.

## Documentation Index

- [Audit Report](./docs/AUDIT_REPORT.md)
- [Feature Verification Matrix](./docs/FEATURE_VERIFICATION_MATRIX.md)
- [Defect Register](./docs/DEFECT_REGISTER.md)
- [E2E Test Report](./docs/E2E_TEST_REPORT.md)
- [Security Audit](./docs/SECURITY_AUDIT.md)
- [Final Quality Report](./docs/FINAL_QUALITY_REPORT.md)

## Contributing

Branch from `dev`, keep all source files under 200 lines (`bash scripts/check_line_limit.sh`), and ensure backend Vitest and Next.js builds pass.

## License

Copyright 2026 Jimit Chavda. Licensed under the [Apache License, Version 2.0](LICENSE).
