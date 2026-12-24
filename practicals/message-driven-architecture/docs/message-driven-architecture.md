# Practical 15: Message-Driven Architecture

## 1. Overview

Message-driven architecture allows independent components
or services to communicate by exchanging messages.

The sender publishes a message to a queue without
waiting for the receiver to process it.

This practical demonstrates asynchronous message
processing using a custom in-memory message queue.

## 2. Architecture

The system contains three components:

- Order Producer
- Message Queue
- Notification Consumer

Communication flow:

Order Producer -> Message Queue -> Notification Consumer

## 3. Components

### Order Producer

Creates orders and publishes ORDER_CREATED events.

### Message Queue

Stores messages until they are consumed.

The queue uses an array and FIFO processing.

### Notification Consumer

Retrieves messages and processes order notifications.

## 4. Message Structure

Example:

{
  "event": "ORDER_CREATED",
  "data": {
    "id": 101,
    "customer": "Alice",
    "product": "Laptop",
    "quantity": 2
  }
}

## 5. Communication Pattern

Asynchronous message-based communication.

The producer publishes messages without waiting
for the consumer to finish processing them.

## 6. Queue Behaviour

- publish() adds messages to the queue.
- consume() retrieves and removes the oldest message.
- startConsumer() periodically checks for messages.
- The queue processes messages in FIFO order.

## 7. Testing

Automated tests verify:

- Message publishing.
- Message consumption.
- FIFO ordering.
- Empty queue behaviour.

All four automated tests passed.

## 8. Limitations

- Messages are stored in memory.
- Messages are lost when the process stops.
- Producer and consumer share the same Node.js process.
- No message acknowledgements or retries.
- Polling introduces processing delays.
- No dead-letter queue.

## 9. Production Considerations

Production message-driven systems commonly use
message brokers such as RabbitMQ or Apache Kafka.

These systems provide more advanced messaging
capabilities, including persistence, acknowledgements,
and independent service communication.

## 10. Conclusion

This practical demonstrates asynchronous communication
through message queues.

It illustrates how producers and consumers can
communicate without requiring direct synchronous
interaction.
