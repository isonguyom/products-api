const ServiceRegistry = require("./serviceRegistry");

const registry = new ServiceRegistry();

console.log("\n--- Register Services ---");

registry.register("product-service", "localhost", 3001);
registry.register("product-service", "localhost", 3002);
registry.register("order-service", "localhost", 4001);

console.log("\n--- Discover Product Service ---");

console.log(registry.discover("product-service"));

console.log("\n--- Mark Instance Unhealthy ---");

registry.setHealth("product-service", 3001, false);

console.log("\n--- Discover Healthy Instances ---");

console.log(registry.discover("product-service"));

console.log("\n--- Deregister Instance ---");

registry.deregister("product-service", 3002);

console.log("\n--- Final Discovery ---");

try {
  console.log(registry.discover("product-service"));
} catch (error) {
  console.log(error.message);
}