export interface FreqOption {
  label: string;
  price: number;
  text: string;
  recommended?: boolean;
}

export interface ScopeOption {
  label: string;
  addon: number;
  text: string;
}

export interface ServiceItem {
  name: string;
  minScope: number;
}

export interface PlanConfig {
  frequencies: FreqOption[];
  scopes: ScopeOption[];
  services: ServiceItem[];
}

/** Shown until the saved plan loads. Keep in step with DEFAULT_PLAN_CONFIG in api/handler.js. */
export const DEFAULT_FREQ: FreqOption[] = [
  { label: "Monthly", price: 45, text: "monthly (1x/month)" },
  { label: "Bi-weekly", price: 100, text: "bi-weekly (2x/month)", recommended: true },
];

export const DEFAULT_SCOPE: ScopeOption[] = [
  { label: "Basic", addon: 0, text: "basic" },
  { label: "Full service", addon: 20, text: "full service" },
  { label: "Total care", addon: 40, text: "total care" },
];

export const DEFAULT_SERVICES: ServiceItem[] = [
  { name: "Front/Back Yard Mowing", minScope: 0 },
  { name: "Edging & trimming", minScope: 0 },
  { name: "Driveway blowout", minScope: 0 },
  { name: "Hand weeding", minScope: 0 },
  { name: "Garden bed care", minScope: 1 },
  { name: "Fertilizer", minScope: 1 },
  { name: "Aeration", minScope: 1 },
  { name: "Shrub trimming", minScope: 2 },
  { name: "Monthly sprinkler check", minScope: 2 },
];

export function calcPrice(
  freq: number,
  scope: number,
  frequencies: FreqOption[],
  scopes: ScopeOption[],
) {
  return (frequencies[freq]?.price ?? 45) + (scopes[scope]?.addon ?? 0);
}

/** ", 2 visits" from a plan text such as "bi-weekly (2x/month)". Empty when the text has no count. */
export function visits(frequency: FreqOption) {
  const count = frequency.text.match(/(\d+)x\/month/)?.[1];
  return count ? `, ${count} visit${count === "1" ? "" : "s"}` : "";
}
