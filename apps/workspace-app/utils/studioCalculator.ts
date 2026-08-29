export type ProjectComplexity = "standard" | "complex" | "enterprise";
export type TurnaroundSpeed = "standard" | "expedited";
export type StudioCurrency = "NGN" | "USD" | "GBP" | "EUR";

export interface DynamicScopeParams {
  basePriceNGN: number;
  complexity: ProjectComplexity;
  turnaround: TurnaroundSpeed;
  targetCurrency?: StudioCurrency;
  exchangeRates?: Record<string, number>;
}

export interface ScopeEstimateResult {
  baseAmountNGN: number;
  complexityMultiplier: number;
  expeditedSurchargeNGN: number;
  totalAmountNGN: number;
  convertedAmount: number;
  currency: StudioCurrency;
  formattedDisplay: string;
}

export const COMPLEXITY_MULTIPLIERS: Record<ProjectComplexity, { multiplier: number; label: string; description: string }> = {
  standard: {
    multiplier: 1.0,
    label: "Standard",
    description: "Standard production quality with standard asset topology and revisions.",
  },
  complex: {
    multiplier: 1.5,
    label: "Complex",
    description: "High-fidelity detailing, complex shaders, advanced rigs, or interactive logic.",
  },
  enterprise: {
    multiplier: 2.2,
    label: "Enterprise",
    description: "Custom pipeline integration, priority studio director oversight, and unlimited iterations.",
  },
};

export const DEFAULT_EXCHANGE_RATES: Record<string, number> = {
  NGN: 1500,
  USD: 1,
  GBP: 0.79,
  EUR: 0.92,
};

/**
 * Converts an NGN amount into target currency using exchange rate dictionary.
 */
export function convertCurrency(
  amountInNGN: number,
  targetCurrency: StudioCurrency = "NGN",
  exchangeRates: Record<string, number> = DEFAULT_EXCHANGE_RATES
): number {
  if (!amountInNGN || amountInNGN <= 0) {
    return 0;
  }
  if (targetCurrency === "NGN") {
    return Math.round(amountInNGN);
  }

  const ngnRate = exchangeRates.NGN || DEFAULT_EXCHANGE_RATES.NGN;
  const targetRate = exchangeRates[targetCurrency] || DEFAULT_EXCHANGE_RATES[targetCurrency] || 1;

  // Convert NGN to USD base, then USD base to target currency
  const usdAmount = amountInNGN / ngnRate;
  const converted = usdAmount * targetRate;

  return Math.round(converted);
}

/**
 * Formats a currency value with its official international symbol and comma groupings.
 */
export function formatCurrencySymbol(amount: number, currency: StudioCurrency = "NGN"): string {
  const rounded = Math.round(amount || 0);
  const formattedNumber = rounded.toLocaleString();

  switch (currency) {
    case "USD":
      return `$${formattedNumber}`;
    case "GBP":
      return `£${formattedNumber}`;
    case "EUR":
      return `€${formattedNumber}`;
    case "NGN":
    default:
      return `₦${formattedNumber}`;
  }
}

/**
 * Computes estimated project price taking into account discipline base price, complexity, turnaround, and currency.
 */
export function calculateDynamicScopeEstimate({
  basePriceNGN,
  complexity = "standard",
  turnaround = "standard",
  targetCurrency = "NGN",
  exchangeRates = DEFAULT_EXCHANGE_RATES,
}: DynamicScopeParams): ScopeEstimateResult {
  const base = Math.max(0, basePriceNGN || 0);
  const complexityConfig = COMPLEXITY_MULTIPLIERS[complexity] || COMPLEXITY_MULTIPLIERS.standard;
  const subtotalNGN = base * complexityConfig.multiplier;

  const expeditedSurchargeNGN = turnaround === "expedited" ? subtotalNGN * 0.25 : 0;
  const totalAmountNGN = Math.round(subtotalNGN + expeditedSurchargeNGN);

  const convertedAmount = convertCurrency(totalAmountNGN, targetCurrency, exchangeRates);
  const formattedDisplay = formatCurrencySymbol(convertedAmount, targetCurrency);

  return {
    baseAmountNGN: base,
    complexityMultiplier: complexityConfig.multiplier,
    expeditedSurchargeNGN: Math.round(expeditedSurchargeNGN),
    totalAmountNGN,
    convertedAmount,
    currency: targetCurrency,
    formattedDisplay,
  };
}
