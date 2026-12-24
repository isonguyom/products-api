const test = require("node:test");
const assert = require("node:assert/strict");

const ArchitectureDecisions = require("../src/architectureDecisions");

test("should record an architecture decision", () => {
  const architecture = new ArchitectureDecisions();

  const decision = architecture.addDecision(
    "Database",
    "SQL",
    "NoSQL",
    "SQL",
    "Financial transactions require ACID guarantees."
  );

  assert.equal(decision.category, "Database");
  assert.equal(decision.chosenOption, "SQL");
});

test("should store multiple decisions", () => {
  const architecture = new ArchitectureDecisions();

  architecture.addDecision(
    "Database",
    "SQL",
    "NoSQL",
    "SQL",
    "Structured transactions."
  );

  architecture.addDecision(
    "Architecture",
    "Monolith",
    "Microservices",
    "Monolith",
    "Simpler initial deployment."
  );

  assert.equal(architecture.getDecisions().length, 2);
});

test("should find a decision by category", () => {
  const architecture = new ArchitectureDecisions();

  architecture.addDecision(
    "Database",
    "SQL",
    "NoSQL",
    "SQL",
    "Transactional requirements."
  );

  const decision = architecture.findDecision("Database");

  assert.equal(decision.chosenOption, "SQL");
});

test("should return undefined for an unknown category", () => {
  const architecture = new ArchitectureDecisions();

  const decision = architecture.findDecision("Unknown");

  assert.equal(decision, undefined);
});

test("should generate a decision summary", () => {
  const architecture = new ArchitectureDecisions();

  architecture.addDecision(
    "Architecture",
    "Monolith",
    "Microservices",
    "Monolith",
    "Small team."
  );

  const summary = architecture.getSummary();

  assert.equal(summary.length, 1);
  assert.equal(summary[0].category, "Architecture");
  assert.equal(summary[0].chosenOption, "Monolith");
  assert.equal(summary[0].reason, "Small team.");
});