
# Proposed Products API Architecture

```mermaid
flowchart TB
    Client[API Clients / Frontend]

    Nginx[Nginx Load Balancer]

    subgraph Application["Application Layer"]
        API1[Express API Instance 1]
        API2[Express API Instance 2]
        API3[Express API Instance 3]
    end

    subgraph Shared["Shared Infrastructure"]
        Redis[(Redis)]
        Broker[Message Broker]
    end

    subgraph Data["Data Layer"]
        PostgreSQL[(PostgreSQL)]
        MongoDB[(MongoDB)]
    end

    subgraph Monitoring["Monitoring Layer"]
        Prometheus[Prometheus]
        Grafana[Grafana]
    end

    Client --> Nginx

    Nginx --> API1
    Nginx --> API2
    Nginx --> API3

    API1 --> PostgreSQL
    API2 --> PostgreSQL
    API3 --> PostgreSQL

    API1 --> MongoDB
    API2 --> MongoDB
    API3 --> MongoDB

    API1 --> Redis
    API2 --> Redis
    API3 --> Redis

    API1 --> Broker
    API2 --> Broker
    API3 --> Broker

    API1 --> Prometheus
    API2 --> Prometheus
    API3 --> Prometheus

    Prometheus --> Grafana
```

## Proposed Architecture Decisions

### 1. Load balancing

Nginx distributes incoming requests across multiple Express instances, improving traffic distribution and availability.

### 2. Horizontal scaling

Additional API instances can be deployed as traffic increases without changing the client-facing API.

### 3. Shared state

Redis provides shared caching and coordination so that application instances do not depend exclusively on local memory.

### 4. Database access

PostgreSQL and MongoDB remain centralized data stores. Each API instance can access them through appropriate connection pools.

### 5. Asynchronous processing

A message broker can support background jobs and event-driven operations, reducing the need to perform every operation during an HTTP request.

### 6. Monitoring

Prometheus collects metrics from the API instances, while Grafana provides operational dashboards.

## Important Considerations

- Multiple API instances must not depend on local in-memory state for shared business operations.
- Database connection pools must be sized across all API instances.
- Redis availability must be considered when it supports shared functionality.
- Message processing must account for retries and duplicate messages.
- SSE connections require special consideration when traffic is load-balanced.
- A load balancer alone does not guarantee high availability; infrastructure and dependencies must also be resilient.
