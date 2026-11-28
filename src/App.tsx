import { HashRouter, Route, Routes } from "react-router-dom";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { MarketProvider } from "./context/MarketContext";
import { ConverterPage } from "./pages/ConverterPage";

export function App() {
  return (
    <HashRouter>
      <MarketProvider>
        <div className="app-shell">
          <Header />
          <main className="app-main">
            <Routes>
              <Route path="/" element={<ConverterPage />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </MarketProvider>
    </HashRouter>
  );
}

export default App;
