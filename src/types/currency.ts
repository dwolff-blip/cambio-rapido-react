export interface CurrencyOption {
  code: string;
  name: string;
  flag: string;
}

export type ChartRange = "1d" | "5d" | "1m" | "6m" | "ytd" | "1y" | "5y" | "max";
export type ChartMode = "value" | "percent";
export type ThemeMode = "light" | "dark";
export type ApiStatusKind = "loading" | "online" | "offline";

export interface ConverterPreferences {
  amount: number;
  from: string;
  to: string;
  compare: string;
  chartRange: ChartRange;
  chartMode: ChartMode;
}

export interface HistoryItem {
  amount: number;
  from: string;
  to: string;
  result: number;
}

export interface RatesCache {
  base: string;
  rates: Record<string, number>;
  date: string;
}

export interface AwesomeQuote {
  code: string;
  codein: string;
  name: string;
  bid: string;
  pctChange: string;
}

export type AwesomeHighlightsResponse = Record<string, AwesomeQuote | undefined>;

export interface FrankfurterLatestResponse {
  base: string;
  date: string;
  rates: Record<string, number>;
}

export interface FrankfurterHistoryResponse {
  base: string;
  rates: Record<string, Record<string, number>>;
}

export interface ChartLineStats {
  code: string;
  dates: string[];
  values: number[];
  pctSeries: number[];
  first: number;
  last: number;
  min: number;
  max: number;
  pctChange: number;
}

export interface ChartSeries {
  dates: string[];
  lines: ChartLineStats[];
}
