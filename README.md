# Products API

A Node.js and Express backend application demonstrating practical backend engineering concepts, including REST API development, authentication, relational and document databases, background processing, caching, real-time communication, file storage, webhooks, observability, and production-oriented architecture.

## Features

- RESTful API development with Express.
- PostgreSQL database integration using Sequelize.
- MongoDB integration using Mongoose.
- Authentication and authorization with JWT.
- Password hashing and refresh-token management.
- Input validation with Zod.
- Order management and idempotent request handling.
- Redis-backed background jobs using BullMQ.
- Transactional outbox processing.
- Webhook signature verification and event handling.
- File uploads and Cloudflare R2 integration.
- Product update delivery using polling, long polling, and Server-Sent Events.
- WebSocket communication.
- API documentation with OpenAPI and Swagger UI.
- Structured logging with Pino.
- Prometheus metrics and Grafana monitoring.
- Docker-based infrastructure and Nginx load balancing.

## Technology Stack

| Area | Technologies |
|---|---|
| Runtime | Node.js |
| Backend framework | Express |
| Relational database | PostgreSQL |
| ORM | Sequelize |
| Document database | MongoDB |
| ODM | Mongoose |
| Caching and queues | Redis, BullMQ |
| Validation | Zod |
| Authentication | JWT, bcrypt |
| Real-time communication | WebSocket, Server-Sent Events |
| File storage | Cloudflare R2, AWS SDK |
| API documentation | OpenAPI 3.0, Swagger UI |
| Logging | Pino |
| Monitoring | Prometheus, Grafana |
| Testing | Node.js Test Runner, Supertest |
| Containerization | Docker, Docker Compose |
| Reverse proxy | Nginx |

## Project Structure

```text
products-api/
├── application/       # Application-level workflows
├── config/            # Environment, database and infrastructure configuration
├── controllers/       # HTTP request handlers
├── docs/              # API, architecture and operational documentation
├── domain/            # Domain-level logic
├── middleware/        # Express middleware
├── migrations/        # Database migrations
├── models/            # Sequelize and Mongoose models
├── mongodb/           # MongoDB-related configuration and utilities
├── monitoring/        # Prometheus, Grafana and Nginx configuration
├── processors/        # Background and event processors
├── queues/            # BullMQ queue definitions
├── repositories/      # Data access layer
├── routes/            # API route definitions
├── scripts/           # Utility and migration scripts
├── services/          # Business and integration services
├── tests/             # Automated tests
├── uploads/           # Local upload storage
├── utils/             # Shared utilities
├── validators/        # Request and data validation
├── workers/           # Background job workers
├── app.js             # Express application configuration
├── server.js          # Application startup and shutdown
├── compose.yaml       # Docker Compose infrastructure
├── Dockerfile
├── package.json
└── docs/api/openapi.yaml
```

## Prerequisites

For local development:

- Node.js and npm.
- PostgreSQL.
- MongoDB.
- Redis.
- Git.

For containerized development:

- Docker Engine.
- Docker Compose plugin.

## Installation

Clone the repository and enter the project directory:

```bash
git clone <repository-url>
cd products-api
```

Install dependencies:

```bash
npm install
```

## Environment Configuration

Create your local environment file from the supplied template:

```bash
cp .env.example .env
```

Update `.env` with your local configuration.

The application validates environment variables through `config/env.js` and exits when required configuration is invalid.

### Required configuration

At minimum, configure:

| Variable | Purpose |
|---|---|
| `PORT` | HTTP server port |
| `DB_NAME` | PostgreSQL database name |
| `DB_USER` | PostgreSQL username |
| `DB_PASSWORD` | PostgreSQL password |
| `DB_HOST` | PostgreSQL host |
| `DB_PORT` | PostgreSQL port |
| `MONGODB_URI` | MongoDB connection URI |
| `JWT_SECRET` | JWT signing secret, at least 32 characters |

Other variables support SMTP, Redis, Cloudflare R2, external API integrations, webhook verification, and logging.

See `.env.example` for the available configuration options.

**Security:** Never commit `.env` or real credentials. Use secure environment-variable management for production deployments.

## Database Setup

### PostgreSQL

Create the application database and configure the PostgreSQL connection variables in `.env`.

For local PostgreSQL installations, the default port is `5432`.

If using the PostgreSQL service from the supplied Docker Compose configuration, the host port is `5433`, mapped to container port `5432`.

### MongoDB

Ensure MongoDB is running and configure `MONGODB_URI`.

The supplied Compose configuration exposes MongoDB on `127.0.0.1:27017`.

### Redis

Ensure Redis is running and configure:

