# Practical 21: Service Discovery

## 1. Overview

Service discovery allows services in a distributed system
to find and communicate with other service instances
without hardcoding their network addresses.

This practical demonstrates service discovery using a
simple in-memory service registry.

## 2. Architecture

The system contains:

- Service Registry
- Product Service instances
- Order Service instance

Services register their network addresses with the registry.
Clients query the registry to discover available instances.

## 3. Service Registration

The register() method adds a service instance to the registry.

Each instance contains:

- Host
- Port
- Health status

Multiple instances can register under the same service name.

## 4. Service Discovery

The discover() method returns healthy instances for a
requested service.

Unhealthy instances are excluded from the results.

If no healthy instances are available, discovery throws
an error.

## 5. Health Management

The setHealth() method updates an instance's health status.

This allows the registry to distinguish between available
and unavailable service instances.

## 6. Service Deregistration

The deregister() method removes a service instance from
the registry.

This prevents clients from discovering instances that
are no longer registered.

## 7. Testing

The practical includes five automated tests covering:

- Service registration and discovery
- Multiple service instances
- Health filtering
- Service deregistration
- No healthy instances

All five tests passed.

## 8. Limitations

This implementation is a simplified simulation.

It uses:

- In-memory storage
- Manually updated health status
- A single registry instance

It does not provide:

- Automatic health checks or heartbeats
- Network-based service registration
- Registry persistence
- Distributed coordination
- Automatic load balancing

Production systems may use Kubernetes Service DNS,
Consul, Eureka, or etcd for service discovery.

## 9. Key Takeaway

Service discovery removes the need for services to rely
on hardcoded network addresses.

It enables applications to locate available service
instances dynamically as systems scale or change.