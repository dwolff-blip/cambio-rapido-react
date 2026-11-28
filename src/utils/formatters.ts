import { CURRENCIES, ZERO_DECIMAL_CURRENCIES } from "../constants/currencies";

export function isValidCurrencyCode(code: string): boolean {
  return CURRENCIES.some((c) => c.code === code);
}

export function formatCurrency(value: number, currencyCode: string): string {
  const decimals = ZERO_DECIMAL_CURRENCIES.has(currencyCode) ? 0 : 2;
  try {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: currencyCode,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(value);
  } catch {
    return `${value.toFixed(decimals)} ${currencyCode}`;
  }
}

export function formatNumber(value: number, decimals = 4): string {
  return new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(value);
}

export function formatRateValue(rate: number | null | undefined): string {
  if (typeof rate !== "number" || Number.isNaN(rate)) return "--";
  if (rate > 0 && rate < 0.01) return formatNumber(rate, 6);
  if (rate >= 100) return formatNumber(rate, 2);
  return formatNumber(rate, 4);
}

export function formatPercent(pct: number): string {
  const sign = pct >= 0 ? "+" : "";
  return `${sign}${formatNumber(pct, 2)}%`;
}

export function formatDatePtBr(isoDate: string): string {
  if (!isoDate) return "--";
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function formatShortDatePtBr(isoDate: string): string {
  if (!isoDate) return "--";
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}`;
}

export function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function calculateRate(
  fromCode: string,
  toCode: string,
  ratesMap: Record<string, number>
): number | null {
  if (fromCode === toCode) return 1;
  const directRate = ratesMap[toCode];
  if (typeof directRate === "number" && directRate > 0) {
    return directRate;
  }
  return null;
}

export function pickDefaultCompareCurrency(fromCode: string, toCode: string): string {
  const candidates = ["EUR", "USD", "BRL", "GBP", "CHF", "JPY"];
  return candidates.find((code) => code !== fromCode && code !== toCode) || "NONE";
}
