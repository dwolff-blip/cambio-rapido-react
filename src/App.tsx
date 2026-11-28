import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { MarketProvider } from "./context/MarketContext";
import { AboutPage } from "./pages/AboutPage";
import { ConverterPage } from "./pages/ConverterPage";
import { RatesPage } from "./pages/RatesPage";

export function App() {
  return (
    <HashRouter>
      <MarketProvider>
        <div className="app-shell">
          <Header />
          <main className="app-main">
            <Routes>
              <Route path="/" element={<ConverterPage />} />
              <Route path="/cotacoes" element={<RatesPage />} />
              <Route path="/sobre" element={<AboutPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </MarketProvider>
    </HashRouter>
  );
}

export default App;
