# Deployment, Recovery and Operations

This document describes how to prepare, deploy, monitor, and recover the Products API application.

It complements the individual operational runbooks in `docs/runbooks/`.

## 1. Deployment Architecture

The Docker Compose environment includes:

- API containers (`api1` and `api2`)
- Nginx reverse proxy
- PostgreSQL primary database
- PostgreSQL replica
- MongoDB
- Redis
- Prometheus
- Grafana

The API uses PostgreSQL for relational application data, MongoDB for document-oriented product data, and Redis for background processing.

Nginx exposes the API through the host's port `8080`. The API containers listen on their internal application port.

## 2. Pre-Deployment Checklist

Before deploying:

- Confirm that required environment variables are configured.
- Confirm that database credentials and integration secrets are valid.
- Confirm that PostgreSQL, MongoDB, and Redis are reachable.
- Confirm that the required Docker image is available.
- Review pending database migrations.
- Confirm that database backups are available.
- Check that the application configuration matches the target environment.

Never deploy using development secrets or commit `.env` files.

## 3. Database Migrations

Database schema changes are managed through the migration system.

Apply pending migrations with:

```bash
npm run migrate
```

The migration script uses the configured database connection and applies pending migrations through the migration manager.

### Migration guidelines

1. Review migration files before applying them.
2. Test migrations against a development or staging database.
3. Back up important production data before risky schema changes.
4. Apply migrations as a controlled deployment step.
5. Verify the application after migration.
6. Avoid running the same deployment migration independently from multiple API replicas.

The application also performs Sequelize model synchronization during startup. Understand the interaction between model synchronization and managed migrations before introducing schema changes.

### Migration failure

If a migration fails:

1. Stop further deployment activity.
2. Record the migration name and error.
3. Check database connectivity and permissions.
4. Inspect the migration's effects before retrying.
5. Restore or repair the database only after determining whether the migration partially changed data.
6. Do not manually mark a migration as complete without verifying the database state.

## 4. Docker Deployment

The Compose configuration references the image `products-api:lesson21`.

Build the image when required:

```bash
docker build -t products-api:lesson21 .
```

Ensure `.env` contains the required application and database configuration. The Compose environment also requires `REPLICATION_PASSWORD` for the PostgreSQL replica setup.

Start the services:

```bash
docker compose up -d
```

Check service status:

```bash
docker compose ps
```

Inspect application logs:

```bash
docker compose logs -f api1 api2
```

Inspect a specific service:

```bash
docker compose logs -f postgres
```

Stop the services:

```bash
docker compose down
```

Do not use `docker compose down -v` during normal deployment or troubleshooting. The `-v` option removes Compose-managed volumes and can delete persistent database data.

### Post-deployment verification

Check the API health endpoint:

```bash
curl http://localhost:8080/api/health
```

Check the API documentation:

```text
http://localhost:8080/api/docs
```

Check the metrics endpoint:

```text
http://localhost:8080/api/metrics
```

Also verify database connectivity, authentication, and a representative API operation.

## 5. Database Backup

Backups protect against accidental deletion, corruption, and infrastructure failure.

### PostgreSQL

Use PostgreSQL backup utilities such as `pg_dump` to create database backups.

Example:

```bash
pg_dump -h <host> -p <port> -U <user> -d <database> -Fc -f backup.dump
```

Restore a custom-format backup into an appropriate target database:

```bash
pg_restore -h <host> -p <port> -U <user> -d <database> backup.dump
```

Replace the placeholders with the correct database connection details.

### MongoDB

Use MongoDB's `mongodump` utility to back up the application database.

Example:

```bash
mongodump --uri="<mongodb-connection-uri>" --out="./mongo-backup"
```

Restore using `mongorestore` after verifying the target database and backup contents.

### Backup guidelines

- Schedule backups according to business and recovery requirements.
- Store backups separately from the primary database infrastructure.
- Protect backup files because they may contain sensitive information.
- Retain backups according to an established retention policy.
- Test restoration periodically.
- Document backup timestamps and restoration results.

A backup that has never been restored and tested should not be assumed to be reliable.

## 6. Recovery Procedures

### PostgreSQL recovery

If PostgreSQL becomes unavailable:

1. Check database container or service status.
2. Inspect database logs.
3. Verify connection settings and credentials.
4. Check disk space and database availability.
5. Restore service connectivity.
6. Verify application database operations.
7. Reconcile affected operations if an interruption occurred during a transaction.

Use the PostgreSQL connection failure runbook for detailed troubleshooting.

### MongoDB recovery

If MongoDB becomes unavailable:

1. Check MongoDB service status and logs.
2. Verify the configured connection URI.
3. Check storage availability and database connectivity.
4. Restore service availability.
5. Verify document product operations.
6. Use a tested backup if data restoration is necessary.

### Redis recovery

If Redis becomes unavailable:

1. Check Redis service status and logs.
2. Verify host and port configuration.
3. Restore Redis connectivity.
4. Inspect affected background jobs.
5. Retry or recover failed jobs according to their processing state.

Redis should not be treated as the authoritative store for relational business records.

### Application recovery

If the API becomes unavailable:

1. Check container health and application logs.
2. Verify database and Redis connectivity.
3. Inspect recent configuration or deployment changes.
4. Restore the last known working application version when necessary.
5. Confirm health checks and representative API operations.

Use the relevant API availability and reliability runbooks.

## 7. Background Processing and Event Recovery

The application uses Redis and BullMQ for background jobs and a transactional outbox processor for durable event processing.

When background processing is disabled:

```env
ENABLE_BACKGROUND_PROCESSING=false
```

The API can be started without enabling its background processing components. This setting should be used deliberately because queued work and outbox events may remain unprocessed.

For processing failures:

1. Inspect worker logs.
2. Identify failed or delayed jobs.
3. Check Redis availability.
4. Inspect relevant database records and outbox event states.
5. Retry processing only after confirming that the operation is safe to repeat.
6. Verify that consumers handle duplicate delivery where applicable.

The transactional outbox protects the persistence of event intent. It does not guarantee that every downstream consumer processes an event exactly once.

## 8. Monitoring and Operational Checks

The application exposes operational endpoints:

| Endpoint | Purpose |
|---|---|
| `/api/health` | Application health check |
| `/api/metrics` | Prometheus metrics |
| `/api/docs` | Interactive API documentation |

Prometheus collects metrics, while Grafana provides dashboards and visualization.

Monitor:

- API availability
- HTTP error rates
- Request latency
- Database connectivity
- Redis availability
- Background job failures
- Outbox processing
- Resource utilization

Use the existing service-level objectives to guide alert thresholds and operational expectations.

## 9. Troubleshooting Runbooks

The following runbooks provide focused response procedures:

| Runbook | Purpose |
|---|---|
| `docs/runbooks/api-unavailable.md` | API availability failures |
| `docs/runbooks/high-api-error-rate.md` | Increased HTTP errors |
| `docs/runbooks/high-api-latency.md` | Slow API responses |
| `docs/runbooks/postgresql-connection-failure.md` | PostgreSQL connectivity problems |
| `docs/runbooks/redis-unavailable.md` | Redis outages |

Consult the relevant runbook before performing disruptive recovery actions.

## 10. Operational Documentation Maintenance

Keep deployment and recovery documentation aligned with the application.

Update this document whenever:

- Deployment architecture changes.
- Database migration procedures change.
- Backup or restoration procedures change.
- Environment configuration changes.
- Background processing behavior changes.
- Monitoring endpoints or operational responsibilities change.

Record significant architectural and operational decisions in `docs/architecture/decisions/`.

Test recovery procedures periodically and update them based on the results.