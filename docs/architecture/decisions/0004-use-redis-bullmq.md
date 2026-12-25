# ADR 0004: Use Redis and BullMQ for Background Processing

- **Status:** Accepted
- **Date:** 2026-12-25

## Context

Some application tasks should run outside the HTTP request-response lifecycle. Running lengthy or retryable work directly inside an API request can increase response times and make failures harder to recover from.

## Decision

Use Redis as the queue's backing infrastructure and BullMQ to manage background jobs.

The application uses queues and workers for asynchronous processing, including order and webhook-related work.

## Consequences

### Benefits

- Moves suitable work outside the HTTP request lifecycle.
- Supports job retries and delayed processing.
- Allows workers to operate separately from API request handling.
- Provides a foundation for scaling background processing independently.

### Trade-offs

- Redis becomes an additional infrastructure dependency.
- Queue and worker failures require monitoring and recovery.
- Jobs may be retried, so handlers should account for duplicate execution.
- Background processing introduces additional deployment and shutdown considerations.

## Notes

Queue-based jobs and transactional outbox events solve related but different problems. The outbox makes event intent durable alongside database changes; BullMQ manages asynchronous job execution.