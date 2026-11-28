import { Link, NavLink } from "react-router-dom";
import { useMarket } from "../context/MarketContext";
import { useTheme } from "../hooks/useTheme";

export function Header() {
  const { apiStatus, apiStatusText } = useMarket();
  const { theme, toggleTheme } = useTheme();

  const statusClass =
    apiStatus === "online"
      ? "status-pill online"
      : apiStatus === "offline"
        ? "status-pill offline"
        : "status-pill";

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link className="brand" to="/">
          <span className="brand-badge" aria-hidden="true">
            ⇄
          </span>
          <div>
            <h1>Câmbio Rápido</h1>
            <p className="subtitle">Conversor de moedas em tempo real, direto no navegador</p>
          </div>
        </Link>

        <nav className="header-nav" aria-label="Navegação principal">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
          >
            Conversor
          </NavLink>
          <NavLink
            to="/cotacoes"
            className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
          >
            Cotações
          </NavLink>
          <NavLink
            to="/sobre"
            className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
          >
            Sobre
          </NavLink>
        </nav>

        <div className="header-actions">
          <span className={statusClass} aria-live="polite">
            {apiStatusText}
          </span>
          <button
            className="icon-btn"
            type="button"
            onClick={toggleTheme}
            aria-label="Alternar tema claro e escuro"
            title="Alternar tema"
          >
            {theme === "dark" ? "☀️" : "🌙"}
          </button>
        </div>
      </div>
    </header>
  );
}
