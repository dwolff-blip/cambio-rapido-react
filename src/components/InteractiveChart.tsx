import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { CHART_RANGES } from "../constants/currencies";
import { useMarket } from "../context/MarketContext";
import { computeChartGeometry } from "../utils/chartMath";
import { formatDatePtBr, formatPercent, formatRateValue } from "../utils/formatters";
import { CurrencySelect } from "./CurrencySelect";

export function InteractiveChart() {
  const {
    prefs,
    chartSeries,
    chartStatus,
    chartMessage,
    setCompareCurrency,
    setChartRange,
    setChartMode
  } = useMarket();

  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [tooltipLeft, setTooltipLeft] = useState<number>(12);

  const stageRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setHoverIndex(null);
  }, [chartSeries, prefs.chartMode]);

  const geometry = useMemo(() => {
    if (!chartSeries || chartSeries.dates.length < 2) return null;
    return computeChartGeometry(chartSeries, prefs.chartMode, prefs.chartRange);
  }, [chartSeries, prefs.chartMode, prefs.chartRange]);

  useLayoutEffect(() => {
    if (hoverIndex === null || !geometry || !stageRef.current) return;
    const stageWidth = stageRef.current.clientWidth;
    const pointX = geometry.xCoords[hoverIndex];
    const pixelX = (pointX / geometry.width) * stageWidth;
    const tooltipWidth = tooltipRef.current?.offsetWidth || 175;
    const showOnLeft = pixelX + tooltipWidth + 16 > stageWidth;
    const leftPos = showOnLeft ? Math.max(8, pixelX - tooltipWidth - 12) : pixelX + 12;
    setTooltipLeft(leftPos);
  }, [hoverIndex, geometry]);

  function handlePointerUpdate(clientX: number) {
    if (!geometry || !chartSeries || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    if (rect.width <= 0) return;

    const svgX = ((clientX - rect.left) / rect.width) * geometry.width;
    const clampedX = Math.max(
      geometry.padLeft,
      Math.min(geometry.width - geometry.padRight, svgX)
    );
    const ratio = geometry.plotWidth > 0 ? (clampedX - geometry.padLeft) / geometry.plotWidth : 0;
    const index = Math.max(
      0,
      Math.min(chartSeries.dates.length - 1, Math.round(ratio * (chartSeries.dates.length - 1)))
    );
    setHoverIndex(index);
  }

  const activePointX =
    hoverIndex !== null && geometry ? geometry.xCoords[hoverIndex] : null;

  return (
    <section className="card chart-card" aria-labelledby="chart-heading">
      <div className="chart-top">
        <div>
          <h2 id="chart-heading">Histórico e comparação</h2>
          <p className="muted-text">Base: 1 {prefs.from}</p>
        </div>

        <div className="chart-controls">
          <div className="compare-field">
            <label htmlFor="compare-currency">2ª linha:</label>
            <CurrencySelect
              id="compare-currency"
              name="compare"
              value={prefs.compare}
              onChange={setCompareCurrency}
              includeNoneOption
            />
          </div>

          <div className="segmented-control" role="group" aria-label="Modo de escala do gráfico">
            <button
              type="button"
              className={`seg-btn${prefs.chartMode === "value" ? " active" : ""}`}
              aria-pressed={prefs.chartMode === "value"}
              onClick={() => setChartMode("value")}
            >
              Valor
            </button>
            <button
              type="button"
              className={`seg-btn${prefs.chartMode === "percent" ? " active" : ""}`}
              aria-pressed={prefs.chartMode === "percent"}
              onClick={() => setChartMode("percent")}
            >
              % Var.
            </button>
          </div>
        </div>
      </div>

      <div className="range-tabs" role="group" aria-label="Período do gráfico">
        {CHART_RANGES.map((range) => {
          const active = prefs.chartRange === range.key;
          return (
            <button
              key={range.key}
              type="button"
              className={`range-btn${active ? " active" : ""}`}
              aria-pressed={active}
              onClick={() => setChartRange(range.key)}
            >
              {range.label}
            </button>
          );
        })}
      </div>

      <div className="chart-legend" aria-live="polite">
        {chartSeries?.lines.map((line, index) => {
          const isUp = line.pctChange >= 0;
          const lineClass = index === 0 ? "line-1" : "line-2";
          return (
            <div key={line.code} className="legend-item">
              <div className="legend-left">
                <span className={`legend-dot ${lineClass}`} aria-hidden="true" />
                <div>
                  <span className="legend-code">
                    {prefs.from} → {line.code}
                  </span>
                  <span className="legend-range-minmax">
                    Mín {formatRateValue(line.min)} · Máx {formatRateValue(line.max)}
                  </span>
                </div>
              </div>
              <div className="legend-stats">
                <span className="legend-value">
                  {formatRateValue(line.last)} {line.code}
                </span>
                <span className={`legend-change ${isUp ? "up" : "down"}`}>
                  {formatPercent(line.pctChange)}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div ref={stageRef} className="chart-stage">
        <svg
          ref={svgRef}
          className="rate-chart"
          viewBox="0 0 720 300"
          role="img"
          aria-label="Gráfico histórico interativo de cotações"
          onPointerMove={(event) => handlePointerUpdate(event.clientX)}
          onPointerDown={(event) => handlePointerUpdate(event.clientX)}
          onPointerLeave={() => setHoverIndex(null)}
        >
          {geometry && chartSeries && (
            <>
              {geometry.yTicks.map((tick, idx) => (
                <g key={idx}>
                  <line
                    x1={geometry.padLeft}
                    y1={tick.y.toFixed(1)}
                    x2={geometry.width - geometry.padRight}
                    y2={tick.y.toFixed(1)}
                    className="chart-grid-line"
                  />
                  <text
                    x={geometry.padLeft - 8}
                    y={(tick.y + 4).toFixed(1)}
                    textAnchor="end"
                    className={`chart-axis-text${
                      !geometry.isPercentMode && geometry.hasSecondLine ? " axis-1" : ""
                    }`}
                  >
                    {tick.leftLabel}
                  </text>
                  {tick.rightLabel !== null && (
                    <text
                      x={geometry.width - geometry.padRight + 8}
                      y={(tick.y + 4).toFixed(1)}
                      textAnchor="start"
                      className="chart-axis-text axis-2"
                    >
                      {tick.rightLabel}
                    </text>
                  )}
                </g>
              ))}

              {geometry.xTicks.map((tick, idx) => (
                <text
                  key={idx}
                  x={tick.x.toFixed(1)}
                  y={geometry.height - 10}
                  textAnchor={tick.anchor}
                  className="chart-axis-text"
                >
                  {tick.label}
                </text>
              ))}

              <polygon points={geometry.areaPoints} fill="var(--chart-1-soft)" />

              {geometry.linePoints.map((lp, lineIdx) => (
                <polyline
                  key={chartSeries.lines[lineIdx].code}
                  points={lp.polylinePoints}
                  className={lineIdx === 0 ? "chart-line-1" : "chart-line-2"}
                />
              ))}

              {hoverIndex !== null && activePointX !== null && (
                <>
                  <line
                    x1={activePointX.toFixed(1)}
                    y1={geometry.padTop}
                    x2={activePointX.toFixed(1)}
                    y2={geometry.padTop + geometry.plotHeight}
                    className="chart-crosshair"
                  />
                  {geometry.linePoints.map((lp, lineIdx) => (
                    <circle
                      key={chartSeries.lines[lineIdx].code}
                      cx={activePointX.toFixed(1)}
                      cy={lp.yCoords[hoverIndex].toFixed(1)}
                      r={5}
                      className={lineIdx === 0 ? "chart-marker-1" : "chart-marker-2"}
                    />
                  ))}
                </>
              )}
            </>
          )}
        </svg>

        {hoverIndex !== null && chartSeries && (
          <div
            ref={tooltipRef}
            className="chart-tooltip"
            style={{ left: `${tooltipLeft}px` }}
          >
            <div className="tooltip-date">{formatDatePtBr(chartSeries.dates[hoverIndex])}</div>
            {chartSeries.lines.map((line, lineIdx) => {
              const dotClass = lineIdx === 0 ? "line-1" : "line-2";
              const val = line.values[hoverIndex];
              const pct = line.pctSeries[hoverIndex];
              return (
                <div key={line.code} className="tooltip-row">
                  <span>
                    <span className={`legend-dot ${dotClass} legend-dot-inline`} />
                    {line.code}
                  </span>
                  <strong>
                    {formatRateValue(val)} ({formatPercent(pct)})
                  </strong>
                </div>
              );
            })}
          </div>
        )}

        {chartStatus !== "ready" && (
          <div className="chart-overlay">{chartMessage}</div>
        )}
      </div>

      <p className="chart-note muted-text">
        {prefs.chartRange === "1d"
          ? "1d exibe a variação entre o fechamento anterior e a última cotação diária (dados BCE/Frankfurter)."
          : "Passe o mouse ou arraste o dedo sobre o gráfico para comparar os valores por data."}
      </p>
    </section>
  );
}
