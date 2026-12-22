# AgriMarket — Testing Guide

```bash
# Backend build & unit/controller tests
cd backend && npm run build && npm test

# Frontend type-check & Next.js build
cd frontend && npx tsc --noEmit && npm run build

# Live Playwright E2E (with backend on :8105 and Next.js on :5104)
cd frontend && node e2e-verify.mjs
```
