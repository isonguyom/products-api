# Practical 16: Idempotency and Dead Letter Queue

## 1. Overview

This practical demonstrates two reliability mechanisms
used in message-driven systems:

- Idempotency
- Dead Letter Queue (DLQ)

## 2. Idempotency

Idempotency ensures that processing the same message
multiple times does not cause duplicate operations.

The MessageProcessor uses a JavaScript Set to track
previously processed message IDs.

If a message ID has already been processed, the
processor ignores the duplicate.

## 3. Dead Letter Queue

A Dead Letter Queue stores messages that cannot be
successfully processed after the retry limit is reached.

The DeadLetterQueue class stores failed messages,
their error information, and failure timestamps.

## 4. Retry Behaviour

The processWithRetry() function attempts to process
messages repeatedly.

The default configuration allows:

- 1 initial attempt
- 3 additional retries
- 4 total attempts

Messages that fail all attempts are moved to the DLQ.

## 5. Demonstrated Scenarios

- Successful message processing.
- Duplicate message rejection.
- Repeated processing failures.
- Moving failed messages into the DLQ.

## 6. Automated Testing

Four automated tests verify:

- Successful message processing.
- Duplicate message rejection.
- DLQ message storage.
- Empty DLQ behaviour.

All four tests passed.

## 7. Limitations

- Processed message IDs are stored in memory.
- Idempotency records disappear when the process stops.
- The DLQ is also stored in memory.
- Retries happen immediately without delay.
- Retry handling is synchronous.
- Business operations and idempotency records are not
  committed atomically.

## 8. Production Considerations

Production systems commonly use:

- Persistent idempotency records.
- Database transactions.
- Message acknowledgements.
- Retry policies with exponential backoff.
- Persistent dead letter queues.
- Monitoring and alerting.

## 9. Conclusion

This practical demonstrates how idempotency prevents
duplicate processing and how dead letter queues isolate
messages that repeatedly fail.