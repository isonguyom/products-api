# Runbook: High API Response Latency

## Incident Overview

**Severity:** Medium to High

**Incident:** API requests are taking longer than expected to complete.

**Objective:** Identify performance bottlenecks and restore acceptable response times.

## Symptoms

- Prometheus fires the `HighAPIRequestLatency` alert.
- API responses take noticeably longer than usual.
- Users experience slow page loads or delayed operations.
- API logs show slow requests or timeouts.
- Database queries or Redis operations may be taking longer than expected.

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

Check the `HighAPIRequestLatency` alert in Prometheus:

http://localhost:9090

Review the p95 request duration in Grafana:

http://localhost:3000

## Troubleshooting

### 1. Identify slow requests

Inspect API logs for slow operations, repeated requests, and timeout errors:

\```bash
docker compose logs --tail=200 api
\```

Use the Grafana dashboard to review:

- HTTP request duration (p95).
- Requests in progress.
- API process memory usage.

### 2. Check database performance

Check PostgreSQL status and recent logs:

\```bash
docker compose ps postgres
docker compose logs --tail=100 postgres
\```

Investigate slow queries, connection issues, and database resource constraints.

### 3. Check Redis availability

\```bash
docker compose ps redis
docker compose logs --tail=50 redis
\```

If Redis is unhealthy, follow the Redis runbook.

### 4. Check application resources

Review API memory usage and request volume in Grafana. Look for unusually high resource consumption or a sudden increase in traffic.

## Recovery Procedure

1. Address the identified bottleneck.
2. Confirm PostgreSQL and Redis are healthy.
3. Verify the API readiness endpoint returns HTTP 200.
4. Test the affected endpoints.
5. Review the p95 latency in Grafana.
6. Confirm the `HighAPIRequestLatency` alert returns to normal in Prometheus.

Restart the API only when justified by the identified cause:

\```bash
docker compose restart api
\```

## Escalation

Escalate when:

- Response times remain high after corrective actions.
- Database queries continue to time out.
- API resource consumption remains unusually high.
- The application repeatedly crashes.
- The cause cannot be identified.

## Post-Incident Review

Record:

- Incident duration and affected endpoints.
- Observed p95 latency.
- Root cause.
- Recovery actions taken.
- Preventive measures.
- Any required application or infrastructure improvements.