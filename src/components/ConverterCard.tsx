import type { FormEvent } from "react";
import { QUICK_AMOUNTS, QUICK_PAIRS } from "../constants/currencies";
import { useMarket } from "../context/MarketContext";
import { CurrencySelect } from "./CurrencySelect";
import { ResultBox } from "./ResultBox";

export function ConverterCard() {
  const {
    prefs,
    amountInputText,
    parsedAmount,
    feedbackMessage,
    setAmountText,
    setQuickAmount,
    setFromCurrency,
    setToCurrency,
    setCurrencyPair,
    swapCurrencies
  } = useMarket();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
  }

  return (
    <section className="card tool-card" aria-labelledby="tool-heading">
      <div className="tool-header">
        <h2 id="tool-heading">Converter moeda</h2>
        <div className="quick-pairs" aria-label="Pares populares">
          {QUICK_PAIRS.map((pair) => {
            const isActive = prefs.from === pair.from && prefs.to === pair.to;
            return (
              <button
                key={`${pair.from}-${pair.to}`}
                type="button"
                className={`chip-btn${isActive ? " active" : ""}`}
                onClick={() => setCurrencyPair(pair.from, pair.to)}
              >
                {pair.from} → {pair.to}
              </button>
            );
          })}
        </div>
      </div>

      <form className="converter-form" onSubmit={handleSubmit} noValidate>
        <div className="field-group amount-group">
          <label htmlFor="amount-input">Valor</label>
          <input
            id="amount-input"
            name="amount"
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            value={amountInputText}
            onChange={(event) => setAmountText(event.target.value)}
            placeholder="Digite o valor"
            required
          />
          <div className="quick-amounts" aria-label="Valores rápidos">
            {QUICK_AMOUNTS.map((val) => {
              const isActive = parsedAmount === val;
              return (
                <button
                  key={val}
                  type="button"
                  className={`mini-chip${isActive ? " active" : ""}`}
                  onClick={() => setQuickAmount(val)}
                >
                  {val === 1000 ? "1.000" : String(val)}
                </button>
              );
            })}
          </div>
        </div>

        <div className="currencies-row">
          <div className="field-group">
            <label htmlFor="from-currency">De</label>
            <CurrencySelect
              id="from-currency"
              name="from"
              value={prefs.from}
              onChange={setFromCurrency}
            />
          </div>

          <button
            className="swap-btn"
            type="button"
            onClick={swapCurrencies}
            aria-label="Inverter moedas"
            title="Inverter moedas"
          >
            ⇄
          </button>

          <div className="field-group">
            <label htmlFor="to-currency">Para</label>
            <CurrencySelect
              id="to-currency"
              name="to"
              value={prefs.to}
              onChange={setToCurrency}
            />
          </div>
        </div>
      </form>

      {feedbackMessage && (
        <div className="feedback-banner" role="alert">
          {feedbackMessage}
        </div>
      )}

      <ResultBox />
    </section>
  );
}
