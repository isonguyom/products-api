# Practical 14: Service Communication

## 1. Overview

Service communication allows independent backend services
to exchange information over a network.

This practical demonstrates synchronous communication
using HTTP and REST APIs.

## 2. Architecture

The system contains two independent services:

- Product Service (Port 3002)
- Order Service (Port 3003)

The Order Service communicates with the Product Service
to retrieve product information before creating an order.

## 3. Communication Flow

1. Client sends an order request to Order Service.
2. Order Service extracts the product ID.
3. Order Service sends an HTTP GET request to Product Service.
4. Product Service retrieves and returns product information.
5. Order Service calculates the order total.
6. Order Service returns the created order to the client.

## 4. Implemented Endpoints

### Product Service

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /products | Retrieve all products |
| GET | /products/:id | Retrieve a product |

### Order Service

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /orders | Create an order |

## 5. Communication Pattern

Synchronous request-response using HTTP REST.

The Order Service waits for the Product Service response
before completing an order request.

## 6. Failure Handling

| Scenario | Response |
|---|---|
| Product exists | 201 Created |
| Product does not exist | 404 Not Found |
| Product Service unavailable | 502 Bad Gateway |

## 7. Advantages

- Simple request-response model.
- Immediate response from dependent services.
- Clear communication contracts.
- Straightforward error handling.

## 8. Limitations

- Services become dependent on one another.
- Network latency affects request processing.
- Downstream service failures affect upstream operations.
- Timeouts and resilience mechanisms are needed.

## 9. Conclusion

This practical demonstrates how independent backend
services communicate through HTTP APIs.

It also demonstrates dependency failures and recovery
in a distributed application.
