# Database and Data Model — AgriMarket: Agricultural Trading Network (A04)

**Verification Status:** `IMPLEMENTED AND VERIFIED`

## 1. Database Technology
- Infrastructure images: getmeili/meilisearch:v1.12, postgres:16-alpine, redis:7-alpine

## 2. Detected Entities / Tables
- `User`
- `Listing`
- `Offer`
- `Order`

## 3. Entity Relationship Diagram
```mermaid
erDiagram
    User {
        int id PK
    }
    Listing {
        int id PK
    }
    Offer {
        int id PK
    }
    Order {
        int id PK
    }
```

## 4. Migrations & Seed Data
- Schema creation and seed data are executed during service startup or via project migration commands documented in `DEVELOPMENT_AND_SETUP.md`.
