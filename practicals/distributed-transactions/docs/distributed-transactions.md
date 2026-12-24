# Practical 18: Distributed Transactions

## 1. Overview

Distributed transactions involve coordinating operations
across multiple services or databases.

A challenge occurs when one service succeeds but another
service fails.

This practical demonstrates the Saga pattern for managing
such failures through compensating transactions.

## 2. Architecture

The system contains four components:

- Order Service
- Payment Service
- Inventory Service
- Saga Coordinator

The Saga Coordinator manages the transaction workflow.

## 3. Saga Workflow

Successful transaction:

1. Create order.
2. Process payment.
3. Reserve inventory.
4. Confirm order.

If all steps succeed, the order is completed.

## 4. Compensation

If a step fails, previously completed operations are
compensated in reverse order.

Example:

1. Order is created.
2. Payment is completed.
3. Inventory reservation fails.
4. Payment is refunded.
5. Order is cancelled.

Compensation does not erase history. It performs
a new business operation to counteract an earlier one.

## 5. Automated Tests

Run:

    npm test

The tests verify:

- Successful transaction completion.
- Payment refund after inventory failure.
- Order cancellation after transaction failure.
- Inventory consistency after failed reservation.

## 6. Saga vs Two-Phase Commit

### Saga

- Uses a sequence of local transactions.
- Uses compensating transactions when failures occur.
- Commonly suited to long-running microservice workflows.
- Does not provide one global atomic database transaction.

### Two-Phase Commit (2PC)

- Coordinates participants through a prepare phase.
- Participants then commit or abort.
- Can block when the coordinator becomes unavailable.
- Requires coordination support from participating systems.

## 7. Production Considerations

This practical is an in-memory simulation.

A production implementation would require:

- Persistent transaction state.
- Durable messaging.
- Retry mechanisms.
- Idempotent operations.
- Timeouts and failure handling.
- Monitoring and reconciliation.
- Handling failures during compensation itself.

## 8. Conclusion

The Saga pattern coordinates multiple local transactions
and uses compensating operations to handle partial failures.

It helps distributed services maintain business consistency
without requiring a single global database transaction.