# Bounded Contexts and Module Ownership

## 1. Core Business Contexts

### Products
**Responsibilities**
- Manage the product catalogue.
- Create, retrieve, and update products.
- Manage product prices and stock.
- Provide product information to other contexts.

**Owns**
- Product
- Product persistence and product business rules.

### Orders
**Responsibilities**
- Create and retrieve orders.
- Manage order items and order lifecycle.
- Enforce order-related business rules.
- Preserve the price agreed at the time of purchase.

**Owns**
- Order
- OrderItem
- Order creation and retrieval rules.

### Customers
**Responsibilities**
- Manage customer records.
- Link customer records to authenticated users.
- Enforce customer-linking rules.

**Owns**
- Customer
- Customer profile and linking rules.

### Identity and Access
**Responsibilities**
- Register and authenticate users.
- Manage access and refresh tokens.
- Handle password recovery.
- Provide authenticated user information.

**Owns**
- User
- RefreshToken
- PasswordReset
- Authentication and authorization rules.

### Notifications
**Responsibilities**
- Create and retrieve notifications.
- Track notification read status.
- Prevent duplicate notifications where required.

**Owns**
- Notification
- Notification lifecycle and read-status rules.

## 2. Supporting Capabilities

### External Integrations
**Responsibilities**
- Communicate with external APIs.
- Retrieve external product information.
- Handle incoming payment webhooks.

**Components**
- externalProductService
- apiClient
- webhookRoutes

### File Management
**Responsibilities**
- Upload and retrieve files.
- Delete stored files.
- Manage external storage integration.

**Components**
- storageService
- R2 storage integration

### Real-Time Delivery
**Responsibilities**
- Deliver product updates and notifications.
- Manage Server-Sent Events and WebSocket connections.

**Components**
- sseService
- websocketService

### Background Processing
**Responsibilities**
- Process asynchronous jobs.
- Handle queued tasks outside HTTP request lifecycles.

**Components**
- Queues
- Workers
- Processors

### Audit Logging
**Responsibilities**
- Record important application and security activities.

**Components**
- auditLogService

### System Operations
**Responsibilities**
- Expose application health information.
- Support operational monitoring.

**Components**
- healthRoutes

## 3. Context Dependencies

### Current Dependencies

- Orders depends on Products to retrieve product information and current prices.
- Order creation depends on Customers to identify the customer associated with an authenticated user.
- Identity and Access uses supporting email and audit-logging capabilities.
- Notifications uses WebSocket delivery to notify users.
- Products uses caching and real-time delivery capabilities.
- External Integrations communicates with external services.

### Boundary Concerns

1. The administration service directly accesses the User model, which belongs to Identity and Access.
2. The order controller coordinates Customers and Orders. This workflow may eventually belong in an Orders application use case.
3. Notification persistence and WebSocket delivery should remain separate responsibilities.
4. Product controllers should not need direct knowledge of WebSocket infrastructure.
5. Other contexts should not directly access another context's internal models or repositories.

## 4. Public Interface Principles

- Products exposes product operations through its service interface.
- Orders consumes the Products interface rather than accessing its repository directly.
- Customers exposes customer lookup and linking operations through its service interface.
- Identity and Access should expose user-related operations needed by other contexts.
- Supporting capabilities should be accessed through their own service interfaces.

A context should control access to its internal data and business rules.

## 5. Architecture Decisions and Future Improvements

### Decisions
- Keep the application as a modular monolith.
- Maintain clear ownership of business data and rules.
- Use service interfaces for communication between contexts.
- Keep technical infrastructure separate from business responsibilities.
- Avoid introducing microservices without a clear business or scaling need.

### Future Improvements
- Introduce an Identity and Access interface for administrative user queries.
- Move order/customer coordination into an Orders application use case.
- Keep notification persistence independent of real-time delivery.
- Strengthen database constraints around customer linking.
- Clarify ownership of shared infrastructure such as outbox events.
- Gradually organise code around business modules rather than only technical folders.