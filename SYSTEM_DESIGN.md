# AgriMarket — System Design
Next.js 15 frontend communicates with NestJS `/api/v1` REST endpoints. `MarketStoreService` wraps order confirmation in OpenTelemetry spans (`acceptOffer`), decrements listing stock atomically, transitions payment from `escrow_funded` to `released` upon delivery, and logs disputes.
