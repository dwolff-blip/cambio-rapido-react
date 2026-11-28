import { MAX_CHART_POINTS } from "../constants/currencies";
import type {
  ChartLineStats,
  ChartMode,
  ChartRange,
  ChartSeries,
  FrankfurterHistoryResponse
} from "../types/currency";
import { formatDatePtBr, formatNumber, formatRateValue, formatShortDatePtBr, toIsoDate } from "./formatters";

export interface ChartBounds {
  startDate: string;
  endDate: string;
  tailCount: number | null;
}

export interface YDomain {
  min: number;
  max: number;
}

export function getChartDateBounds(rangeKey: ChartRange, referenceDate = new Date()): ChartBounds {
  const end = new Date(referenceDate);
  const start = new Date(end);

  switch (rangeKey) {
    case "1d":
      start.setDate(end.getDate() - 7);
      return { startDate: toIsoDate(start), endDate: toIsoDate(end), tailCount: 2 };
    case "5d":
      start.setDate(end.getDate() - 12);
      return { startDate: toIsoDate(start), endDate: toIsoDate(end), tailCount: 6 };
    case "1m":
      start.setMonth(end.getMonth() - 1);
      return { startDate: toIsoDate(start), endDate: toIsoDate(end), tailCount: null };
    case "6m":
      start.setMonth(end.getMonth() - 6);
      return { startDate: toIsoDate(start), endDate: toIsoDate(end), tailCount: null };
    case "ytd": {
      const jan1 = new Date(end.getFullYear(), 0, 1);
      // Caso seja início de janeiro sem dias úteis suficientes, recua 7 dias
      if (end.getTime() - jan1.getTime() < 4 * 86400000) {
        jan1.setDate(jan1.getDate() - 7);
      }
      return { startDate: toIsoDate(jan1), endDate: toIsoDate(end), tailCount: null };
    }
    case "1y":
      start.setFullYear(end.getFullYear() - 1);
      return { startDate: toIsoDate(start), endDate: toIsoDate(end), tailCount: null };
    case "5y":
      start.setFullYear(end.getFullYear() - 5);
      return { startDate: toIsoDate(start), endDate: toIsoDate(end), tailCount: null };
    case "max":
    default:
      return { startDate: "1999-01-04", endDate: toIsoDate(end), tailCount: null };
  }
}

export function downsamplePoints<T>(points: T[], maxPoints: number): T[] {
  if (points.length <= maxPoints) return points;
  const sampled: T[] = [];
  const step = (points.length - 1) / (maxPoints - 1);
  for (let i = 0; i < maxPoints; i++) {
    sampled.push(points[Math.round(i * step)]);
  }
  return sampled;
}

export function buildLineStats(dates: string[], values: number[], code: string): ChartLineStats {
  const first = values[0];
  const last = values[values.length - 1];
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pctChange = first > 0 ? ((last - first) / first) * 100 : 0;
  const pctSeries = values.map((v) => (first > 0 ? ((v - first) / first) * 100 : 0));

  return {
    code,
    dates,
    values,
    pctSeries,
    first,
    last,
    min,
    max,
    pctChange
  };
}

export function buildChartSeries(
  rawData: FrankfurterHistoryResponse,
  fromCode: string,
  toCode: string,
  compareCode: string,
  tailCount: number | null,
  referenceDate = new Date()
): ChartSeries | null {
  const hasCompare = Boolean(compareCode && compareCode !== "NONE" && compareCode !== toCode);
  let dateEntries = Object.entries(rawData.rates || {}).sort(([a], [b]) => a.localeCompare(b));

  // Caso from === to (e sem outra moeda diferente), gera datas sintéticas dos últimos pontos
  if (dateEntries.length === 0) {
    const today = toIsoDate(referenceDate);
    const prev = new Date(referenceDate);
    prev.setDate(prev.getDate() - 1);
    dateEntries = [
      [toIsoDate(prev), {}],
      [today, {}]
    ];
  }

  if (tailCount && dateEntries.length > tailCount) {
    dateEntries = dateEntries.slice(-tailCount);
  }

  const sampled = downsamplePoints(dateEntries, MAX_CHART_POINTS);
  const dates = sampled.map(([date]) => date);

  const primaryValues = sampled.map(([, dayRates]) => {
    if (toCode === fromCode) return 1;
    return dayRates[toCode];
  });

  if (primaryValues.some((v) => typeof v !== "number")) {
    return null;
  }

  const lines: ChartLineStats[] = [buildLineStats(dates, primaryValues, toCode)];

  if (hasCompare) {
    const secondaryValues = sampled.map(([, dayRates]) => {
      if (compareCode === fromCode) return 1;
      return dayRates[compareCode];
    });

    if (secondaryValues.every((v) => typeof v === "number")) {
      lines.push(buildLineStats(dates, secondaryValues, compareCode));
    }
  }

  return { dates, lines };
}

