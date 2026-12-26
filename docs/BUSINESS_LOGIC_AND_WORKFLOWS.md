# Business Logic & Workflows — AgriMarket

1. Publish listings with validated stock and asking price.
2. Submit offers <= available stock; accept (creating escrow order & deducting stock) or reject.
3. Advance dispatch (`scheduled -> in_transit -> delivered`), releasing escrow only when no dispute is open.
