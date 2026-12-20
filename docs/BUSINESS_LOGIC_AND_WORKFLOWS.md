# Business Logic and Workflows — AgriMarket: Agricultural Trading Network (A04)

**Verification Status:** `IMPLEMENTED AND VERIFIED`

## 1. Core Domain Workflows
```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant API as Backend API
    participant DB as Database
    U->>FE: Submit domain action / query
    FE->>API: HTTP Request (JSON)
    API->>API: Validate & compute domain rules
    API->>DB: Persist / Query state
    DB-->>API: Rows / Result
    API-->>FE: JSON Response
    FE-->>U: Updated UI state
```

## 2. Implemented Feature Summary
# AgriMarket — Project Status
- **Phase**: Phase 10 — Verification & Git Delivery (In Progress)
- **Branch**: `dev`
- **Implemented**: NestJS `MarketStoreService` & `MarketController` with OpenTelemetry spans, Prisma PostgreSQL schema, Next.js 15 frontend, Vitest suite, Docker Compose.

