# Practical 22: Failure Simulation

## 1. Overview

Failure simulation is the deliberate introduction of failures
into a system to understand how applications behave under
unfavourable conditions.

It helps developers identify weaknesses and improve system
reliability and resilience.

## 2. Architecture

This practical contains:

- Failure Simulator
- Product Service operation
- Demo application
- Automated tests

The Failure Simulator controls how operations behave.

## 3. Failure Scenarios

### Service Crash

The simulator immediately throws an error indicating that
the service is unavailable.

### Request Timeout

The simulator waits for three seconds before throwing
a timeout error.

This represents a request that takes too long to complete.

### Slow Response

The simulator delays the operation by two seconds before
returning its result.

This represents a service experiencing high latency.

### Recovery

The clearFailure() method removes the simulated failure
so normal operations can resume.

## 4. Automated Testing

Five automated tests cover:

- Normal operation
- Service crash
- Request timeout
- Slow response
- Recovery after failure

All five tests passed.

## 5. Limitations

This is a controlled, in-memory simulation.

It does not simulate actual:

- Server process crashes
- Network disconnections
- DNS failures
- Database outages
- Distributed infrastructure failures

The timeout simulation also uses a fixed delay rather
than enforcing a real client-side timeout deadline.

## 6. Production Considerations

Production systems should consider:

- Request timeouts
- Circuit breakers
- Retry policies with backoff
- Health checks
- Logging and monitoring
- Graceful degradation
- Redundancy and failover

Tools such as Chaos Monkey and LitmusChaos can help
test failures in real distributed environments.

## 7. Key Takeaway

Failure simulation helps developers understand how systems
behave when dependencies become unavailable or unreliable.

The objective is not simply to detect failures, but to
design systems that can recover and continue providing
essential functionality.