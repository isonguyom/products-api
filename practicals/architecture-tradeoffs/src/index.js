const ArchitectureDecisions = require("./architectureDecisions");

const architecture = new ArchitectureDecisions();

console.log("\n--- Architecture Decision Analysis ---");

// 1. Application Architecture
architecture.addDecision(
  "Application Architecture",
  "Monolith",
  "Microservices",
  "Monolith",
  "The initial platform has a small team and does not require independent service scaling."
);

// 2. Service Communication
architecture.addDecision(
  "Service Communication",
  "Synchronous HTTP",
  "Asynchronous Messaging",
  "Both",
  "Use HTTP for immediate responses and messaging for background tasks."
);

// 3. Database Selection
architecture.addDecision(
  "Database",
  "SQL",
  "NoSQL",
  "SQL",
  "Financial transactions require structured relationships and strong transactional guarantees."
);

// 4. Consistency and Availability
architecture.addDecision(
  "Data Strategy",
  "Strong Consistency",
  "Eventual Consistency",
  "Strong Consistency for balances",
  "Account balances must remain accurate, while non-critical reporting can update asynchronously."
);

// 5. Performance and Cost
architecture.addDecision(
  "Infrastructure",
  "High Performance Infrastructure",
  "Cost-Optimized Infrastructure",
  "Cost-Optimized Infrastructure",
  "The platform should start with affordable infrastructure and scale resources when demand justifies it."
);

// 6. Complexity and Maintainability
architecture.addDecision(
  "Maintainability",
  "Simple Architecture",
  "Complex Distributed Architecture",
  "Simple Architecture",
  "A smaller architecture is easier for the team to understand, test, and maintain."
);

console.log("\n--- Recorded Decisions ---");

console.log(architecture.getDecisions());

console.log("\n--- Architecture Summary ---");

console.table(architecture.getSummary());

console.log("\n--- Find Database Decision ---");

console.log(architecture.findDecision("Database"));