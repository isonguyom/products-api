# Backend Data Flows

This document describes the principal request and asynchronous processing flows in the Products API.

## 1. Standard HTTP Request Flow

```mermaid
flowchart TD
    Client[API Client] --> Logging[Request Logging and Request ID]
    Logging --> Middleware[Security, CORS and Body Parsing]
    Middleware --> Router[Express Route]
    Router --> Protection[Authentication and Validation]
    Protection --> Controller[Controller]
    Controller --> Service[Application Service]
    Service --> Data[Repository or Model]
    Data --> Database[(Database)]
    Database --> Data
    Data --> Service
    Service --> Controller
    Controller --> Response[HTTP Response]

    Router -. Error .-> ErrorHandler[Central Error Handler]
    Protection -. Error .-> ErrorHandler
    Controller -. Error .-> ErrorHandler
    Service -. Error .-> ErrorHandler
    Data -. Error .-> ErrorHandler
    ErrorHandler --> Response
```

The general request lifecycle is:

1. A client sends an HTTP request.
2. Request logging assigns a request ID.
3. Security, CORS and body-parsing middleware process the request.
4. Express selects the matching route.
5. Route middleware performs authentication or validation where required.
6. The controller handles the HTTP-level operation.
7. Services execute the relevant business logic.
8. Repositories or models access the appropriate data store.
9. The controller returns the HTTP response.
10. Errors are passed to centralized error handling.

Not every route uses the same authentication or validation middleware.

## 2. Authentication Flow

```mermaid
flowchart TD
    Client[Client] --> AuthRoute[Authentication Route]
    AuthRoute --> Validation[Request Validation]
    Validation --> AuthController[Authentication Controller]
    AuthController --> AuthService[Authentication Service]
    AuthService --> UserDB[(PostgreSQL User Data)]
    UserDB --> AuthService
    AuthService --> Token[Token Generation]
    Token --> Response[Authentication Response]
    Response --> Client
```

The authentication endpoints support registration, login, token refresh, logout, current-user retrieval and password recovery.

Protected endpoints use bearer-token authentication where configured.

## 3. Order Creation Flow

Order creation is a transactional business operation.

The client submits an order with an `Idempotency-Key` header. The order service coordinates customer, product, order and outbox records.

```mermaid
flowchart TD
    Client[Authenticated Client] --> Route[POST /api/orders]
    Route --> Controller[Order Controller]
    Controller --> Service[Order Service]
    Service --> Customer[Resolve Customer]
    Customer --> Transaction[Begin PostgreSQL Transaction]
    Transaction --> Idempotency{Existing Idempotency Key?}
    Idempotency -->|Yes| Response[Return Existing Order]
    Idempotency -->|No| Products[Retrieve Products and Current Prices]
    Products --> Order[Create Order]
    Order --> Items[Create Order Items]
    Items --> Outbox[Create order.created Outbox Event]
    Outbox --> Key[Store Idempotency Record]
    Key --> Commit[Commit Transaction]
    Commit --> Response
```

Important consistency properties:

- The idempotency key prevents duplicate order creation for repeated requests.
- Product prices are retrieved by the backend; the client does not supply the authoritative unit price.
- The order, order items, outbox event and idempotency record are written within the transaction.
- If the transaction fails, its database changes are rolled back.
- The order-created event is available for subsequent asynchronous processing after the transaction commits.

## 4. Webhook Processing Flow

```mermaid
flowchart TD
    Provider[External Payment Provider] --> Route[Webhook Endpoint]
    Route --> Verification[Signature and Payload Validation]
    Verification --> Transaction[Begin Database Transaction]
    Transaction --> Event[Persist Webhook Event]
    Event --> Outbox[Persist Outbox Event]
    Outbox --> Commit[Commit Transaction]
    Commit --> Response[HTTP 200 Response]
    Commit --> Worker[Webhook Worker]
    Transaction -. Unique Constraint Conflict .-> Duplicate[Recognize Duplicate Event]
    Duplicate --> Response
```

The webhook endpoint accepts an incoming event and persists it together with an outbox event.

A duplicate event is recognized through the database uniqueness constraint and receives a successful duplicate response rather than being persisted again.

The webhook worker handles subsequent asynchronous processing.

## 5. Product Update Delivery

The API supports product update retrieval through ordinary HTTP requests, long polling and Server-Sent Events.

```mermaid
flowchart TD
    Client[Client] --> Endpoint[Product Update Endpoint]
    Endpoint --> Auth[Authentication]
    Auth --> Query[Retrieve Product Updates]
    Query --> Database[(PostgreSQL)]
    Database --> Query
    Query --> Response[HTTP Update Response]
    Response --> Client
    Auth --> Stream[SSE Connection]
    Stream --> Events[Product Update Events and Heartbeats]
    Events --> Client
```

The available delivery mechanisms are:

- **Polling:** The client requests updates when needed.
- **Long polling:** The server holds the request while waiting for updates.
- **Server-Sent Events:** The server maintains a connection and sends events over an HTTP stream.

The SSE endpoint sends an initial connection event and periodic heartbeat comments. Product update event details should be kept consistent with the actual implementation.

## 6. Background Job and Outbox Flow

```mermaid
flowchart TD
    BusinessOperation[Business Transaction] --> Database[(PostgreSQL)]
    Database --> Outbox[Persist Outbox Event in Transaction]
    Outbox --> Commit[Commit Transaction]
    Commit --> Processor[Outbox Processor]
    Processor --> Queue[Background Queue]
    Queue --> Worker[Background Worker]
    Worker --> Result[Processing Result]
```

The transactional outbox addresses the problem of committing database changes while also needing to publish or schedule asynchronous work.

Instead of relying on a separate event publication operation inside the business transaction, the application records an outbox event in the same database transaction.

After commit, the outbox processor can discover and process the event.

BullMQ workers handle background order and webhook jobs. Failed-job handling is supported through the configured failed-job queue.

## 7. File Upload Flow

```mermaid
flowchart TD
    Client[Authenticated Client] --> Route[Upload Route]
    Route --> Middleware[Multipart Upload Middleware]
    Middleware --> Controller[Upload Controller]
    Controller --> Storage[Cloudflare R2 Storage]
    Storage --> Controller
    Controller --> Result[Upload Metadata Response]
    Result --> Client
```

The upload endpoint receives a file through multipart form data and stores it in Cloudflare R2.

The API returns file metadata, including the filename, original filename, MIME type, size and storage-related information.

A separate download endpoint retrieves stored files using the requested filename.

## 8. Data Store Responsibilities

| Data store or service | Main responsibility |
|---|---|
| PostgreSQL | Relational application data, orders, users and transactional records |
| MongoDB | MongoDB-backed product documents |
| Redis | Shared queue and WebSocket infrastructure |
| Cloudflare R2 | Uploaded object storage |
| BullMQ | Background job scheduling and processing |
| Prometheus | Metrics collection |

## 9. Important Consistency Boundaries

- PostgreSQL transactions protect related relational writes.
- Idempotency keys protect operations against duplicate requests.
- The transactional outbox records events atomically with their originating database changes.
- Background workers process asynchronous work separately from HTTP request handling.
- MongoDB and PostgreSQL are separate persistence systems; a transaction in one does not automatically make changes in the other atomic.
- External storage operations are not automatically part of a PostgreSQL transaction.

These boundaries should be considered when designing retries, recovery procedures and failure handling.