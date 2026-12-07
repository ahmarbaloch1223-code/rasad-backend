# MongoDB Data Model

## Collections

- users
- addresses
- staff
- roles
- refresh_tokens
- otp_requests
- password_resets
- categories
- brands
- products
- warehouses
- inventories
- stock_movements
- carts
- orders
- order_timelines
- deliveries
- zones
- delivery_slots
- payments
- wallet_ledgers
- credit_limits
- credit_ledgers
- invoices
- promo_codes
- banners
- notifications
- notification_inbox
- support_tickets
- audit_logs

## Naming and money

All schema IDs use MongoDB ObjectIds internally. Public API IDs use strings. Monetary values use integer paisa or Decimal128; floating-point fields are prohibited.

## Required indexes

Create indexes for unique phones, emails, SKUs, barcodes, slugs, order numbers, idempotency keys, refresh token hashes, warehouse/product combinations, order/user/status/date queries, and low-stock queries. TTL indexes should be configured for OTP records and expired refresh/password reset records.

## Relationships

Relationships use ObjectId references. Order items, address snapshots, and product price snapshots are embedded into orders to preserve historical integrity. Money ledgers use append-only documents for auditability.
