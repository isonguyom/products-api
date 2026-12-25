# Backend Structure

## 1. Architectural Style

The application follows a **modular monolith** architecture.

It is deployed as one Express.js application, but its code is separated into areas responsible for HTTP handling, business logic, domain models, persistence, background processing and infrastructure.

This provides clear internal boundaries without introducing the operational complexity of separately deployed microservices.

## 2. High-Level Request Architecture

```mermaid
flowchart TD
    Client[API Client]
    Middleware[Express Middleware]
    Routes[Route Modules]
    Controllers[Controllers]
    Services[Application Services]
    Persistence[Repositories and Models]
    Databases[(PostgreSQL / MongoDB / Redis)]

    Client --> Middleware
    Middleware --> Routes
    Routes --> Controllers
    Controllers --> Services
    Services --> Persistence
    Persistence --> Databases
```

## 3. Main Directories

| Directory | Responsibility |
|---|---|
| `application/` | Application-level use cases and error handling |
| `config/` | Environment configuration and database connections |
| `controllers/` | HTTP request handling and response formatting |
| `domain/` | Domain models and read models |
| `middleware/` | Cross-cutting HTTP middleware |
| `migrations/` | Database migration files |
| `models/` | Sequelize and Mongoose persistence models |
| `mongodb/` | MongoDB-related functionality |
| `monitoring/` | Metrics and monitoring configuration |
| `processors/` | Background event processing, including the outbox |
| `queues/` | BullMQ queue definitions |
| `repositories/` | Data-access abstractions and mapping |
| `routes/` | Express route definitions |
| `services/` | Application services and integrations |
| `sql/` | SQL scripts and database-specific resources |
| `strategies/` | Strategy-based implementations |
| `tests/` | Automated tests and fixtures |
| `uploads/` | Local upload storage |
| `utils/` | Shared utilities, logging and application errors |
| `validators/` | Input validation |
| `workers/` | Background job workers |
| `docs/` | API, architecture, operational and maintenance documentation |

The directories represent areas of responsibility. Not every directory is necessarily involved in every request.

## 4. Application Entry Points

### `server.js`

The main application startup and shutdown entry point.

Its responsibilities include:

- Loading environment configuration.
- Authenticating the PostgreSQL connection.
- Synchronizing Sequelize models.
- Connecting to MongoDB.
- Initializing the HTTP server.
- Initializing WebSocket communication.
- Starting background workers and the outbox processor when enabled.
- Handling `SIGINT` and `SIGTERM` through graceful shutdown.

The HTTP server starts only after the required database connections have been established.

### `app.js`

The Express application configuration.

Its responsibilities include:

- Registering request logging and request IDs.
- Exposing application metrics.
- Configuring Helmet and CORS.
- Parsing JSON request bodies.
- Mounting Swagger UI.
- Registering API route modules.
- Handling unknown routes.
- Providing centralized error handling.

Keeping application configuration separate from server startup makes the Express application easier to organize and test.

## 5. API Route Modules

The application mounts the following route groups:

| Route prefix | Responsibility |
|---|---|
| `/api/health` | Liveness and readiness checks |
| `/api/products` | PostgreSQL-backed products |
| `/api/mongo/products` | MongoDB-backed products |
| `/api/auth` | Registration, login, tokens and password recovery |
| `/api/admin` | Administrative operations |
| `/api/customers` | Customer account linking |
| `/api/orders` | Order operations |
| `/api/uploads` | File upload and download |
| `/api/external-products` | External product API integration |
| `/api/webhooks` | Incoming webhook events |
| `/api/notifications` | User notifications |
| `/api/metrics` | Prometheus metrics |
| `/api/docs` | Swagger UI |

The OpenAPI specification is maintained at `docs/api/openapi.yaml`.

## 6. Persistence and Infrastructure

The application uses multiple infrastructure components:

- **PostgreSQL:** Relational application data managed through Sequelize.
- **MongoDB:** Document-oriented product data managed through Mongoose.
- **Redis:** Shared infrastructure used by queues and WebSocket communication.
- **BullMQ:** Background job queues and workers.
- **Cloudflare R2:** External object storage for uploaded files.
- **Prometheus:** Application metrics collection.
- **Grafana:** Metrics visualization.

These components have different responsibilities and should not be treated as interchangeable data stores.

## 7. Background Processing

Background processing is controlled by `ENABLE_BACKGROUND_PROCESSING`.

When enabled, the application initializes:

- Order workers.
- Webhook workers.
- Order, webhook and failed-job queues.
- The transactional outbox processor.

The outbox processor runs periodically. It processes events persisted by application transactions, helping separate database commits from subsequent asynchronous work.

When background processing is disabled, the HTTP application can start without initializing these workers and queues.

## 8. Logging, Errors and Observability

The application uses structured logging through Pino.

HTTP requests receive generated request IDs, which are also returned through the `X-Request-Id` response header.

The Express application includes:

- Request logging.
- Application metrics.
- Health endpoints.
- A centralized 404 handler.
- A centralized error handler.

Operational errors return their defined status and message. Unexpected errors are logged internally and return a generic HTTP 500 response rather than exposing internal implementation details.

## 9. Graceful Shutdown

On `SIGINT` or `SIGTERM`, the application:

1. Stops accepting new HTTP connections.
2. Stops scheduling new outbox processing cycles.
3. Waits for an active outbox cycle to finish.
4. Closes WebSocket resources.
5. Closes BullMQ workers and queues.
6. Closes PostgreSQL and MongoDB connections.
7. Closes Redis.

This reduces the risk of abandoning active work or leaving connections open during shutdown.

## 10. Architectural Boundaries

The intended separation of responsibilities is:

- Routes define HTTP endpoints and middleware composition.
- Controllers translate HTTP requests into application operations.
- Services coordinate business operations.
- Repositories and models handle persistence.
- Domain and application modules hold business concepts and use cases.
- Workers and processors handle asynchronous work.
- Infrastructure configuration remains separate from business logic.

The project is a modular monolith, not a collection of independently deployed microservices.