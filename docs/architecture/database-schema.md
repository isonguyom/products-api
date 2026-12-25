# Database Schema and Relationships

## 1. Overview

The backend uses two primary database systems:

- **PostgreSQL:** Relational persistence managed through Sequelize.
- **MongoDB:** Document-oriented persistence managed through Mongoose.

PostgreSQL stores the main application entities, including users, customers, products, orders, authentication records, audit logs, notifications and event-processing records.

MongoDB stores a separate collection of product documents.

The two database systems have independent persistence and transaction boundaries.

## 2. PostgreSQL Data Models

The Sequelize models are registered in `models/index.js`, where the application also defines their associations.

### 2.1 Customer

Represents a customer who can place orders and optionally be linked to a user account.

| Field | Type | Constraints |
|---|---|---|
| `id` | UUID | Primary key, generated UUID |
| `name` | STRING(150) | Required |
| `email` | STRING(255) | Required, unique |
| `user_id` | UUID | Nullable, unique, references users |

Timestamps: `created_at`, `updated_at`.

### 2.2 Product

Represents a product managed in PostgreSQL.

| Field | Type | Constraints |
|---|---|---|
| `id` | UUID | Primary key, generated UUID |
| `name` | STRING(150) | Required |
| `price` | DECIMAL(12,2) | Required, minimum 0.01 |
| `stock` | INTEGER | Required, default 0, minimum 0 |

Timestamps: `created_at`, `updated_at`.

### 2.3 Order

Represents a customer order.

| Field | Type | Constraints |
|---|---|---|
| `id` | UUID | Primary key, generated UUID |
| `customer_id` | UUID | Required |
| `status` | ENUM | `pending`, `failed`, `cancelled`, `processed` |

The default order status is `pending`.

Timestamps: `created_at`, `updated_at`.

### 2.4 OrderItem

Represents an individual product line within an order.

| Field | Type | Constraints |
|---|---|---|
| `id` | UUID | Primary key, generated UUID |
| `order_id` | UUID | Required |
| `product_id` | UUID | Required |
| `quantity` | INTEGER | Required, default 1, minimum 1 |
| `unit_price` | DECIMAL(12,2) | Required, minimum 0.01 |

The `unit_price` records the product price used when the order item is created. This preserves the historical transaction price even if the product price changes later.

Timestamps: `created_at`, `updated_at`.

### 2.5 User

Represents an authenticated application user.

| Field | Type | Constraints |
|---|---|---|
| `id` | UUID | Primary key, generated UUID |
| `name` | STRING(300) | Required, trimmed |
| `email` | STRING(400) | Required, unique, normalized to lowercase |
| `passwordHash` | STRING | Required |
| `role` | ENUM | `customer`, `admin`; default `customer` |
| `isActive` | BOOLEAN | Required, default `true` |

Timestamps: `created_at`, `updated_at`.

The stored password field contains a password hash, not a plaintext password.

### 2.6 RefreshToken

Stores refresh-token metadata associated with a user.

| Field | Type | Constraints |
|---|---|---|
| `id` | UUID | Primary key |
| `user_id` | UUID | Required, references users |
| `token_hash` | STRING | Required, unique |
| `expires_at` | DATE | Required |
| `revoked_at` | DATE | Nullable |

The model specifies cascading updates and deletion for the user reference.

Table name: `refresh_tokens`.

### 2.7 PasswordReset

Stores password-reset token metadata.

| Field | Type | Constraints |
|---|---|---|
| `id` | UUID | Primary key |
| `user_id` | UUID | Required, references users |
| `token_hash` | STRING | Required, unique |
| `expires_at` | DATE | Required |
| `used_at` | DATE | Nullable |

The model specifies cascading updates and deletion for the user reference.

Table name: `password_resets`.

### 2.8 AuditLog

Stores records of application actions for auditing.

| Field | Type | Constraints |
|---|---|---|
| `id` | UUID | Primary key |
| `userId` | UUID | Nullable |
| `action` | STRING(100) | Required |
| `resource` | STRING(100) | Nullable |
| `resourceId` | STRING(100) | Nullable |
| `details` | JSONB | Nullable |
| `ipAddress` | STRING(45) | Nullable |
| `userAgent` | TEXT | Nullable |

Table name: `AuditLogs`.