```env
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
```

## Database Migrations

Run the migration script:

```bash
npm run migrate
```

The script applies pending migrations through the configured Umzug migrator.

Review migration files before applying schema changes in production.

## Running the Application

Start the application:

```bash
npm run dev
```

By default, the application listens on:

```text
http://localhost:8080
```

The application connects to its configured infrastructure during startup.

## API Documentation

Open Swagger UI:

```text
http://localhost:8080/api/docs
```

The OpenAPI specification is maintained at:

```text
docs/api/openapi.yaml
```

The specification describes available endpoints, authentication requirements, request parameters, request bodies, response schemas, and error responses.

## Important API Endpoints

| Resource | Base path |
|---|---|
| Health checks | `/api/health` |
| Authentication | `/api/auth` |
| PostgreSQL products | `/api/products` |
| MongoDB products | `/api/mongo/products` |
| Orders | `/api/orders` |
| Customers | `/api/customers` |
| Notifications | `/api/notifications` |
| File uploads | `/api/uploads` |
| External products | `/api/external-products` |
| Webhooks | `/api/webhooks` |
| Administration | `/api/admin` |
| Prometheus metrics | `/api/metrics` |

Consult Swagger UI for the complete endpoint reference.

## Testing

Run the automated test suite:

```bash
npm test
```

The project uses the Node.js built-in test runner and Supertest for HTTP-level testing.

Where required, configure a separate test database using `TEST_DB_NAME`.

## Code Quality

Run ESLint:

```bash
npm run lint
```

Apply automatic fixes where supported:

```bash
npm run lint:fix
```

## Docker Compose

The Compose configuration defines:

- Two API instances.
- Nginx reverse proxy and load balancing.
- PostgreSQL primary and replica services.
- MongoDB.
- Redis.
- Prometheus.
- Grafana.

### Docker environment preparation

Create `.env` and configure the required values.

In addition to the variables in `.env.example`, Compose requires:

```env
REPLICATION_PASSWORD=replace_with_a_secure_replication_password
```

### Build the API image

The Compose file references `products-api:lesson21`. Build an image with that tag:

```bash
docker build -t products-api:lesson21 .
```

### Start the infrastructure

```bash
docker compose up -d
```

Check service status:

```bash
docker compose ps
```

View logs:

```bash
docker compose logs -f
```

Stop the services:

```bash
docker compose down
```

To remove persistent volumes as well, use:

```bash
docker compose down -v
```

**Warning:** Removing volumes deletes persisted database and monitoring data. Do not use `-v` when you need to preserve that data.

### Docker service URLs

| Service | Local address |
|---|---|
| API through Nginx | `http://localhost:8080` |
| PostgreSQL host connection | `localhost:5433` |
| MongoDB | `localhost:27017` |
| Prometheus | `http://localhost:9090` |
| Grafana | `http://localhost:3000` |

Redis and the PostgreSQL replica are available internally through the Compose network.

## Health Checks and Monitoring

Health endpoints:

- `GET /api/health`
- `GET /api/health/live`
- `GET /api/health/ready`

Prometheus metrics:

```text
GET /api/metrics
```

When the Docker Compose monitoring services are running:

- Prometheus: `http://localhost:9090`
- Grafana: `http://localhost:3000`

## Background Processing

The application uses Redis and BullMQ for background jobs.

Background processing can be controlled with:

```env
ENABLE_BACKGROUND_PROCESSING=true
```

Set it to `false` when background workers should not start with the application process.

The application also includes outbox processing for durable event handling.

## Architecture and Operational Documentation

Additional technical documentation is available under `docs/`.

Important references:

- `docs/api/openapi.yaml` — OpenAPI specification.
- `docs/architecture/backend-structure.md` — Backend structure.
- `docs/architecture/data-flow.md` — Application data flow.
- `docs/architecture/database-schema.md` — Database models and relationships.
- `docs/architecture/decisions/` — Architecture Decision Records.
- `docs/system-design/` — System design documentation.
- `docs/runbooks/` — Operational troubleshooting procedures.
- `docs/reliability/` — Reliability objectives.
- `docs/maintenance/` — Maintenance guidance.

## Development Guidelines

- Keep controllers focused on HTTP request and response handling.
- Place reusable business logic in appropriate application or service modules.
- Validate external input before processing it.
- Use database transactions for operations that require atomicity.
- Use idempotency controls for operations that must not be duplicated.
- Keep secrets out of source control.
- Apply schema changes through migrations.
- Add tests when introducing or changing important behavior.
- Update API and architecture documentation when implementation contracts change.

## License

Add the project's chosen license here before distributing it publicly.