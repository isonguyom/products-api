# ADR 0001: Use PostgreSQL for Relational Application Data

- **Status:** Accepted
- **Date:** 2026-12-25

## Context

The application manages structured data with relationships between users, customers, products, orders, order items, notifications, and other records.

These relationships require reliable constraints and consistent updates. Order creation, for example, involves related records that should be persisted together.

## Decision

Use PostgreSQL as the primary relational database, accessed through Sequelize.

PostgreSQL stores the application's relational records. Sequelize provides model definitions, associations, queries, and transaction support.

## Consequences

### Benefits

- Supports relational modelling and foreign-key constraints.
- Provides transactions for operations involving multiple records.
- Supports indexes and constraints for data integrity.
- Offers a mature SQL environment for reporting and operational queries.
- Sequelize provides a consistent application-level data-access interface.

### Trade-offs

- Database schema changes require migration and deployment coordination.
- Relational modelling requires deliberate schema design.
- Connection management and database availability must be monitored.

## Notes

Database migrations and model definitions should be kept consistent. Production schema changes should be applied through controlled migrations rather than relying on automatic schema synchronization.