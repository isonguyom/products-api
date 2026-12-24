# Practical 20: Bulkheads

## 1. Overview

The Bulkhead pattern isolates resources within an application
so that failure or overload in one component does not
consume resources reserved for other components.

It is inspired by watertight compartments in ships.

## 2. Architecture

This practical demonstrates two independent resource pools:

- Payment Service: maximum 2 concurrent operations.
- Notification Service: maximum 3 concurrent operations.

Each service has its own Bulkhead instance.

## 3. Implementation

The Bulkhead class provides:

- Configurable concurrency limits.
- Active operation tracking.
- Immediate rejection when capacity is exhausted.
- Automatic capacity release after completion or failure.

## 4. Demonstration

Run:

    node src/index.js

Expected behaviour:

1. Two payment operations run concurrently.
2. A third payment operation is rejected.
3. All three notification operations run successfully.
4. Payment capacity limits do not affect notifications.

## 5. Automated Tests

Run:

    npm test

The tests verify:

- Operations within the concurrency limit succeed.
- Operations exceeding the limit are rejected.
- Capacity is released when an operation fails.

## 6. Benefits

- Resource isolation.
- Failure containment.
- Protection against resource exhaustion.
- Improved application resilience.
- Independent capacity management.

## 7. Production Considerations

This practical uses an in-memory concurrency limiter.

Production systems may require:

- Separate thread or worker pools.
- Database connection pool limits.
- Request queues and backpressure.
- Per-service timeouts.
- Distributed resource controls.
- Monitoring and capacity planning.

A process-local Bulkhead does not automatically
enforce a global limit across multiple application instances.

## 8. Conclusion

The Bulkhead pattern isolates resources so that
overload or failure in one component does not
automatically affect other components.