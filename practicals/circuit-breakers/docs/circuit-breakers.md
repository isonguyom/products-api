# Practical 19: Circuit Breakers

## 1. Overview

The Circuit Breaker pattern prevents an application
from repeatedly calling an unavailable downstream service.

It helps prevent cascading failures across distributed
systems.

## 2. Circuit Breaker States

### CLOSED

- Requests are allowed.
- Failures are counted.
- The circuit opens when the failure threshold is reached.

### OPEN

- Requests are rejected immediately.
- The downstream service is not called.
- The application waits for the recovery timeout.

### HALF_OPEN

- A test request checks whether the service has recovered.
- Success closes the circuit.
- Failure opens the circuit again.

## 3. Implementation

This practical implements a CircuitBreaker class with:

- Configurable failure threshold.
- Configurable recovery timeout.
- Failure counting.
- State transitions.
- Request blocking while OPEN.

## 4. Demonstration

Run:

    node src/index.js

The demonstration simulates:

1. Three consecutive payment-service failures.
2. Circuit opening.
3. Rejection of another request.
4. Recovery timeout.
5. Successful HALF_OPEN test.
6. Circuit returning to CLOSED.

## 5. Automated Tests

Run:

    npm test

The tests verify:

- Opening after reaching the failure threshold.
- Blocking requests while OPEN.
- Closing after successful recovery.
- Reopening after failed recovery.

## 6. Benefits

- Prevents repeated calls to failing services.
- Reduces unnecessary network traffic.
- Helps prevent cascading failures.
- Allows services time to recover.
- Improves overall system resilience.

## 7. Production Considerations

This practical uses synchronous operations in a
single Node.js process.

Production implementations should consider:

- Asynchronous operations.
- Request timeouts.
- Concurrent HALF_OPEN request limits.
- Rolling failure windows.
- Monitoring and metrics.
- Distributed state where appropriate.
- Careful handling of which errors count as failures.

## 8. Conclusion

The Circuit Breaker pattern protects applications
from repeatedly calling unhealthy services.

It uses CLOSED, OPEN, and HALF_OPEN states to
manage failures and recovery.