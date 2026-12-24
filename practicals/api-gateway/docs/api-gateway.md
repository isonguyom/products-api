# Practical 13: API Gateway

## 1. Overview

An API Gateway provides a single entry point for clients
to communicate with multiple backend services.

Instead of communicating directly with each service,
clients send requests through the gateway.

## 2. Architecture

The system contains four components:

- API Gateway
- User Service
- Product Service
- Order Service

### Request Flow

Client
  |
  v
API Gateway (Port 8081)
  |
  |---- User Service (Port 3001)
  |
  |---- Product Service (Port 3002)
  |
  |---- Order Service (Port 3003)

## 3. Routing

| Gateway Endpoint | Backend Service |
|---|---|
| /api/users | User Service |
| /api/products | Product Service |
| /api/orders | Order Service |

## 4. Implemented Features

- Centralized request routing
- HTTP method forwarding
- JSON request-body forwarding
- HTTP status-code preservation
- Response Content-Type preservation
- Backend failure handling
- Basic service fault isolation

## 5. Failure Handling

When a backend service becomes unavailable,
the gateway returns HTTP 502 Bad Gateway.

Other independent services remain available.

## 6. Limitations

This is an educational implementation.

It does not yet include:

- Authentication and authorization
- Rate limiting
- Request timeouts
- Retry policies
- Circuit breakers
- Distributed tracing
- Gateway load balancing

## 7. Production Considerations

In production, backend services should generally
be accessible only through private networking.

The gateway can be deployed in multiple instances
behind a load balancer to improve availability.

## 8. Conclusion

The practical demonstrates how an API Gateway
centralizes client access to independent backend
services while providing basic routing and
failure handling.
