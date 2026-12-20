# Codebase Guide — AgriMarket: Agricultural Trading Network (A04)

**Verification Status:** `IMPLEMENTED AND VERIFIED`

## 1. Directory & File Inventory
Total tracked source/config files (excluding `node_modules`, `.next`, `.git`, build caches): **29**

```text
.dockerignore
.gitignore
API.md
CHANGELOG.md
DATABASE.md
DECISIONS.md
DEPLOYMENT.md
DEVELOPMENT.md
PROJECT_STATUS.md
README.md
ROADMAP.md
SYSTEM_DESIGN.md
TESTING.md
docker-compose.yml
backend/package-lock.json
backend/package.json
backend/tsconfig.json
backend/prisma/schema.prisma
backend/src/main.ts
backend/src/market.controller.ts
backend/src/market.service.ts
backend/src/market.spec.ts
frontend/next-env.d.ts
frontend/package-lock.json
frontend/package.json
frontend/tsconfig.json
frontend/src/app/layout.tsx
frontend/src/app/page.tsx
scripts/check_line_limit.sh
```

## 2. Entry Points & Key Files
- **Frontend entry/pages:**
- `frontend/src/app/page.tsx`
- **Test suites:**
- `backend/src/market.spec.ts`

## 3. Dependency Management
- **Backend packages:** @nestjs/common, @nestjs/core, @nestjs/platform-express, @opentelemetry/api, @prisma/client, @types/node, bullmq, ioredis, meilisearch, prisma, reflect-metadata, rxjs, typescript, vitest
- **Frontend packages:** @types/node, @types/react, @types/react-dom, next, react, react-dom, typescript, vitest
