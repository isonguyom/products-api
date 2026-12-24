const test = require("node:test");
const assert = require("node:assert/strict");

const ServiceRegistry = require("../src/serviceRegistry");

test("should register and discover a service instance", () => {
  const registry = new ServiceRegistry();

  registry.register("product-service", "localhost", 3001);

  const instances = registry.discover("product-service");

  assert.equal(instances.length, 1);
  assert.equal(instances[0].host, "localhost");
  assert.equal(instances[0].port, 3001);
});

test("should discover multiple service instances", () => {
  const registry = new ServiceRegistry();

  registry.register("product-service", "localhost", 3001);
  registry.register("product-service", "localhost", 3002);

  const instances = registry.discover("product-service");

  assert.equal(instances.length, 2);
});

test("should exclude unhealthy instances from discovery", () => {
  const registry = new ServiceRegistry();

  registry.register("product-service", "localhost", 3001);
  registry.register("product-service", "localhost", 3002);

  registry.setHealth("product-service", 3001, false);

  const instances = registry.discover("product-service");

  assert.equal(instances.length, 1);
  assert.equal(instances[0].port, 3002);
});

test("should deregister a service instance", () => {
  const registry = new ServiceRegistry();

  registry.register("product-service", "localhost", 3001);
  registry.register("product-service", "localhost", 3002);

  registry.deregister("product-service", 3001);

  const instances = registry.discover("product-service");

  assert.equal(instances.length, 1);
  assert.equal(instances[0].port, 3002);
});

test("should throw when no healthy instances are available", () => {
  const registry = new ServiceRegistry();

  registry.register("product-service", "localhost", 3001);
  registry.setHealth("product-service", 3001, false);

  assert.throws(
    () => registry.discover("product-service"),
    /No healthy instances found/
  );
});