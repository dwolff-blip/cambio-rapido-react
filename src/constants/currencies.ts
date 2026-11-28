import type { ChartRange, ConverterPreferences, CurrencyOption } from "../types/currency";

export const STORAGE_KEYS = {
  PREFS: "cambio_rapido_prefs_v1",
  HISTORY: "cambio_rapido_history_v1",
  RATES_CACHE: "cambio_rapido_rates_cache_v1",
  THEME: "cambio_rapido_theme_v1"
} as const;

export const MAX_HISTORY_ITEMS = 6;
export const MAX_CHART_POINTS = 320;

export const CURRENCIES: CurrencyOption[] = [
  { code: "BRL", name: "Real Brasileiro", flag: "🇧🇷" },
  { code: "USD", name: "Dólar Americano", flag: "🇺🇸" },
  { code: "EUR", name: "Euro", flag: "🇪🇺" },
  { code: "GBP", name: "Libra Esterlina", flag: "🇬🇧" },
  { code: "CAD", name: "Dólar Canadense", flag: "🇨🇦" },
  { code: "AUD", name: "Dólar Australiano", flag: "🇦🇺" },
  { code: "CHF", name: "Franco Suíço", flag: "🇨🇭" },
  { code: "JPY", name: "Iene Japonês", flag: "🇯🇵" },
  { code: "CNY", name: "Yuan Chinês", flag: "🇨🇳" },
  { code: "MXN", name: "Peso Mexicano", flag: "🇲🇽" },
  { code: "INR", name: "Rúpia Indiana", flag: "🇮🇳" },
  { code: "KRW", name: "Won Sul-Coreano", flag: "🇰🇷" },
  { code: "SEK", name: "Coroa Sueca", flag: "🇸🇪" },
  { code: "NOK", name: "Coroa Norueguesa", flag: "🇳🇴" },
  { code: "DKK", name: "Coroa Dinamarquesa", flag: "🇩🇰" },
  { code: "NZD", name: "Dólar Neozelandês", flag: "🇳🇿" },
  { code: "TRY", name: "Lira Turca", flag: "🇹🇷" },
  { code: "ZAR", name: "Rand Sul-Africano", flag: "🇿🇦" },
  { code: "CZK", name: "Coroa Tcheca", flag: "🇨🇿" },
  { code: "HKD", name: "Dólar de Hong Kong", flag: "🇭🇰" },
  { code: "HUF", name: "Florim Húngaro", flag: "🇭🇺" },
  { code: "IDR", name: "Rupia Indonésia", flag: "🇮🇩" },
  { code: "ILS", name: "Novo Shekel Israelense", flag: "🇮🇱" },
  { code: "ISK", name: "Coroa Islandesa", flag: "🇮🇸" },
  { code: "MYR", name: "Ringgit Malaio", flag: "🇲🇾" },
  { code: "PHP", name: "Peso Filipino", flag: "🇵🇭" },
  { code: "PLN", name: "Zlóti Polonês", flag: "🇵🇱" },
  { code: "RON", name: "Leu Romeno", flag: "🇷🇴" },
  { code: "SGD", name: "Dólar de Singapura", flag: "🇸🇬" },
  { code: "THB", name: "Baht Tailandês", flag: "🇹🇭" }
];

export const ZERO_DECIMAL_CURRENCIES = new Set(["JPY", "KRW", "ISK"]);

export const QUICK_PAIRS: Array<{ from: string; to: string }> = [
  { from: "USD", to: "BRL" },
  { from: "EUR", to: "BRL" },
  { from: "GBP", to: "BRL" },
  { from: "BRL", to: "USD" }
];

export const QUICK_AMOUNTS = [1, 10, 50, 100, 1000] as const;

export const CHART_RANGES: Array<{ key: ChartRange; label: string }> = [
  { key: "1d", label: "1d" },
  { key: "5d", label: "5d" },
  { key: "1m", label: "1m" },
  { key: "6m", label: "6m" },
  { key: "ytd", label: "YTD" },
  { key: "1y", label: "1y" },
  { key: "5y", label: "5y" },
  { key: "max", label: "Max" }
];

export const HIGHLIGHT_KEYS = ["USDBRL", "EURBRL", "GBPBRL"] as const;

export const DEFAULT_PREFERENCES: ConverterPreferences = {
  amount: 100,
  from: "USD",
  to: "BRL",
  compare: "EUR",
  chartRange: "1m",
  chartMode: "value"
};
