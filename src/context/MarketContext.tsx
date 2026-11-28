import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode
} from "react";
import { MAX_HISTORY_ITEMS } from "../constants/currencies";
import { fetchFrankfurterHistory, fetchMarketBundle } from "../services/currencyApi";
import {
  loadHistory,
  loadPreferences,
  loadRatesCache,
  saveHistory,
  savePreferences,
  saveRatesCache
} from "../services/storage";
import type {
  ApiStatusKind,
  AwesomeHighlightsResponse,
  ChartMode,
  ChartRange,
  ChartSeries,
  ConverterPreferences,
  HistoryItem
} from "../types/currency";
import { buildChartSeries, getChartDateBounds } from "../utils/chartMath";
import { calculateRate, formatCurrency, formatRateValue } from "../utils/formatters";

export type ChartLoadStatus = "loading" | "ready" | "empty" | "error";

interface MarketContextValue {
  prefs: ConverterPreferences;
  amountInputText: string;
  parsedAmount: number | null;
  rates: Record<string, number>;
  ratesDate: string;
  highlights: AwesomeHighlightsResponse | null;
  highlightsError: boolean;
  apiStatus: ApiStatusKind;
  apiStatusText: string;
  feedbackMessage: string;
  setFeedbackMessage: (msg: string) => void;
  history: HistoryItem[];
  chartSeries: ChartSeries | null;
  chartStatus: ChartLoadStatus;
  chartMessage: string;
  convertedValue: number | null;
  unitRate: number | null;
  lastConversionText: string;
  setAmountText: (raw: string) => void;
  setQuickAmount: (value: number) => void;
  setFromCurrency: (code: string) => void;
  setToCurrency: (code: string) => void;
  setCurrencyPair: (from: string, to: string) => void;
  swapCurrencies: () => void;
  setCompareCurrency: (code: string) => void;
  setChartRange: (range: ChartRange) => void;
  setChartMode: (mode: ChartMode) => void;
  refreshMarketData: () => void;
  saveCurrentToHistory: () => void;
  clearHistory: () => void;
  applyHistoryItem: (item: HistoryItem) => void;
}

const MarketContext = createContext<MarketContextValue | null>(null);

