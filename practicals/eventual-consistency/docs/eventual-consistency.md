# Practical 17: Eventual Consistency

## 1. Overview

Eventual consistency is a distributed systems concept
where different services may temporarily hold different
versions of data but eventually converge to the same state.

## 2. Architecture

The system contains four components:

- Payment Service
- Wallet Service
- Transaction History Service
- Event Bus

Communication flow:

Payment Service -> Event Bus
Event Bus -> Wallet Service
Event Bus -> Transaction History Service

## 3. Event Bus

The Event Bus distributes events to registered subscribers.

Services subscribe to events they are interested in.

The PAYMENT_COMPLETED event is delivered asynchronously.

## 4. Payment Service

Records completed payments and publishes
PAYMENT_COMPLETED events.

It does not directly update other services.

## 5. Wallet Service

Subscribes to PAYMENT_COMPLETED events and updates
the customer's wallet balance.

## 6. Transaction History Service

Subscribes to PAYMENT_COMPLETED events and records
completed transactions.

## 7. Demonstrated Behaviour

Immediately after payment:

- Payment is recorded.
- Wallet balance remains unchanged.
- Transaction history remains unchanged.

After event delivery:

- Wallet balance is updated.
- Transaction history records the payment.

This demonstrates temporary inconsistency
followed by eventual synchronization.

## 8. Automated Testing

The automated test verifies:

- Initial temporary inconsistency.
- Asynchronous event delivery.
- Eventual wallet synchronization.
- Eventual transaction history synchronization.

All tests passed.

## 9. Limitations

- Events are not persisted.
- Event delivery can be lost if the process stops.
- No retry mechanism exists.
- No message acknowledgements exist.
- Event delivery uses setTimeout() to simulate asynchrony.
- Duplicate event handling is not implemented.

## 10. Production Considerations

Production systems commonly use:

- Durable message brokers.
- Transactional outbox patterns.
- Message acknowledgements.
- Retry mechanisms.
- Idempotent event consumers.
- Monitoring and reconciliation processes.

## 11. Conclusion

This practical demonstrates how independent services
can synchronize through asynchronous event delivery.

It illustrates why distributed systems may experience
temporary inconsistency before reaching a consistent state.