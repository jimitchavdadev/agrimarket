# End-to-End Test Report — AgriMarket

- **Backend (`vitest run`)**: **PASS** (3/3 tests in `src/market.spec.ts`)
- **Frontend (`tsc --noEmit && next build`)**: **PASS**
- **Live Browser E2E (`frontend/e2e-verify.mjs`)**: **PASS**
  - Published `Organic Oats` listing via `ListingForm`, searched `"Oats"`, submitted custom `$1.20/kg` offer.
  - Accepted offer -> `escrow_funded` -> `Mark In Transit` -> `Mark Delivered` -> `released`.
  - Reloaded page and verified persistence from `AGRIMARKET_STATE_FILE`.
  - Submitted over-quantity offer (`9999999`) -> verified `[role="alert"]` error banner.
  - Verified zero overflow at `768x1024` and `375x812`; captured `test-results/agrimarket-desktop.png` and `test-results/agrimarket-mobile.png`.
  - Zero page errors and zero unexpected console errors.
