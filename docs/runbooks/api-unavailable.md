# Runbook: API Unavailable

## 1. Incident Overview

**Incident:** Products API is unavailable or not responding to client requests.

**Severity:** Critical

**Objective:** Identify the cause of the outage, restore API availability, and verify that the application is functioning correctly.

## 2. Symptoms

An API outage may present as:

- API requests returning HTTP 500 or 503.
- Requests timing out or failing to connect.
- Health-check endpoint returning an unsuccessful status.
- API container repeatedly restarting or exiting.
- Reverse proxy or load balancer reporting upstream connection failures.

## 3. Initial Checks

Check whether the API container is running:

```bash
docker compose ps api
```

Inspect recent API logs:

```bash
docker compose logs --tail=100 api
```

Check the API health endpoint:

```bash
curl -i --max-time 10 http://localhost:8080/api/health
```

Check readiness:

```bash
curl -i --max-time 10 http://localhost:8080/api/health/ready
```

## 4. Troubleshooting

### A. API container is stopped or restarting

Inspect the container state and logs:

```bash
docker compose ps api
docker compose logs --tail=100 api
```

If the container is stopped, attempt to start it:

```bash
docker compose up -d api
```

### B. Database connection failure

Check PostgreSQL availability:

```bash
docker compose ps postgres
```

Inspect PostgreSQL logs:

```bash
docker compose logs --tail=50 postgres
```

Check Redis availability:

```bash
docker compose ps redis
```

Inspect Redis logs:

```bash
docker compose logs --tail=50 redis
```

If a dependency is unavailable, investigate and restore that service before restarting the API.

### C. API responds but readiness check fails

Inspect the readiness response:

```bash
curl -i http://localhost:8080/api/health/ready
```

Identify which dependency is failing. Check its container status and logs.

Do not restart healthy services unnecessarily.

## 5. Recovery Procedure

After identifying and resolving the underlying problem:

1. Start the affected service if it is stopped.
2. Confirm the API container is running.
3. Check the liveness endpoint.
4. Check the readiness endpoint.
5. Send a test API request.
6. Review application logs for recurring errors.

## 6. Escalation

Escalate the incident if:

- The API continues restarting after recovery attempts.
- Database connectivity cannot be restored.
- Data corruption or data loss is suspected.
- The cause of the outage remains unknown.

Do not delete Docker volumes or database storage during troubleshooting.

## 7. Post-Incident Review

After service restoration:

- Record the incident duration and impact.
- Document the root cause.
- Record the corrective action.
- Identify preventive measures.
- Update this runbook if the recovery procedure changes.