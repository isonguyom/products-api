
# Database Architecture Comparison

## 1. Single Database with Partitioning

### Description
A single PostgreSQL database stores data in partitioned tables.

### Suitable for
- Large tables.
- Date-based queries.
- Data retention and archival strategies.

### Advantages
- Easier administration.
- Partition pruning.
- Transactions remain within one database.

### Limitations
- Shared server resources.
- Does not distribute writes across independent servers.

## 2. Primary Database with Read Replicas

### Description
A primary PostgreSQL instance handles writes while replicas receive changes and serve read queries.

### Suitable for
- Read-heavy applications.
- High read traffic.
- Additional data copies for availability and recovery.

### Advantages
- Distributes read workload.
- Reduces primary database read pressure.
- Provides additional database copies.

### Limitations
- Writes still go through the primary.
- Replication lag can cause stale reads.
- Additional infrastructure and monitoring.

## 3. Sharded Database Architecture

### Description
Customer data is distributed across independent database instances using a shard key.

### Suitable for
- Very large customer databases.
- Storage and write scalability.
- Workloads exceeding one database server's capacity.

### Advantages
- Distributes storage and workload.
- Independent shard scaling.
- Reduces dependence on one database server.

### Limitations
- Complex routing.
- Cross-shard queries and transactions.
- Data migration and rebalancing complexity.

## 4. Architecture Decision Matrix

| Requirement | Recommended Architecture |
|---|---|
| Large date-based tables | Partitioning |
| High read traffic | Replication |
| Storage and write scalability | Sharding |
| Large tables and read scaling | Partitioning + Replication |
| Large distributed customer workloads | Sharding + Replication |

## 5. Conclusion

Partitioning organizes data within a database.
Replication creates additional copies of data.
Sharding distributes data across independent databases.

These techniques solve different problems and can be combined when system requirements justify the added complexity.
