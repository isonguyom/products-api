# Products API — Service Level Objectives

## Purpose

This document defines the Service Level Indicators (SLIs) and Service Level Objectives (SLOs) used to measure the reliability and performance of the Products API.

These targets are initial engineering objectives and may be revised as actual production usage and performance data become available.

## 1. API Availability

**SLI:** Percentage of eligible HTTP requests that do not return server-side errors (HTTP 5xx).

**SLO:** At least 99.5% of eligible requests should succeed over a rolling 30-day measurement window.

## 2. API Response Latency

**SLI:** Percentage of eligible API requests completed within one second.

**SLO:** At least 95% of eligible API requests should complete within one second over a rolling 30-day measurement window.

This is equivalent to maintaining a 95th-percentile response time of approximately one second or less.

## 3. Availability Error Budget

The availability SLO is 99.5%, allowing an error budget of 0.5% over the rolling 30-day measurement window.

The error budget is calculated as:

**Allowed Failed Requests = Total Eligible Requests × 0.005**

For example, if the API receives 100,000 eligible requests in 30 days:

100,000 × 0.005 = 500 permitted failed requests.

The error budget helps determine how much reliability risk the service can tolerate before corrective action is required.

## 4. Error Budget Policy

The team will use the following policies:

- **Below 50% consumption:** Normal development and releases can continue.
- **Between 50% and 99%:** Review recent incidents, monitor reliability closely, and prioritize risky changes for additional testing.
- **At 100% or above:** Pause non-critical releases and prioritize reliability improvements until service performance recovers.

Error budget consumption is calculated as:

**Error Budget Consumption = (Failed Eligible Requests / Allowed Failed Requests) × 100**

These policies are initial guidelines and should be reviewed as the service evolves.

## 5. Prometheus SLI Queries

The following PromQL expressions measure the availability and latency SLIs using the Products API metrics.

### 5.1 Availability SLI

Percentage of eligible requests that do not return HTTP 5xx errors.

```promql
(
  1 -
  (
    (
      sum(increase(http_requests_total{job="products-api",status_code=~"5.."}[30d]))
      or vector(0)
    )
    /
    clamp_min(sum(increase(http_requests_total{job="products-api"}[30d])), 1)
  )
) * 100
```

**Target:** 99.5% or higher.

### 5.2 Latency SLI

Percentage of eligible requests completed within one second.

```promql
(
  sum(increase(http_request_duration_seconds_bucket{job="products-api",le="1.0"}[30d]))
  /
  clamp_min(sum(increase(http_request_duration_seconds_count{job="products-api"}[30d])), 1)
) * 100
```

**Target:** 95% or higher.

Both queries return percentages.

The queries assume the metrics are continuously collected and retained for the full 30-day measurement window. The current local monitoring environment may not yet have sufficient historical data.

## 6. Monitoring and Review

The SLIs will be monitored through Prometheus and visualized in Grafana.

The team should:

- Review availability and latency trends regularly.
- Investigate alerts when SLO thresholds are breached.
- Track error budget consumption.
- Review incidents and identify recurring reliability problems.
- Reassess SLO targets as traffic and production requirements evolve.

## 7. Scope and Limitations

These SLOs are initial internal engineering targets, not contractual Service Level Agreements (SLAs).

The current measurements use HTTP request metrics and do not independently establish infrastructure uptime or guarantee that every user operation is successful.

A production implementation should also define eligible requests, excluded endpoints, traffic requirements, and monitoring retention policies.