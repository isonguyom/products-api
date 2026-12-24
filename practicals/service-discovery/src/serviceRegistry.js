class ServiceRegistry {
  constructor() {
    this.services = {};
  }

  register(serviceName, host, port) {
    if (!this.services[serviceName]) {
      this.services[serviceName] = [];
    }

    const instance = {
      host,
      port,
      healthy: true,
    };

    this.services[serviceName].push(instance);

    console.log(
      `Registered ${serviceName}: ${host}:${port}`
    );

    return instance;
  }

  discover(serviceName) {
    const instances = this.services[serviceName] || [];

    const healthyInstances = instances.filter(
      (instance) => instance.healthy
    );

    if (healthyInstances.length === 0) {
      throw new Error(`No healthy instances found for ${serviceName}`);
    }

    return healthyInstances;
  }

  setHealth(serviceName, port, healthy) {
    const instances = this.services[serviceName] || [];

    const instance = instances.find(
      (item) => item.port === port
    );

    if (!instance) {
      throw new Error("Service instance not found");
    }

    instance.healthy = healthy;

    console.log(
      `${serviceName}:${port} health: ${healthy ? "UP" : "DOWN"}`
    );
  }

  deregister(serviceName, port) {
    const instances = this.services[serviceName] || [];

    this.services[serviceName] = instances.filter(
      (item) => item.port !== port
    );

    console.log(`Deregistered ${serviceName}:${port}`);
  }
}

module.exports = ServiceRegistry;