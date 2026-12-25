# ADR 0002: Use MongoDB for Document-Oriented Product Data

- **Status:** Accepted
- **Date:** 2026-12-25

## Context

The application includes a separate MongoDB-backed product resource alongside its PostgreSQL-backed product resource.

The MongoDB model represents product documents with fields such as name, category, price, stock, and availability.

## Decision

Use MongoDB with Mongoose for the document-oriented product resource exposed through `/api/mongo/products`.

Keep this resource separate from the PostgreSQL product resource exposed through `/api/products`.

## Consequences

### Benefits

- Demonstrates document-oriented data modelling.
- Mongoose provides schema validation and model-based data access.
- Allows the application to support a document database alongside its relational database.

### Trade-offs

- The application must manage two database connections and data models.
- Similar product concepts can exist in separate stores.
- Cross-database transactions and consistency are more complicated than operations within one database.

## Notes

The two product resources are separate implementations. Do not assume that records are automatically synchronized between PostgreSQL and MongoDB.