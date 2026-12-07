# Architecture

Rasad is a NestJS modular monolith backed by MongoDB Atlas.

## Request flow

Client → Helmet/CORS → ValidationPipe → Guards → Controller → Service → Repository → Mongoose → MongoDB

Cross-cutting concerns use global filters and interceptors:

- consistent API response and error shapes
- DTO validation and whitelist enforcement
- request throttling
- Swagger documentation
- structured health checks

## Module boundaries

App and Admin route namespaces are separate. Customer authentication and staff RBAC remain isolated. Shared catalog, inventory, order, and payment logic is implemented in feature services and repositories.

## Transaction boundary

Order placement and stock reservations use MongoDB sessions and transactions on an Atlas replica set. Idempotency keys make order creation retry-safe.

## Provider boundaries

SMS, OTP, push, email, WhatsApp, storage, and payment integrations use interfaces so implementations can be replaced without changing business modules.
