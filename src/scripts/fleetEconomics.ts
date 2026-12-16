// Keep pricing calculator constants standalone so the client module does not pull the full site.ts registry (FAQs, legal, copy).
const ROI_DEFAULTS = {
  defaultFleetSize: 15,
  minFleetSize: 1,
  maxFleetSize: 60,
  defaultDailyRate: 1200,
  minDailyRate: 500,
  maxDailyRate: 2500,
  utilizationPct: 45,
  pricingLiftPct: 9,
} as const;

const TIER_RATES = {
  pro: { name: 'Pro', monthlyPrice: 39, annualPrice: 390 },
  business: { name: 'Business', monthlyPrice: 29, annualPrice: 290 },
  enterprise: { name: 'Enterprise', monthlyPrice: null, annualPrice: null },
} as const;

export const formatUSD = (amount: number) =>
  Math.round(amount).toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

export const fleetInputs = [
  { key: 'cars', label: 'Fleet size', min: ROI_DEFAULTS.minFleetSize, max: ROI_DEFAULTS.maxFleetSize, value: ROI_DEFAULTS.defaultFleetSize, step: 1 },
  { key: 'rate', label: 'Average daily rate', min: ROI_DEFAULTS.minDailyRate, max: ROI_DEFAULTS.maxDailyRate, value: ROI_DEFAULTS.defaultDailyRate, step: 50 },
  { key: 'utilization', label: 'Days rented', min: 0, max: 100, value: ROI_DEFAULTS.utilizationPct, step: 1 },
  { key: 'lift-pct', label: 'Rate increase', min: 0, max: 20, value: ROI_DEFAULTS.pricingLiftPct, step: 1 },
] as const;

export function inputLabel(key: string, value: number) {
  if (key === 'cars') return value + (value === 1 ? ' car' : ' cars');
  return key === 'rate' ? formatUSD(value) : value + '%';
}

export function estimateFleet(
  cars: number,
  rate: number,
  utilization: number,
  increase: number,
  monthly = false,
) {
  const tier = TIER_RATES[cars > 50 ? 'enterprise' : cars > 15 ? 'business' : 'pro'];
  const price = monthly ? tier.monthlyPrice : tier.annualPrice;
  const lift = Math.round(cars * 365 * rate * utilization * increase / 10000);
  const cost = price === null ? null : price * cars * (monthly ? 12 : 1);
  return {
    plan: price === null ? 'Enterprise · Custom pricing' : `${tier.name} · ${formatUSD(price)}/car/${monthly ? 'month' : 'year'}`,
    lift: formatUSD(lift),
    cost: cost === null ? 'Custom' : formatUSD(cost),
    net: cost === null ? 'By quote' : formatUSD(lift - cost),
    url: `/demo/?fleet=${cars}&rate=${rate}`,
  };
}
