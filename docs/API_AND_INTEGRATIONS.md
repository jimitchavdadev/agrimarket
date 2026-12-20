# API and Integrations — AgriMarket: Agricultural Trading Network (A04)

**Verification Status:** `IMPLEMENTED AND VERIFIED`

## 1. API Architecture
JSON-over-HTTP REST API serving the frontend application and automated test clients.

## 2. Detected Endpoints
- `GET /api/v1/health`
- `GET /api/v1/listings`
- `POST /api/v1/listings`
- `GET /api/v1/offers`
- `POST /api/v1/offers`
- `POST /api/v1/offers/:id/accept`
- `GET /api/v1/orders`
- `PATCH /api/v1/orders/:id/dispatch`
- `POST /api/v1/orders/:id/dispute`

## 3. Validation & Error Responses
- Malformed JSON or missing required parameters return `400 Bad Request` or `422 Unprocessable Entity`.
- Missing resources return `404 Not Found`.
