import type {
  AwesomeHighlightsResponse,
  FrankfurterHistoryResponse,
  FrankfurterLatestResponse
} from "../types/currency";

const chartMemoryCache = new Map<string, FrankfurterHistoryResponse>();

export function clearChartMemoryCache(): void {
  chartMemoryCache.clear();
}

export async function fetchFrankfurterRates(
  baseCurrency: string,
  signal?: AbortSignal
): Promise<FrankfurterLatestResponse> {
  const url = `https://api.frankfurter.dev/v1/latest?base=${encodeURIComponent(baseCurrency)}`;
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Frankfurter retornou HTTP ${response.status}`);
  }
  return (await response.json()) as FrankfurterLatestResponse;
}

export async function fetchAwesomeHighlights(
  signal?: AbortSignal
): Promise<AwesomeHighlightsResponse> {
  const url = "https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL,GBP-BRL";
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`AwesomeAPI retornou HTTP ${response.status}`);
  }
  return (await response.json()) as AwesomeHighlightsResponse;
}

export async function fetchFrankfurterHistory(
  baseCurrency: string,
  symbols: string[],
  startDate: string,
  endDate: string,
  signal?: AbortSignal
): Promise<FrankfurterHistoryResponse> {
  const uniqueSymbols = [...new Set(symbols)].filter((code) => code && code !== baseCurrency);
  if (uniqueSymbols.length === 0) {
    return { base: baseCurrency, rates: {} };
  }

  const cacheKey = `${baseCurrency}|${uniqueSymbols.slice().sort().join(",")}|${startDate}|${endDate}`;
  const cached = chartMemoryCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const url =
    `https://api.frankfurter.dev/v1/${startDate}..${endDate}` +
    `?base=${encodeURIComponent(baseCurrency)}` +
    `&symbols=${encodeURIComponent(uniqueSymbols.join(","))}`;

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Histórico Frankfurter retornou HTTP ${response.status}`);
  }
  const data = (await response.json()) as FrankfurterHistoryResponse;
  chartMemoryCache.set(cacheKey, data);
  return data;
}

export interface MarketBundle {
  rates: Record<string, number>;
  ratesDate: string;
  highlights: AwesomeHighlightsResponse | null;
}

export async function fetchMarketBundle(
  baseCurrency: string,
  signal?: AbortSignal
): Promise<MarketBundle> {
  // Requisições independentes executadas em paralelo com Promise.all
  const [ratesResult, highlightsResult] = await Promise.all([
    fetchFrankfurterRates(baseCurrency, signal),
    fetchAwesomeHighlights(signal).catch(() => null)
  ]);

  return {
    rates: { ...ratesResult.rates, [baseCurrency]: 1 },
    ratesDate: ratesResult.date || "",
    highlights: highlightsResult
  };
}
