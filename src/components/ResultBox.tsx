import { useMarket } from "../context/MarketContext";
import { useTransientLabel } from "../hooks/useTransientLabel";
import { formatCurrency, formatDatePtBr, formatRateValue } from "../utils/formatters";

export function ResultBox() {
  const {
    prefs,
    parsedAmount,
    unitRate,
    convertedValue,
    ratesDate,
    lastConversionText,
    saveCurrentToHistory,
    refreshMarketData,
    setFeedbackMessage
  } = useMarket();

  const [copyLabel, flashCopyLabel] = useTransientLabel("📋 Copiar resultado");
  const [shareLabel, flashShareLabel] = useTransientLabel("🔗 Compartilhar");
  const [saveLabel, flashSaveLabel] = useTransientLabel("★ Salvar no histórico");

  const isValidAmount = parsedAmount !== null;

  const sourceText = !isValidAmount
    ? "Informe um valor válido"
    : `${formatCurrency(parsedAmount, prefs.from)} =`;

  const valueText = !isValidAmount
    ? "--"
    : convertedValue === null
      ? "Indisponível"
      : formatCurrency(convertedValue, prefs.to);

  const unitRateText = !isValidAmount
    ? "Taxa: --"
    : unitRate === null
      ? "Taxa não encontrada"
      : `1 ${prefs.from} = ${formatRateValue(unitRate)} ${prefs.to}`;

  const dateText =
    isValidAmount && unitRate === null
      ? "Data base: --"
      : `Data base: ${formatDatePtBr(ratesDate)}`;

  async function handleCopy() {
    if (!lastConversionText) return;
    try {
      await navigator.clipboard.writeText(lastConversionText);
      flashCopyLabel("✓ Copiado!");
    } catch {
      setFeedbackMessage("Não foi possível acessar a área de transferência neste navegador.");
    }
  }

  async function handleShare() {
    if (!lastConversionText) return;
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: "Câmbio Rápido",
          text: lastConversionText,
          url: window.location.href
        });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(lastConversionText);
      flashShareLabel("✓ Link/Texto copiado!");
    } catch {
      setFeedbackMessage("Não foi possível acessar a área de transferência neste navegador.");
    }
  }

  function handleSaveHistory() {
    if (!isValidAmount || parsedAmount <= 0 || unitRate === null) return;
    saveCurrentToHistory();
    flashSaveLabel("✓ Salvo!");
  }

  return (
    <section className="result-box" aria-live="polite">
      <div className="result-main">
        <span className="result-source">{sourceText}</span>
        <strong className="result-value">{valueText}</strong>
      </div>
      <div className="result-meta">
        <span>{unitRateText}</span>
        <span>{dateText}</span>
      </div>

      <div className="result-actions">
        <button className="action-btn primary" type="button" onClick={handleCopy}>
          {copyLabel}
        </button>
        <button className="action-btn" type="button" onClick={handleShare}>
          {shareLabel}
        </button>
        <button className="action-btn" type="button" onClick={handleSaveHistory}>
          {saveLabel}
        </button>
        <button className="action-btn" type="button" onClick={refreshMarketData}>
          ↻ Atualizar
        </button>
      </div>
    </section>
  );
}
