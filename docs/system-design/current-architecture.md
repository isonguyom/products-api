
# Current Products API Architecture

```mermaid
flowchart TB
    Client[API Clients / Frontend]

    subgraph Application["Application Layer"]
        API[Express.js Products API]
        Routes[Routes and Middleware]
        Controllers[Controllers]
        Services[Business Logic Services]
    end

    subgraph Data["Data Layer"]
        PostgreSQL[(PostgreSQL)]
        MongoDB[(MongoDB)]
        Redis[(Redis)]
    end

    subgraph Monitoring["Monitoring Layer"]
        Prometheus[Prometheus]
        Grafana[Grafana]
    end

    Client --> API
    API --> Routes
    Routes --> Controllers
    Controllers --> Services

    Services --> PostgreSQL
    Services --> MongoDB
    Services --> Redis

    API -->|Application Metrics| Prometheus
    Prometheus -->|Metrics Queries| Grafana
```

## Architecture Description

1. Clients communicate with the Express API over HTTP.
2. Express routes and middleware handle request routing and cross-cutting concerns.
3. Controllers process requests and delegate business operations to services.
4. Services interact with PostgreSQL, MongoDB and Redis as required.
5. Prometheus collects application metrics.
6. Grafana queries Prometheus and displays monitoring dashboards.

## Current Architecture Characteristics

- Single Express API service.
- Multiple data stores.
- Redis available for caching and shared operations.
- Centralized application monitoring.
- No separately deployed microservices in the current Compose configuration.
