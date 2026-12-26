# Security Audit — AgriMarket

## Verified Controls
- **Strict Input Validation**: `Number.isFinite` and positive bounds on all numeric inputs; non-empty trimmed strings; `VALID_DISPATCH` enum check; extra fields stripped on `createListing`.
- **State-Machine Integrity**: Prevents double-accepting offers, stock overselling, reverting delivered orders, and disputing released escrow orders.
- **CORS Allowlisting**: Configured `CORS_ORIGINS` (default `http://localhost:5104,http://127.0.0.1:5104`).

## Unresolved Risks
- **No Authentication / RBAC**: All endpoints remain unauthenticated; `farmerName` and `buyerName` are caller-supplied strings.
- **Unused Dependencies**: `@prisma/client`, `bullmq`, `ioredis`, `meilisearch` remain in `backend/package.json` without runtime wiring.
