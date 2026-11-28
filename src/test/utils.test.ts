import { describe, expect, it } from "vitest";
import {
  calculateRate,
  formatCurrency,
  formatDatePtBr,
  formatPercent,
  formatRateValue,
  formatShortDatePtBr,
  pickDefaultCompareCurrency
} from "../utils/formatters";
import { buildChartSeries, computeChartGeometry, getChartDateBounds } from "../utils/chartMath";

describe("formatters", () => {
  it("calculates direct and identical currency rates", () => {
    expect(calculateRate("USD", "USD", {})).toBe(1);
    expect(calculateRate("USD", "BRL", { BRL: 5.75 })).toBe(5.75);
    expect(calculateRate("USD", "XYZ", { BRL: 5.75 })).toBeNull();
  });

  it("formats zero-decimal currencies and standard currencies", () => {
    const jpy = formatCurrency(1500, "JPY");
    expect(jpy).not.toContain(",");
    const brl = formatCurrency(100, "BRL");
    expect(brl).toContain("100,00");
  });

  it("formats dates and rates cleanly", () => {
    expect(formatDatePtBr("2026-11-27")).toBe("27/11/2026");
    expect(formatShortDatePtBr("2026-11-27")).toBe("27/11");
    expect(formatRateValue(0.004512)).toBe("0,004512");
    expect(formatRateValue(152.345)).toBe("152,35");
    expect(formatPercent(2.5)).toBe("+2,50%");
    expect(formatPercent(-1.25)).toBe("-1,25%");
  });

  it("picks a sensible default compare currency avoiding from/to", () => {
    expect(pickDefaultCompareCurrency("USD", "BRL")).toBe("EUR");
    expect(pickDefaultCompareCurrency("EUR", "USD")).toBe("BRL");
  });
});

describe("chartMath", () => {
  it("builds date bounds consistently", () => {
    const ref = new Date(2026, 0, 2); // 2 Jan 2026
    const ytd = getChartDateBounds("ytd", ref);
    expect(ytd.startDate).toBe("2025-12-25");
    expect(ytd.endDate).toBe("2026-01-02");
  });

  it("builds chart series for 1 or 2 currencies and handles from === to", () => {
    const sameSeries = buildChartSeries(
      { base: "USD", rates: {} },
      "USD",
      "USD",
      "NONE",
      null,
      new Date(2026, 10, 27)
    );
    expect(sameSeries).not.toBeNull();
    expect(sameSeries?.dates).toHaveLength(2);
    expect(sameSeries?.lines[0].values).toEqual([1, 1]);

    const dualSeries = buildChartSeries(
      {
        base: "USD",
        rates: {
          "2026-11-25": { BRL: 5.0, EUR: 0.9 },
          "2026-11-26": { BRL: 5.5, EUR: 0.95 }
        }
      },
      "USD",
      "BRL",
      "EUR",
      null
    );
    expect(dualSeries?.lines).toHaveLength(2);
    expect(dualSeries?.lines[0].pctChange).toBeCloseTo(10);

    const geometry = computeChartGeometry(dualSeries!, "value", "1m");
    expect(geometry.yTicks).toHaveLength(5);
    expect(geometry.yTicks[0].rightLabel).not.toBeNull();
    expect(geometry.xTicks).toHaveLength(2);
  });
});
