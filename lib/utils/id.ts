export function createId(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`;
}

/** Simulated network latency for mock services. */
export function delay(ms = 450) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