Timestamps: `created_at`, `updated_at`.

### 2.9 IdempotencyKey

Stores idempotency information for order creation.

| Field | Type | Constraints |
|---|---|---|
| `id` | UUID | Primary key |
| `customer_id` | UUID | Required |
| `key` | STRING | Required |
| `order_id` | UUID | Nullable |

A composite unique index on `(customer_id, key)` prevents the same customer from using the same idempotency key more than once.

Timestamps: `created_at`, `updated_at`.

### 2.10 OutboxEvent

Stores events that must be processed asynchronously after a database transaction commits.

| Field | Type | Constraints |
|---|---|---|
| `id` | UUID | Primary key |
| `event_type` | STRING | Required |
| `payload` | JSONB | Required |
| `status` | ENUM | `pending`, `processed`; default `pending` |
| `processed_at` | DATE | Nullable |

Timestamps: `created_at`, `updated_at`.

The event record is designed to be persisted within the same transaction as the business operation that generates it.

### 2.11 WebhookEvent

Stores incoming webhook events and their processing status.

| Field | Type | Constraints |
|---|---|---|
| `id` | UUID | Primary key |
| `provider` | STRING | Required |
| `event_id` | STRING | Required |
| `event_type` | STRING | Required |
| `payload` | JSONB | Required |
| `status` | ENUM | `pending`, `processed`, `failed`; default `pending` |
| `processed_at` | DATE | Nullable |

A composite unique index on `(provider, event_id)` prevents duplicate webhook event records from the same provider.

Timestamps: `created_at`, `updated_at`.

### 2.12 Notification

Stores notifications associated with users.

| Field | Type | Constraints |
|---|---|---|
| `id` | UUID | Primary key |
| `userId` | UUID | Required, references users |
| `type` | STRING(100) | Required |
| `title` | STRING(200) | Required |
| `message` | TEXT | Required |
| `data` | JSONB | Nullable |
| `isRead` | BOOLEAN | Required, default `false` |
| `readAt` | DATE | Nullable |
| `dedupeKey` | STRING(255) | Nullable, unique |

The user reference specifies cascading deletion.

Indexes:

- `(user_id, created_at)` supports retrieving a user's notifications in chronological order.
- `(user_id, is_read)` supports filtering notifications by read status.
- The unique `dedupeKey` supports duplicate-notification prevention when supplied.

Timestamps: `created_at`, `updated_at`.

## 3. PostgreSQL Relationships

The following relationships are explicitly registered in `models/index.js`.

| Parent | Child | Relationship | Foreign key |
|---|---|---|---|
| Customer | Order | One-to-many | `orders.customer_id` |
| Order | OrderItem | One-to-many | `order_items.order_id` |
| Product | OrderItem | One-to-many | `order_items.product_id` |
| User | Customer | One-to-one | `customers.user_id` |
| User | RefreshToken | One-to-many | `refresh_tokens.user_id` |
| User | PasswordReset | One-to-many | `password_resets.user_id` |
| User | AuditLog | One-to-many | `AuditLogs.user_id` |
| Customer | IdempotencyKey | One-to-many | `idempotency_keys.customer_id` |
| User | Notification | One-to-many | `Notifications.user_id` |

### Entity Relationship Diagram

```mermaid
erDiagram
    USER ||--o| CUSTOMER : linked_to
    USER ||--o{ REFRESH_TOKEN : has
    USER ||--o{ PASSWORD_RESET : has
    USER ||--o{ AUDIT_LOG : generates
    USER ||--o{ NOTIFICATION : receives

    CUSTOMER ||--o{ ORDER : places
    CUSTOMER ||--o{ IDEMPOTENCY_KEY : owns

    ORDER ||--o{ ORDER_ITEM : contains
    PRODUCT ||--o{ ORDER_ITEM : referenced_by

    USER {
        uuid id PK
        string name
        string email
        string passwordHash
        enum role
        boolean isActive
    }

    CUSTOMER {
        uuid id PK
        string name
        string email
        uuid user_id FK
    }

    PRODUCT {
        uuid id PK
        string name
        decimal price
        integer stock
    }

    ORDER {
        uuid id PK
        uuid customer_id FK
        enum status
    }

    ORDER_ITEM {
        uuid id PK
        uuid order_id FK
        uuid product_id FK
        integer quantity
        decimal unit_price
    }

    REFRESH_TOKEN {
        uuid id PK
        uuid user_id FK
        string token_hash
        datetime expires_at
        datetime revoked_at
    }

    PASSWORD_RESET {
        uuid id PK
        uuid user_id FK
        string token_hash
        datetime expires_at
        datetime used_at
    }

    AUDIT_LOG {
        uuid id PK
        uuid user_id
        string action
        string resource
        jsonb details
    }

    IDEMPOTENCY_KEY {
        uuid id PK
        uuid customer_id
        string key
        uuid order_id
    }

    NOTIFICATION {
        uuid id PK
        uuid user_id FK
        string type
        string title
        boolean isRead
    }
```

