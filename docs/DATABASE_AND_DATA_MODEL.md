# Database & Data Model — AgriMarket

`backend/prisma/schema.prisma` defines unused Prisma models; runtime state uses `MarketSnapshot` (`ListingItem`, `OfferItem`, `OrderItem`) persisted atomically via `AGRIMARKET_STATE_FILE`.