export function MarketProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<ConverterPreferences>(() => loadPreferences());
  const [amountInputText, setAmountInputText] = useState<string>(() => String(loadPreferences().amount));
  const [ratesState, setRatesState] = useState<{
    base: string;
    rates: Record<string, number>;
    date: string;
  }>({ base: "", rates: {}, date: "" });
  const [highlights, setHighlights] = useState<AwesomeHighlightsResponse | null>(null);
  const [highlightsError, setHighlightsError] = useState<boolean>(false);
  const [apiStatus, setApiStatus] = useState<ApiStatusKind>("loading");
  const [apiStatusText, setApiStatusText] = useState<string>("Carregando cotações...");
  const [feedbackMessage, setFeedbackMessage] = useState<string>("");
  const [history, setHistory] = useState<HistoryItem[]>(() => loadHistory());
  const [chartSeries, setChartSeries] = useState<ChartSeries | null>(null);
  const [chartStatus, setChartStatus] = useState<ChartLoadStatus>("loading");
  const [chartMessage, setChartMessage] = useState<string>("Carregando gráfico...");
  const [refreshTick, setRefreshTick] = useState<number>(0);

  // Persiste preferências sempre que mudam
  useEffect(() => {
    savePreferences(prefs);
  }, [prefs]);

  // Carrega cotações atuais + destaques em paralelo ao trocar moeda base ou atualizar
  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setApiStatus("loading");
      setApiStatusText("Atualizando cotações...");
      setFeedbackMessage("");
      setHighlightsError(false);

      try {
        const bundle = await fetchMarketBundle(prefs.from, controller.signal);
        if (controller.signal.aborted) return;

        setRatesState({
          base: prefs.from,
          rates: bundle.rates,
          date: bundle.ratesDate
        });
        saveRatesCache({
          base: prefs.from,
          rates: bundle.rates,
          date: bundle.ratesDate
        });

        setApiStatus("online");
        setApiStatusText("Cotações online");

        if (bundle.highlights) {
          setHighlights(bundle.highlights);
        } else {
          setHighlights(null);
          setHighlightsError(true);
        }
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;

        const cache = loadRatesCache();
        if (cache && cache.base === prefs.from && cache.rates) {
          setRatesState({
            base: cache.base,
            rates: cache.rates,
            date: cache.date || ""
          });
          setApiStatus("offline");
          setApiStatusText("Modo offline (cache)");
          setFeedbackMessage(
            "Não foi possível consultar a API agora. Exibindo a última cotação salva."
          );
        } else {
          setApiStatus("offline");
          setApiStatusText("Sem conexão");
          setFeedbackMessage(
            "Falha ao carregar cotações. Verifique sua internet e clique em Atualizar."
          );
        }
      }
    }

    void load();

    return () => controller.abort();
  }, [prefs.from, refreshTick]);

  // Carrega série histórica do gráfico em paralelo sem bloquear o conversor
  useEffect(() => {
    const controller = new AbortController();

    async function loadChart() {
      setChartStatus("loading");
      setChartMessage("Carregando gráfico...");

      const { startDate, endDate, tailCount } = getChartDateBounds(prefs.chartRange);
      const symbols = [prefs.to];
      if (prefs.compare && prefs.compare !== "NONE" && prefs.compare !== prefs.to) {
        symbols.push(prefs.compare);
      }

      try {
        const rawData = await fetchFrankfurterHistory(
          prefs.from,
          symbols,
          startDate,
          endDate,
          controller.signal
        );
        if (controller.signal.aborted) return;

        const series = buildChartSeries(
          rawData,
          prefs.from,
          prefs.to,
          prefs.compare,
          tailCount
        );
        if (!series || series.dates.length < 2) {
          setChartSeries(null);
          setChartStatus("empty");
          setChartMessage("Sem dados suficientes para este período.");
          return;
        }

        setChartSeries(series);
        setChartStatus("ready");
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
        setChartStatus("error");
        setChartMessage("Não foi possível carregar o histórico agora.");
      }
    }

    void loadChart();

    return () => controller.abort();
  }, [prefs.from, prefs.to, prefs.compare, prefs.chartRange, refreshTick]);

  const parsedAmount = useMemo(() => {
    const num = parseFloat(amountInputText);
    if (Number.isNaN(num) || num < 0) return null;
    return num;
  }, [amountInputText]);

  const rates = useMemo(
    () => (ratesState.base === prefs.from ? ratesState.rates : {}),
    [ratesState, prefs.from]
  );
  const ratesDate = ratesState.base === prefs.from ? ratesState.date : "";

  const unitRate = useMemo(
    () => calculateRate(prefs.from, prefs.to, rates),
    [prefs.from, prefs.to, rates]
  );

  const convertedValue = useMemo(() => {
    if (parsedAmount === null || unitRate === null) return null;
    return parsedAmount * unitRate;
  }, [parsedAmount, unitRate]);

  const lastConversionText = useMemo(() => {
    if (parsedAmount === null || convertedValue === null || unitRate === null) return "";
    const formattedSource = formatCurrency(parsedAmount, prefs.from);
    const formattedTarget = formatCurrency(convertedValue, prefs.to);
    return `${formattedSource} = ${formattedTarget} (1 ${prefs.from} = ${formatRateValue(unitRate)} ${prefs.to})`;
  }, [parsedAmount, convertedValue, unitRate, prefs.from, prefs.to]);

  const setAmountText = useCallback((raw: string) => {
    setAmountInputText(raw);
    const num = parseFloat(raw);
    if (!Number.isNaN(num) && num >= 0) {
      setPrefs((prev) => ({ ...prev, amount: num }));
    }
  }, []);

  const setQuickAmount = useCallback((value: number) => {
    setAmountInputText(String(value));
    setPrefs((prev) => ({ ...prev, amount: value }));
  }, []);

  const setFromCurrency = useCallback((code: string) => {
    setPrefs((prev) => ({ ...prev, from: code }));
  }, []);

  const setToCurrency = useCallback((code: string) => {
    setPrefs((prev) => ({ ...prev, to: code }));
  }, []);

  const setCurrencyPair = useCallback((from: string, to: string) => {
    setPrefs((prev) => ({ ...prev, from, to }));
  }, []);

  const swapCurrencies = useCallback(() => {
    setPrefs((prev) => ({ ...prev, from: prev.to, to: prev.from }));
  }, []);

  const setCompareCurrency = useCallback((code: string) => {
    setPrefs((prev) => ({ ...prev, compare: code }));
  }, []);

  const setChartRange = useCallback((chartRange: ChartRange) => {
    setPrefs((prev) => ({ ...prev, chartRange }));
  }, []);

  const setChartMode = useCallback((chartMode: ChartMode) => {
    setPrefs((prev) => ({ ...prev, chartMode }));
  }, []);

  const refreshMarketData = useCallback(() => {
    setRefreshTick((n) => n + 1);
  }, []);

  const saveCurrentToHistory = useCallback(() => {
    if (parsedAmount === null || parsedAmount <= 0 || unitRate === null) return;
    const entry: HistoryItem = {
      amount: parsedAmount,
      from: prefs.from,
      to: prefs.to,
      result: parsedAmount * unitRate
    };

    setHistory((prev) => {
      const updated = [entry, ...prev].slice(0, MAX_HISTORY_ITEMS);
      saveHistory(updated);
      return updated;
    });
  }, [parsedAmount, unitRate, prefs.from, prefs.to]);

  const clearHistory = useCallback(() => {
    setHistory([]);
    saveHistory([]);
  }, []);

  const applyHistoryItem = useCallback((item: HistoryItem) => {
    setAmountInputText(String(item.amount));
    setPrefs((prev) => ({
      ...prev,
      amount: item.amount,
      from: item.from,
      to: item.to
    }));
  }, []);

  const value: MarketContextValue = {
    prefs,
    amountInputText,
    parsedAmount,
    rates,
    ratesDate,
    highlights,
    highlightsError,
    apiStatus,
    apiStatusText,
    feedbackMessage,
    setFeedbackMessage,
    history,
    chartSeries,
    chartStatus,
    chartMessage,
    convertedValue,
    unitRate,
    lastConversionText,
    setAmountText,
    setQuickAmount,
    setFromCurrency,
    setToCurrency,
    setCurrencyPair,
    swapCurrencies,
    setCompareCurrency,
    setChartRange,
    setChartMode,
    refreshMarketData,
    saveCurrentToHistory,
    clearHistory,
    applyHistoryItem
  };

  return <MarketContext.Provider value={value}>{children}</MarketContext.Provider>;
}

export function useMarket(): MarketContextValue {
  const ctx = useContext(MarketContext);
  if (!ctx) {
    throw new Error("useMarket deve ser usado dentro de MarketProvider");
  }
  return ctx;
}