The diagram represents the registered Sequelize associations. Outbox events and webhook events are independent persistence models in the current association registry.

## 4. MongoDB Data Model

### MongoDB Product

The Mongoose model is defined in `models/mongo/Product.js`.

Collection name: `products`.

| Field | Type | Constraints |
|---|---|---|
| `name` | String | Required, trimmed |
| `category` | String | Required, trimmed |
| `price` | Number | Required, minimum 0 |
| `stock` | Number | Required, minimum 0, default 0 |
| `isAvailable` | Boolean | Default `true` |

Mongoose timestamps automatically maintain `createdAt` and `updatedAt`.

MongoDB documents also have the standard Mongoose `_id` identifier.

This collection is accessed through the `/api/mongo/products` route group.

## 5. Database Indexes and Constraints

The model definitions establish several important uniqueness and lookup constraints.

| Model | Index or constraint | Purpose |
|---|---|---|
| Customer | Unique `email` | Prevent duplicate customer email addresses |
| Customer | Unique `user_id` | Limit a user to one linked customer |
| User | Unique `email` | Prevent duplicate user accounts |
| RefreshToken | Unique `token_hash` | Prevent duplicate stored token hashes |
| PasswordReset | Unique `token_hash` | Prevent duplicate reset-token hashes |
| IdempotencyKey | Unique `(customer_id, key)` | Prevent duplicate idempotent requests |
| WebhookEvent | Unique `(provider, event_id)` | Prevent duplicate webhook records |
| Notification | Unique `dedupeKey` | Prevent duplicate notification keys |
| Notification | `(user_id, created_at)` | Support notification retrieval |
| Notification | `(user_id, is_read)` | Support unread/read filtering |

Some references and associations are declared in model registration while others are specified directly in model attributes. The deployed database schema and migrations should be checked when verifying physical foreign-key constraints.

## 6. Transactional Data Integrity

Order creation uses a PostgreSQL transaction to coordinate related writes.

The operation includes:

1. Checking the idempotency key.
2. Retrieving the products and their current prices.
3. Creating the order.
4. Creating order items.
5. Creating an outbox event.
6. Recording the idempotency key.
7. Committing the transaction.

If the operation fails before commit, the transaction is rolled back.

The transactional outbox ensures that the event record is committed atomically with the associated business data.

Webhook event persistence also uses a database transaction to coordinate the webhook record and its outbox event.

## 7. Database Migrations

Migration files are maintained in `migrations/`.

Current migration files include:

- `202611250001-add-user-id-to-customers.js`
- `202611250002-create-refresh-tokens.js`
- `202611300001-create-password-resets.js`
- `create-audit-logs.js`

Migrations should be used to introduce controlled schema changes in deployed environments.

Avoid treating automatic model synchronization as a substitute for a reviewed production migration strategy.

## 8. Database Design Considerations

The current database design follows these principles:

- UUID identifiers are used for primary keys in the main relational models.
- Relational entities are connected through explicit associations.
- Monetary values in PostgreSQL use decimal types rather than floating-point storage.
- JSONB is used for flexible event payloads and audit details.
- Unique constraints protect important identity and idempotency boundaries.
- Timestamps support record tracking and operational investigation.
- MongoDB is used for a separate document-oriented product representation.
- PostgreSQL transactions protect related relational writes.

## 9. Documentation Maintenance

Update this document whenever:

- A model is added or removed.
- A field or constraint changes.
- A relationship is introduced or removed.
- A database index is added or modified.
- A migration changes the deployed schema.
- Database responsibilities change.

Keep the model definitions, migrations and this documentation aligned.