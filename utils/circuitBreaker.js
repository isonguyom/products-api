const STATES = {
  CLOSED: "CLOSED",
  OPEN: "OPEN",
  HALF_OPEN: "HALF_OPEN",
};

const FAILURE_THRESHOLD = 3;
const OPEN_DURATION = 10000;

let state = STATES.CLOSED;
let failureCount = 0;
let openedAt = null;
let halfOpenRequestInProgress = false;

function openCircuit() {
  state = STATES.OPEN;
  openedAt = Date.now();
  halfOpenRequestInProgress = false;

  console.log("Circuit breaker: OPEN");
}

function closeCircuit() {
  state = STATES.CLOSED;
  failureCount = 0;
  openedAt = null;
  halfOpenRequestInProgress = false;

  console.log("Circuit breaker: CLOSED");
}

function recordFailure() {
  failureCount++;

  if (state === STATES.HALF_OPEN) {
    openCircuit();
    return;
  }

  if (failureCount >= FAILURE_THRESHOLD) {
    openCircuit();
  }
}

async function executeRequest(requestFunction) {
  if (state === STATES.OPEN) {
    const elapsedTime = Date.now() - openedAt;

    if (elapsedTime < OPEN_DURATION) {
      throw new Error("Circuit breaker is OPEN. Request rejected.");
    }

    state = STATES.HALF_OPEN;
    console.log("Circuit breaker: HALF_OPEN");
  }

  if (state === STATES.HALF_OPEN) {
    if (halfOpenRequestInProgress) {
      throw new Error("Circuit breaker is HALF_OPEN. Request rejected.");
    }

    halfOpenRequestInProgress = true;
  }

  const wasHalfOpen = state === STATES.HALF_OPEN;

  try {
    const result = await requestFunction();

    if (wasHalfOpen) {
      closeCircuit();
    } else if (state === STATES.CLOSED) {
      failureCount = 0;
    }

    return result;
  } catch (error) {
    if (error.isCircuitBreakerFailure) {
      recordFailure();
    }

    throw error;
  } finally {
    if (wasHalfOpen) {
      halfOpenRequestInProgress = false;
    }
  }
}

module.exports = {
  executeRequest,
};
