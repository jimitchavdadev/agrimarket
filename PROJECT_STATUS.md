# AgriMarket — Project Status

- **Branch**: `audit/remediation`
- **Backend (`backend/`)**: NestJS `MarketController` & `MarketStoreService` with strict numeric/string validation, double-accept/oversell protection, dispatch state-machine guards, `offer/:id/reject`, `CORS_ORIGINS` allowlisting, and optional atomic JSON persistence (`AGRIMARKET_STATE_FILE`).
- **Frontend (`frontend/`)**: Next.js 15 App Router UI (`src/app/page.tsx`, `src/components/ListingForm.tsx`, `src/lib/api.ts`, `src/app/globals.css`) supporting listing creation, search, custom offer pricing, accept/reject offers, `in_transit`/`delivered` dispatch, dispute submission, error alerts, and responsive layout.
- **Verified**: `tsc` + `vitest run` (`3/3`), `next build`, live Playwright E2E (`e2e-verify.mjs`), and `scripts/check_line_limit.sh`.
