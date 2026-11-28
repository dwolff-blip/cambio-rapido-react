import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AdSlot } from "../components/AdSlot";
import { CurrencySelect } from "../components/CurrencySelect";
import { HighlightsCard } from "../components/HighlightsCard";
import { CURRENCIES } from "../constants/currencies";
import { useMarket } from "../context/MarketContext";
import { calculateRate, formatCurrency, formatDatePtBr, formatRateValue } from "../utils/formatters";

export function RatesPage() {
  const {
    prefs,
    parsedAmount,
    rates,
    ratesDate,
    setFromCurrency,
    setToCurrency,
    refreshMarketData
  } = useMarket();
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const referenceAmount = parsedAmount !== null && parsedAmount > 0 ? parsedAmount : 1;

  const filteredCurrencies = useMemo(() => {
    const term = query.trim().toLowerCase();
    return CURRENCIES.filter((c) => {
      if (c.code === prefs.from) return false;
      if (!term) return true;
      return c.code.toLowerCase().includes(term) || c.name.toLowerCase().includes(term);
    });
  }, [query, prefs.from]);

  function handleSelectTarget(code: string) {
    setToCurrency(code);
    navigate("/");
  }

  return (
    <div className="container page-layout">
      <div className="single-page-layout">
        <section className="card" aria-labelledby="rates-table-heading">
          <div className="section-row">
            <div>
              <h2 id="rates-table-heading">Todas as cotações em relação a {prefs.from}</h2>
              <p className="muted-text">
                Base calculada para {formatCurrency(referenceAmount, prefs.from)} · Data base:{" "}
                {formatDatePtBr(ratesDate)}
              </p>
            </div>
            <button className="action-btn" type="button" onClick={refreshMarketData}>
              ↻ Atualizar
            </button>
          </div>

          <div className="rates-toolbar">
            <div className="field-group">
              <label htmlFor="rates-base-currency">Moeda base</label>
              <CurrencySelect
                id="rates-base-currency"
                name="rates-base"
                value={prefs.from}
                onChange={setFromCurrency}
              />
            </div>

            <div className="field-group">
              <label htmlFor="rates-filter">Filtrar moeda</label>
              <input
                id="rates-filter"
                className="search-input"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Ex.: EUR, Iene, Libra..."
              />
            </div>
          </div>

          {filteredCurrencies.length === 0 ? (
            <p className="history-empty">Nenhuma moeda encontrada para "{query}".</p>
          ) : (
            <div className="rates-grid">
              {filteredCurrencies.map((currency) => {
                const rate = calculateRate(prefs.from, currency.code, rates);
                const converted = rate !== null ? referenceAmount * rate : null;

                return (
                  <div key={currency.code} className="rate-tile">
                    <div className="rate-tile-info">
                      <span className="rate-tile-code">
                        {currency.flag} {currency.code}
                      </span>
                      <span className="rate-tile-name">{currency.name}</span>
                    </div>

                    <div className="rate-tile-value">
                      <strong>
                        {converted !== null ? formatCurrency(converted, currency.code) : "--"}
                      </strong>
                      <span>
                        {rate !== null ? `1 ${prefs.from} = ${formatRateValue(rate)}` : "Carregando..."}
                      </span>
                    </div>

                    <button
                      type="button"
                      className="mini-chip"
                      onClick={() => handleSelectTarget(currency.code)}
                      title={`Converter ${prefs.from} para ${currency.code}`}
                    >
                      Usar
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <AdSlot
          variant="mobile"
          description="Compatível com Google AdSense ou patrocínio direto de fintechs e casas de câmbio."
        />
      </div>

      <aside className="sidebar-column" aria-label="Barra lateral">
        <AdSlot
          variant="desktop"
          description="Bloco 300×250 otimizado para monetização sem atrapalhar o uso da ferramenta."
        />
        <HighlightsCard />
      </aside>
    </div>
  );
}
