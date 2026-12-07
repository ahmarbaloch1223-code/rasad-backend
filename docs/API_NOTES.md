# API Notes

## Status compatibility

Admin status labels use `New`, `Confirmed`, `Packing`, `Out for delivery`, `Delivered`, `Cancelled`, and `Returned`. Mobile statuses use `placed`, `confirmed`, `packed`, `out_for_delivery`, `delivered`, and `cancelled`. Canonical stored values are the uppercase enum names.

## Frontend alignment decisions

- Existing mobile category and product IDs remain usable as public identifiers.
- Existing mobile demo amounts are treated as PKR in the frontend but are converted to integer paisa in API/seed storage.
- Existing admin role names are preserved.
- Ambiguities discovered during implementation will be appended here.

## Phase 2 implementation notes

- App signup collects a name, business name, email, Pakistani mobile number, and password; it creates a session immediately and does not send or require verification codes.
- App login accepts email or Pakistani mobile number with the account password. Passwords are stored as bcrypt hashes.
- Refresh tokens rotate and are stored as SHA-256 hashes.
- Staff accounts lock for 15 minutes after five failed passwords. The lock count is reset after successful authentication.
- App and Admin tokens include separate `aud` audiences and are rejected across route namespaces.
- The password reset endpoint is currently a safe stub until email delivery is implemented.

## Phase 3 implementation notes

- Product and transaction amounts use integer paisa internally.
- Existing mobile fields `imageTone`, `image`, and numeric product totals remain presentation concerns and are not stored in MongoDB.
- Mobile variants `single` and `carton` map to product `variants[].id` and `variants[].pricePaisa`.
- Inventory operations reject negative on-hand stock and reservation above on-hand stock.
- Catalog search uses MongoDB text indexes for product name, SKU, and barcode; filtering and pagination use explicit product indexes.
- The app catalog returns active products and categories; admin archive operations use soft deletion.

## Phase 4 implementation notes

- Order placement uses a MongoDB session/transaction so cart clearing, reservation, order creation, and timeline creation complete together.
- Idempotency is enforced with a unique order `idempotencyKey` and a lookup before transaction execution.
- Stock is reserved on placement, committed when dispatched, and released on cancellation.
- Existing mobile order status `placed` maps to canonical `NEW`, `packed` to `PACKING`, and `out_for_delivery` remains unchanged.
- Delivery fees follow the existing mobile default: free above 5,000 PKR, otherwise 350 PKR.
- Order item names and prices are embedded snapshots at placement time.
- Customer cancellation is restricted to `NEW` and `CONFIRMED` states.

## Phase 5 implementation notes

- All money values are represented by integer paisa fields and no implementation accepts floating-point monetary amounts.
- Wallet balances are maintained on the customer document, while every balance change is append-only in `wallet_ledgers`.
- Wallet and credit ledger entries are retry-safe using unique `idempotencyKey` values.
- COD, wallet and card payments are represented by the existing admin payment labels.
- Online payment providers implement a replaceable interface; the current implementation is a mock provider.
- Refund operations update the payment record and invoke the provider refund abstraction.

## Phase 6 implementation notes

- Promotion codes support percent, fixed paisa, and free-delivery rules. Usage and validity are checked in the promotion model workflow.
- Existing admin promo states `Active`, `Scheduled`, and `Draft` map to canonical promotion states.
- Notification channels use a replaceable provider interface; development delivery uses console logging.
- Order status notifications can reuse the campaign/inbox data model and console provider in later order integration.
- Support tickets preserve app/admin sender types and timestamps in embedded message history.

## Phase 7 implementation notes

- Report totals remain integer paisa internally and are grouped through MongoDB aggregation pipelines.
- Dashboard KPI trends compare the selected period with the preceding unbounded archive period; finer period-over-period windows can be layered later.
- Sales aggregation is grouped by Asia/Karachi date while stored timestamps remain UTC.
- Settings changes are appendingly audited with actor, entity, before/after data, and IP address.
- Audit log listing supports action, entity, actor, and pagination filters.

## Phase 8 implementation notes

- Every HTTP response includes `x-request-id`; callers may provide their own ID or receive a generated UUID.
- Request bodies, query parameters, and route parameters reject MongoDB operator keys and dotted keys.
- App registration/login and admin login endpoints use stricter in-memory throttling in addition to the global API limit.
- Swagger is available at `/docs` and OpenAPI JSON at `/docs-json`; `npm run export-openapi` also writes `docs/openapi.json`.
- Docker runs only the API service. MongoDB remains external through MongoDB Atlas and `MONGODB_URI`.
- Seed data is idempotent and uses upserts rather than database drops or destructive cleanup.
