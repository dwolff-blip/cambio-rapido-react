import { Link } from "react-router-dom";
import { GuideCard } from "../components/GuideCard";

export function AboutPage() {
  return (
    <div className="container single-page-layout">
      <GuideCard />

      <section className="card" aria-labelledby="architecture-heading">
        <h2 id="architecture-heading">Comparação: JavaScript Puro vs. React</h2>
        <p className="muted-text">
          Esta aplicação é a evolução do serviço estático original <strong>Câmbio Rápido</strong>,
          migrada de manipulação direta do DOM para uma arquitetura declarativa baseada em
          componentes React com TypeScript.
        </p>

        <div className="comparison-grid">
          <div className="comparison-box">
            <h3>Versão anterior (HTML/CSS/JS puro)</h3>
            <ul>
              <li>Estado global mutável e referências manuais via <code>document.getElementById</code>.</li>
              <li>Atualização da interface por <code>innerHTML</code>, <code>textContent</code> e <code>createElementNS</code> no gráfico SVG.</li>
              <li>Listeners imperativos acoplados aos elementos HTML da página única.</li>
            </ul>
          </div>

          <div className="comparison-box">
            <h3>Versão atual (React + TypeScript + Vite)</h3>
            <ul>
              <li>Interface dividida em componentes reutilizáveis (conversor, gráfico SVG declarativo, histórico, destaques).</li>
              <li>Estado reativo com <code>useState</code>, <code>useMemo</code> e contexto compartilhado (<code>MarketContext</code>).</li>
              <li>Ciclo de vida e requisições assíncronas isolados em <code>useEffect</code> com <code>AbortController</code> e serviços tipados.</li>
              <li>Navegação client-side com <code>React Router</code> entre Conversor, Cotações e Sobre.</li>
            </ul>
          </div>
        </div>

        <div className="result-actions">
          <Link className="action-btn primary" to="/">
            ← Voltar para o Conversor
          </Link>
          <Link className="action-btn" to="/cotacoes">
            Ver todas as cotações
          </Link>
        </div>
      </section>
    </div>
  );
}
