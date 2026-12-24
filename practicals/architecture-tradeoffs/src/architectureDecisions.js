class ArchitectureDecisions {
  constructor() {
    this.decisions = [];
  }

  addDecision(category, optionA, optionB, chosenOption, reason) {
    const decision = {
      category,
      options: [optionA, optionB],
      chosenOption,
      reason,
    };

    this.decisions.push(decision);

    return decision;
  }

  getDecisions() {
    return this.decisions;
  }

  findDecision(category) {
    return this.decisions.find(
      (decision) => decision.category === category
    );
  }

  getSummary() {
    return this.decisions.map((decision) => ({
      category: decision.category,
      chosenOption: decision.chosenOption,
      reason: decision.reason,
    }));
  }
}

module.exports = ArchitectureDecisions;