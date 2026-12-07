# Rasad Backend

NestJS + TypeScript API for the Rasad grocery and retail ordering platform. It serves the customer mobile app and the admin dashboard.

## Stack

- Node.js LTS, NestJS, TypeScript strict
- MongoDB Atlas + Mongoose
- JWT authentication, Swagger/OpenAPI
- Helmet, CORS allowlist, throttling, global validation
- Pino-compatible structured logging and health checks

## Prerequisites

- Node.js 22 LTS or later
- npm 10 or later
- A MongoDB Atlas cluster

## Setup

1. Create an Atlas cluster and database named `rasad`.
2. Create a database user and allow your development IP through Atlas Network Access.
3. Copy `.env.example` to `.env` and replace placeholders:

```bash
cp .env.example .env
```

4. Install dependencies and start:

```bash
npm install
npm run start:dev
```

The API is available at `http://localhost:4000/api/v1`, Swagger at `http://localhost:4000/docs`, and health checks at `http://localhost:4000/health`.

## Scripts

- `npm run start:dev` — development server with watch
- `npm run start:prod` — production server
- `npm run build` — compile
- `npm run typecheck` — strict TypeScript validation
- `npm run lint` — lint
- `npm run lint:fix` — lint and fix
- `npm run format` — format source and tests
- `npm test` — unit tests
- `npm run test:e2e` — end-to-end tests
- `npm run seed` — seed demo data

## Architecture

`src/common` contains cross-cutting HTTP infrastructure. Feature modules live in `src/modules`. Provider interfaces and implementations live in `src/providers`. See `docs/ARCHITECTURE.md` and `docs/DATA_MODEL.md`.

## Conventions

- REST under `/api/v1/app/*` or `/api/v1/admin/*`
- DTO validation on every input
- Thin controllers and service/repository business logic
- Integer paisa or Decimal128 for monetary values
- UTC timestamps internally; clients display Asia/Karachi time
- Consistent `{ success, data, meta?, error? }` response shape

## Deployment

Provide environment variables through your hosting provider. Never deploy a real `.env` or commit secrets. Use a MongoDB Atlas replica set if MongoDB transactions are required.

## Docker

Create `.env`, then run:

```bash
docker compose up --build
```

The compose file starts only the API. Configure `MONGODB_URI` for MongoDB Atlas; no local MongoDB container is included.

## API exports

- Swagger UI: `http://localhost:4000/docs`
- OpenAPI JSON: `http://localhost:4000/docs-json`
- Export locally: `npm run export-openapi`

## Seed demo data

The seed creates Pakistani demo categories, brands, products, warehouses, inventory, customers, riders, staff roles, settings, and a default Super Admin.

```bash
npm run seed
```
