import { useMarket } from "../context/MarketContext";
import { formatCurrency } from "../utils/formatters";

export function HistoryCard() {
  const { history, clearHistory, applyHistoryItem } = useMarket();

  return (
    <section className="card info-card" aria-labelledby="history-heading">
      <div className="section-row">
        <h2 id="history-heading">Histórico recente</h2>
        <button className="text-btn" type="button" onClick={clearHistory}>
          Limpar
        </button>
      </div>
      <p className="muted-text">
        Suas conversões salvas ficam armazenadas apenas no seu navegador (<code>localStorage</code>).
      </p>
      <ul className="history-list">
        {history.length === 0 ? (
          <li className="history-empty">Nenhuma conversão salva ainda.</li>
        ) : (
          history.map((item, index) => (
            <li
              key={`${item.from}-${item.to}-${item.amount}-${index}`}
              className="history-item"
            >
              <span>
                <strong>{formatCurrency(item.amount, item.from)}</strong> →{" "}
                <strong>{formatCurrency(item.result, item.to)}</strong>
              </span>
              <button type="button" onClick={() => applyHistoryItem(item)}>
                Usar
              </button>
            </li>
          ))
        )}
      </ul>
    </section>
  );
}
