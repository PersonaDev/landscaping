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

/** Lots bigger than this many square feet cost this much more a month. */
export interface SizeOption {
  over: number;
  add: number;
}

export interface PlanConfig {
  frequencies: FreqOption[];
  scopes: ScopeOption[];
  services: ServiceItem[];
  /** Empty until the owner sets them in the admin. Prices are then shown as starting prices. */
  sizes?: SizeOption[];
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

/** The extra for a lot this size: the biggest step it passes. */
export function sizeAddon(lotSqFt: number, sizes: SizeOption[] = []) {
  const passed = sizes.filter((size) => size.over > 0 && lotSqFt > size.over);
  return passed.sort((a, b) => b.over - a.over)[0]?.add ?? 0;
}

/** "2 visits a month" from a plan text such as "bi-weekly (2x/month)". */
export function visits(frequency: FreqOption) {
  const count = frequency.text.match(/(\d+)x\/month/)?.[1];
  return count ? `${count} visit${count === "1" ? "" : "s"} a month` : frequency.label;
}

export const dollars = (amount: number) =>
  `$${Number.isInteger(amount) ? amount : amount.toFixed(2)}`;
