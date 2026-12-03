// Simulated order lifecycle. Everything is derived from the order's createdAt,
// so the tracking page shows the same state after a refresh or on another device.

export const STEPS = ["received", "preparing", "baking", "delivering", "delivered"];

const MIN = 60 * 1000;

export function getPhaseDurations(order) {
  const driveMinutes = Math.min(
    20,
    Math.max(4, Math.round(((order.routeDuration ?? 600) / 60) * 1.15)),
  );
  return {
    received: 1 * MIN,
    preparing: (order.priority ? 3 : 6) * MIN,
    baking: 2 * MIN, // wood-fired oven at 450°C: fast!
    delivering: driveMinutes * MIN,
  };
}

export function getEstimatedDelivery(order) {
  const d = getPhaseDurations(order);
  const start = new Date(order.createdAt ?? Date.now()).getTime();
  const total = d.received + d.preparing + d.baking + d.delivering;
  return new Date(start + total).toISOString();
}

// Where the order is at time `now` (ms).
export function getTrackingState(order, now) {
  const d = getPhaseDurations(order);
  const start = new Date(order.createdAt).getTime();
  const elapsed = Math.max(0, now - start);

  let acc = 0;
  for (const step of STEPS.slice(0, 4)) {
    if (elapsed < acc + d[step]) {
      const progress = (elapsed - acc) / d[step];
      return {
        status: step,
        stepIndex: STEPS.indexOf(step),
        stepProgress: progress,
        driverProgress: step === "delivering" ? progress : 0,
        msLeft: getTotal(d) - elapsed,
      };
    }
    acc += d[step];
  }
  return {
    status: "delivered",
    stepIndex: 4,
    stepProgress: 1,
    driverProgress: 1,
    msLeft: 0,
    deliveredAt: start + getTotal(d),
  };
}

function getTotal(d) {
  return d.received + d.preparing + d.baking + d.delivering;
}

export function canBePrioritized(order, now) {
  if (order.priority) return false;
  const { stepIndex } = getTrackingState(order, now);
  return stepIndex <= 1; // only while still in the queue / being prepared
}
