import { HIGHLIGHT_KEYS } from "../constants/currencies";
import { useMarket } from "../context/MarketContext";
import { formatCurrency } from "../utils/formatters";

export function HighlightsCard() {
  const { highlights, highlightsError, apiStatus } = useMarket();

  const items = HIGHLIGHT_KEYS.map((key) => highlights?.[key]).filter(
    (q): q is NonNullable<typeof q> => Boolean(q)
  );

  return (
    <section className="card quotes-card" aria-labelledby="highlights-heading">
      <h2 id="highlights-heading">Cotações hoje (BRL)</h2>
      <p className="muted-text">Dados paralelos da AwesomeAPI</p>
      <ul className="highlights-list">
        {apiStatus === "loading" && items.length === 0 ? (
          <li className="highlight-item">Carregando cotações...</li>
        ) : highlightsError || items.length === 0 ? (
          <li className="history-empty">Destaques temporariamente indisponíveis.</li>
        ) : (
          items.map((quote) => {
            const pct = parseFloat(quote.pctChange);
            const isUp = pct >= 0;
            const pctLabel = `${isUp ? "+" : ""}${pct.toFixed(2).replace(".", ",")}%`;
            const bidFormatted = formatCurrency(parseFloat(quote.bid), "BRL");

            return (
              <li key={`${quote.code}${quote.codein}`} className="highlight-item">
                <div>
                  <span className="highlight-pair">
                    {quote.code}/{quote.codein}
                  </span>
                  <span className="highlight-name">{quote.name.split("/")[0]}</span>
                </div>
                <div className="highlight-values">
                  <span className="highlight-bid">{bidFormatted}</span>
                  <span className={`highlight-pct ${isUp ? "up" : "down"}`}>{pctLabel}</span>
                </div>
              </li>
            );
          })
        )}
      </ul>
    </section>
  );
}
