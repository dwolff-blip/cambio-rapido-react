import { CHART_RANGES, DEFAULT_PREFERENCES, STORAGE_KEYS } from "../constants/currencies";
import type { ConverterPreferences, HistoryItem, RatesCache, ThemeMode } from "../types/currency";
import { isValidCurrencyCode, pickDefaultCompareCurrency } from "../utils/formatters";

export function loadStorageJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function saveStorageJson<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Ignora silenciosamente caso o armazenamento esteja indisponível
  }
}

export function loadPreferences(): ConverterPreferences {
  const saved = loadStorageJson<Partial<ConverterPreferences> | null>(STORAGE_KEYS.PREFS, null);
  if (!saved) return DEFAULT_PREFERENCES;

  const from =
    typeof saved.from === "string" && isValidCurrencyCode(saved.from)
      ? saved.from
      : DEFAULT_PREFERENCES.from;
  const to =
    typeof saved.to === "string" && isValidCurrencyCode(saved.to)
      ? saved.to
      : DEFAULT_PREFERENCES.to;

  const compare =
    saved.compare === "NONE" || (typeof saved.compare === "string" && isValidCurrencyCode(saved.compare))
      ? saved.compare
      : pickDefaultCompareCurrency(from, to);

  const validRanges = CHART_RANGES.map((r) => r.key);
  const chartRange =
    saved.chartRange && validRanges.includes(saved.chartRange)
      ? saved.chartRange
      : DEFAULT_PREFERENCES.chartRange;

  const chartMode =
    saved.chartMode === "value" || saved.chartMode === "percent"
      ? saved.chartMode
      : DEFAULT_PREFERENCES.chartMode;

  const amount =
    typeof saved.amount === "number" && !Number.isNaN(saved.amount) && saved.amount >= 0
      ? saved.amount
      : DEFAULT_PREFERENCES.amount;

  return { amount, from, to, compare, chartRange, chartMode };
}

export function savePreferences(prefs: ConverterPreferences): void {
  saveStorageJson(STORAGE_KEYS.PREFS, prefs);
}

export function loadHistory(): HistoryItem[] {
  const list = loadStorageJson<unknown>(STORAGE_KEYS.HISTORY, []);
  return Array.isArray(list) ? (list as HistoryItem[]) : [];
}

export function saveHistory(items: HistoryItem[]): void {
  saveStorageJson(STORAGE_KEYS.HISTORY, items);
}

export function loadRatesCache(): RatesCache | null {
  return loadStorageJson<RatesCache | null>(STORAGE_KEYS.RATES_CACHE, null);
}

export function saveRatesCache(cache: RatesCache): void {
  saveStorageJson(STORAGE_KEYS.RATES_CACHE, cache);
}

export function loadInitialTheme(): ThemeMode {
  const savedTheme = loadStorageJson<ThemeMode | null>(STORAGE_KEYS.THEME, null);
  if (savedTheme === "dark" || savedTheme === "light") {
    return savedTheme;
  }
  const prefersDark =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  return prefersDark ? "dark" : "light";
}

export function saveTheme(theme: ThemeMode): void {
  saveStorageJson(STORAGE_KEYS.THEME, theme);
}
