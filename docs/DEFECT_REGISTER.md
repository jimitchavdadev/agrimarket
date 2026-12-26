# Defect Register — AgriMarket

| ID | Severity | Affected Feature | Description & Root Cause | Fix Applied | Verification | Status |
|---|---|---|---|---|---|---|
| AM-001 | P1 | `acceptOffer` | Missing `offer.status === "pending"` and stock sufficiency checks allowed double-orders and overselling. | Added `ConflictException` guards for non-pending offers and insufficient stock. | `market.spec.ts` | Fixed |
| AM-002 | P1 | Validation & Status Codes | `NaN`/`undefined` bypassed `<= 0`; arbitrary `dispatchStatus` accepted; blanket `NotFoundException`. | Added `Number.isFinite`, trimmed strings, `VALID_DISPATCH`, `BadRequestException`/`NotFoundException`/`ConflictException`. | `market.spec.ts` + `e2e-verify.mjs` | Fixed |
| AM-003 | P1 | Frontend Workflows | Missing listing form, custom offer price, `in_transit`, `reject`, `dispute`, and error handling. | Built `ListingForm.tsx`, `api.ts`, `globals.css`, full `page.tsx` controls & `[role="alert"]`. | `e2e-verify.mjs` + `next build` | Fixed |
| AM-004 | P1 | Persistence | State was volatile RAM only. | Added `AGRIMARKET_STATE_FILE` atomic JSON persistence (`market.persistence.ts`). | `market.spec.ts` + reload E2E | Fixed |
| AM-005 | P2 | CORS & Docs | Wildcard `enableCors()`; fabricated Prisma/Redis/Meilisearch/Docker claims in docs. | Configured `CORS_ORIGINS` allowlist; updated all docs truthfully. | Inspection | Fixed |
