# Runbook: PostgreSQL Connection Failure

## 1. Incident Overview

**Incident:** The Products API cannot establish or maintain a connection to PostgreSQL.

**Severity:** High

**Objective:** Diagnose database connectivity problems, restore PostgreSQL availability, and verify that the API can successfully communicate with the database.

## 2. Symptoms

Common symptoms include:

- API requests returning HTTP 500 errors.
- Database connection timeout errors.
- Authentication failures.
- Sequelize reporting connection errors.
- PostgreSQL container stopped or repeatedly restarting.
- Readiness health check reporting a database failure.

## 3. Initial Checks

Check PostgreSQL container status:

```bash
docker compose ps postgres
```

Inspect recent PostgreSQL logs:

```bash
docker compose logs --tail=100 postgres
```

Check API logs for database errors:

```bash
docker compose logs --tail=100 api
```

Check the API readiness endpoint:

```bash
curl -i http://localhost:8080/api/health/ready
```

## 4. Troubleshooting

### A. PostgreSQL container is stopped

Check its status:

```bash
docker compose ps postgres
```

If stopped, start PostgreSQL:

```bash
docker compose up -d postgres
```

Verify that it becomes healthy:

```bash
docker compose ps postgres
```

### B. Database authentication failure

Check the database configuration:

- `DB_HOST`
- `DB_PORT`
- `DB_NAME`
- `DB_USER`
- `DB_PASSWORD`

Verify that the API and PostgreSQL use compatible credentials.

**Security:** Never expose database passwords in logs, screenshots or incident reports.

### C. Database connection timeout

Check that:

- PostgreSQL is accepting connections.
- The configured host and port are correct.
- The API can reach PostgreSQL over the Docker network.
- No firewall or network configuration is blocking communication.

Inspect PostgreSQL logs for connection errors.

### D. Database is running but API cannot connect

Inspect the API's database configuration and environment.

Inside Docker Compose, the API should use the PostgreSQL service name as its hostname, rather than `localhost`.

For this project, the PostgreSQL service hostname is:

```text
postgres
```

## 5. Recovery Procedure

After identifying and resolving the underlying problem:

1. Confirm PostgreSQL is running and healthy.
2. Verify database credentials and connection settings.
3. Restart the API if necessary:

```bash
docker compose restart api
```

4. Check the API readiness endpoint:

```bash
curl -i http://localhost:8080/api/health/ready
```

5. Run a database-backed API request.
6. Review API and PostgreSQL logs for recurring errors.

## 6. Escalation

Escalate if:

- PostgreSQL repeatedly crashes.
- Database authentication cannot be restored.
- Database corruption is suspected.
- Database storage is full.
- Connectivity remains unavailable after configuration checks.

Do not delete PostgreSQL Docker volumes or recreate the database during troubleshooting.

## 7. Post-Incident Review

Record:

- The cause of the connection failure.
- The duration and impact of the incident.
- The recovery steps performed.
- Any changes made to database configuration.
- Preventive actions to reduce recurrence.