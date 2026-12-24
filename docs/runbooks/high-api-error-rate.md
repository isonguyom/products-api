# Runbook: High API Error Rate

## Incident Overview

**Severity:** High

**Incident:** The Products API is returning an unusually high percentage of HTTP 5xx responses.

**Objective:** Identify the source of server errors and restore normal API operation without causing data loss.

## Symptoms

- Prometheus fires the `HighHTTPErrorRate` alert.
- API requests frequently return HTTP 500 or 503.
- Users report failed operations.
- API logs contain repeated errors or exceptions.
- Database or Redis operations may be failing.

## Initial Checks

Check API status:

\```bash
docker compose ps api
\```

Inspect recent API logs:

\```bash
docker compose logs --tail=100 api
\```

Check API readiness:

\```bash
curl -i http://localhost:8080/api/health/ready
\```

Check the `HighHTTPErrorRate` alert in Prometheus at:

http://localhost:9090

## Troubleshooting

### 1. Identify the failing requests

Check the API logs for repeated errors, exceptions, and affected endpoints:

\```bash
docker compose logs --tail=200 api
\```

Look for common patterns such as database errors, Redis connection failures, validation errors, and unexpected exceptions.

### 2. Check database and Redis availability

\```bash
docker compose ps postgres redis
docker compose logs --tail=50 postgres
docker compose logs --tail=50 redis
\```

If either dependency is unhealthy, follow its corresponding runbook.

### 3. Check application health

Review the readiness endpoint and Prometheus metrics. Determine whether errors affect all endpoints or only specific operations.

Avoid restarting services before identifying the likely cause.

## Recovery Procedure

1. Address the identified cause, such as a failed dependency or application error.
2. Confirm PostgreSQL and Redis are healthy.
3. Verify the API readiness endpoint returns HTTP 200.
4. Send test requests to affected endpoints.
5. Inspect API logs for recurring errors.
6. Confirm the `HighHTTPErrorRate` alert returns to normal in Prometheus.

Restart the API only when justified by the identified cause:

\```bash
docker compose restart api
\```

## Escalation

Escalate when:

- The error rate remains high after recovery attempts.
- Database errors suggest possible data corruption.
- The API repeatedly crashes.
- The cause cannot be identified.
- Critical user operations remain unavailable.

## Post-Incident Review

Record:

- Incident duration and affected endpoints.
- Error rate and user impact.
- Root cause.
- Recovery actions taken.
- Preventive measures.
- Any required application or monitoring improvements.