export function getYDomain(values: number[], forceZeroInclude = false): YDomain {
  let min = Math.min(...values);
  let max = Math.max(...values);

  if (forceZeroInclude) {
    min = Math.min(min, 0);
    max = Math.max(max, 0);
  }

  if (min === max) {
    const pad = min === 0 ? 1 : Math.abs(min) * 0.05;
    return { min: min - pad, max: max + pad };
  }

  const pad = (max - min) * 0.1;
  return { min: min - pad, max: max + pad };
}

export interface ChartGeometry {
  width: number;
  height: number;
  padLeft: number;
  padRight: number;
  padTop: number;
  padBottom: number;
  plotWidth: number;
  plotHeight: number;
  isPercentMode: boolean;
  hasSecondLine: boolean;
  xCoords: number[];
  linePoints: Array<{
    yCoords: number[];
    polylinePoints: string;
  }>;
  areaPoints: string;
  yTicks: Array<{
    y: number;
    leftLabel: string;
    rightLabel: string | null;
  }>;
  xTicks: Array<{
    x: number;
    anchor: "start" | "middle" | "end";
    label: string;
  }>;
}

export function computeChartGeometry(
  series: ChartSeries,
  chartMode: ChartMode,
  chartRange: ChartRange
): ChartGeometry {
  const width = 720;
  const height = 300;
  const isPercentMode = chartMode === "percent";
  const hasSecondLine = series.lines.length > 1;
  const padLeft = 58;
  const padRight = !isPercentMode && hasSecondLine ? 58 : 20;
  const padTop = 20;
  const padBottom = 34;
  const plotWidth = width - padLeft - padRight;
  const plotHeight = height - padTop - padBottom;

  const domains = isPercentMode
    ? (() => {
        const allPct = series.lines.flatMap((l) => l.pctSeries);
        const shared = getYDomain(allPct, true);
        return series.lines.map(() => shared);
      })()
    : series.lines.map((l) => getYDomain(l.values, false));

  const xCoords = series.dates.map((_, index) => {
    if (series.dates.length <= 1) return padLeft + plotWidth / 2;
    return padLeft + (index / (series.dates.length - 1)) * plotWidth;
  });

  const linePoints = series.lines.map((line, lineIdx) => {
    const sourceArr = isPercentMode ? line.pctSeries : line.values;
    const domain = domains[lineIdx];
    const yCoords = sourceArr.map((val) => {
      const norm = (val - domain.min) / (domain.max - domain.min);
      return padTop + plotHeight - norm * plotHeight;
    });
    const polylinePoints = yCoords
      .map((y, i) => `${xCoords[i].toFixed(1)},${y.toFixed(1)}`)
      .join(" ");
    return { yCoords, polylinePoints };
  });

  const firstCoords = linePoints[0].yCoords.map(
    (y, i) => `${xCoords[i].toFixed(1)},${y.toFixed(1)}`
  );
  const bottomY = (padTop + plotHeight).toFixed(1);
  const areaPoints = [
    `${xCoords[0].toFixed(1)},${bottomY}`,
    ...firstCoords,
    `${xCoords[xCoords.length - 1].toFixed(1)},${bottomY}`
  ].join(" ");

  const ticks = 4;
  const yTicks = Array.from({ length: ticks + 1 }, (_, i) => {
    const ratio = i / ticks;
    const y = padTop + plotHeight - ratio * plotHeight;
    const valLeft = domains[0].min + ratio * (domains[0].max - domains[0].min);
    const leftLabel = isPercentMode ? `${formatNumber(valLeft, 1)}%` : formatRateValue(valLeft);

    let rightLabel: string | null = null;
    if (!isPercentMode && hasSecondLine) {
      const valRight = domains[1].min + ratio * (domains[1].max - domains[1].min);
      rightLabel = formatRateValue(valRight);
    }

    return { y, leftLabel, rightLabel };
  });

  const dateIndices = [0, Math.floor((series.dates.length - 1) / 2), series.dates.length - 1];
  const uniqueDateIndices = [...new Set(dateIndices)];
  const xTicks = uniqueDateIndices.map((idx, pos) => {
    const anchor: "start" | "middle" | "end" =
      pos === 0 ? "start" : pos === uniqueDateIndices.length - 1 ? "end" : "middle";
    const label =
      chartRange === "5y" || chartRange === "max"
        ? formatDatePtBr(series.dates[idx])
        : formatShortDatePtBr(series.dates[idx]);
    return { x: xCoords[idx], anchor, label };
  });

  return {
    width,
    height,
    padLeft,
    padRight,
    padTop,
    padBottom,
    plotWidth,
    plotHeight,
    isPercentMode,
    hasSecondLine,
    xCoords,
    linePoints,
    areaPoints,
    yTicks,
    xTicks
  };
}
