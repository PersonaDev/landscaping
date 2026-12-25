export type Counted = "visit" | "price" | "call" | "text";

/** Adds one to today's total, once per visit. Sends the step and nothing about the person. */
export function count(step: Counted) {
  try {
    const key = `counted-${step}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    navigator.sendBeacon("/api/count", new Blob([JSON.stringify({ step })], { type: "application/json" }));
  } catch {
    // A visit that isn't counted is fine.
  }
}
