# ADR 0003: Use the Transactional Outbox Pattern

- **Status:** Accepted
- **Date:** 2026-12-25

## Context

Some application operations need to update database records and trigger subsequent processing.

Writing to the database and publishing an event as two independent operations creates a consistency risk. The database operation could succeed while event publication fails, or an event could be published for a transaction that later rolls back.

## Decision

Use the transactional outbox pattern for application workflows that need reliable event processing.

The business operation and its corresponding outbox event are persisted within the same database transaction.

A background processor reads pending outbox events and handles them separately from the original request.

## Consequences

### Benefits

- Prevents an event record from being committed when its associated database transaction rolls back.
- Separates business operations from subsequent event processing.
- Allows pending events to be retried after processing failures.
- Improves reliability when coordinating database changes and asynchronous work.

### Trade-offs

- Requires an outbox table and background processor.
- Events may be processed more than once, so consumers should be designed to handle duplicate delivery where necessary.
- Failed and delayed events require monitoring and recovery procedures.
- Event processing introduces additional operational complexity.

## Notes

The outbox pattern does not make external message delivery part of the database transaction. It makes the intent to publish durable, allowing a separate processor to handle delivery and recovery.