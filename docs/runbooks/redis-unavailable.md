# Runbook: Redis Unavailable

## 1. Incident Overview

**Incident:** The Products API cannot connect to Redis or Redis is not responding to commands.

**Severity:** High

**Objective:** Diagnose Redis availability and connectivity problems, restore service, and verify that the API can communicate with Redis.

## 2. Symptoms

Common symptoms include:

- API requests timing out or returning HTTP 500 errors.
- Redis connection refused or timeout errors.
- Application logs reporting Redis connection failures.
- Queue jobs failing or remaining unprocessed.
- Background workers becoming unavailable.
- API readiness checks reporting Redis as unhealthy.

## 3. Initial Checks

Check Redis container status:

```bash id="4ksy5v"
docker compose ps redis
```

Inspect recent Redis logs:

```bash id="p3jj9c"
docker compose logs --tail=100 redis
```

Check API logs:

```bash id="p2yk6q"
docker compose logs --tail=100 api
```

Check the API readiness endpoint:

```bash id="h8r3jq"
curl -i http://localhost:8080/api/health/ready
```

## 4. Troubleshooting

### A. Redis container is stopped

Check its status:

```bash
docker compose ps redis
```

If stopped, start Redis:

```bash
docker compose up -d redis
```

Verify that it is running:

```bash
docker compose ps redis
```

### B. Redis connection failure

Check the Redis connection configuration:

- `REDIS_HOST`
- `REDIS_PORT`
- `REDIS_PASSWORD` (if authentication is enabled)

For this project, the Redis hostname inside Docker Compose is:

```text
redis
```

Confirm that the API uses the correct hostname and port.

### C. Redis is running but not responding

Inspect Redis logs:

```bash
docker compose logs --tail=100 redis
```

Check Redis responsiveness:

```bash
docker compose exec redis redis-cli ping
```

Expected response:

```text
PONG
```

If authentication is enabled, use the appropriate authenticated Redis CLI command without exposing credentials in screenshots or logs.

### D. Background jobs are not processing

Check the worker and queue-related logs:

```bash
docker compose logs --tail=100 api
```

Inspect whether Redis connectivity errors are preventing workers from processing jobs.

Do not delete or flush Redis data as a troubleshooting shortcut.

## 5. Recovery Procedure

After resolving the underlying problem:

1. Confirm Redis is running.
2. Verify Redis responds with `PONG`.
3. Confirm the API can connect to Redis.
4. Restart the API if necessary:

```bash
docker compose restart api
```

5. Check readiness:

```bash
curl -i http://localhost:8080/api/health/ready
```

6. Verify that background jobs resume processing.
7. Review logs for recurring Redis errors.

## 6. Escalation

Escalate if:

- Redis repeatedly crashes.
- Redis cannot accept connections.
- Redis memory usage reaches its configured limit.
- Queue jobs remain stuck after recovery.
- Redis data loss or corruption is suspected.

Do not delete Redis Docker volumes or run `FLUSHALL` or `FLUSHDB` during troubleshooting.

## 7. Post-Incident Review

Record:

- The cause of the Redis outage.
- The duration and impact.
- Whether background jobs were affected.
- Recovery actions performed.
- Preventive measures to reduce recurrence.