class EventBus {
  constructor() {
    this.listeners = {};
  }

  subscribe(event, callback) {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }

    this.listeners[event].push(callback);
  }

  publish(event, data) {
    const callbacks = this.listeners[event] || [];

    for (const callback of callbacks) {
      setTimeout(() => {
        callback(data);
      }, 1000);
    }
  }
}

module.exports = EventBus;