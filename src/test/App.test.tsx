import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "../App";
import { STORAGE_KEYS } from "../constants/currencies";
import { clearChartMemoryCache } from "../services/currencyApi";

function mockStandardApis() {
  return vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url.includes("/v1/latest")) {
      const base = new URL(url).searchParams.get("base") || "USD";
      const rates =
        base === "BRL"
          ? { USD: 0.2, EUR: 0.18, GBP: 0.15 }
          : { BRL: 5.5, EUR: 0.9, GBP: 0.78 };
      return new Response(
        JSON.stringify({ base, date: "2026-11-27", rates }),
        { status: 200 }
      );
    }
    if (url.includes("awesomeapi")) {
      return new Response(
        JSON.stringify({
          USDBRL: { code: "USD", codein: "BRL", name: "Dólar Americano/Real", bid: "5.50", pctChange: "0.45" },
          EURBRL: { code: "EUR", codein: "BRL", name: "Euro/Real", bid: "6.10", pctChange: "-0.20" },
          GBPBRL: { code: "GBP", codein: "BRL", name: "Libra/Real", bid: "7.00", pctChange: "0.10" }
        }),
        { status: 200 }
      );
    }
    if (url.includes("/v1/")) {
      return new Response(
        JSON.stringify({
          base: "USD",
          rates: {
            "2026-11-26": { BRL: 5.4, EUR: 0.89 },
            "2026-11-27": { BRL: 5.5, EUR: 0.9 }
          }
        }),
        { status: 200 }
      );
    }
    return new Response("not found", { status: 404 });
  });
}

describe("App integration", () => {
  beforeEach(() => {
    localStorage.clear();
    clearChartMemoryCache();
    window.location.hash = "#/";
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders converter, calculates conversion, saves history and navigates routes", async () => {
    vi.stubGlobal("fetch", mockStandardApis());
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText("Cotações online")).toBeInTheDocument();
    });

    expect(screen.getByText(/550,00/)).toBeInTheDocument();

    // Save to history
    fireEvent.click(screen.getByRole("button", { name: /Salvar no histórico/i }));
    expect(screen.getByRole("button", { name: "Usar" })).toBeInTheDocument();

    // Navigate to Cotações
    fireEvent.click(screen.getByRole("link", { name: "Cotações" }));
    expect(await screen.findByText(/Todas as cotações em relação a USD/i)).toBeInTheDocument();

    // Navigate to Sobre
    fireEvent.click(screen.getByRole("link", { name: "Sobre" }));
    expect(await screen.findByText(/Comparação: JavaScript Puro vs\. React/i)).toBeInTheDocument();

    // Back to Conversor
    fireEvent.click(screen.getByRole("link", { name: /Voltar para o Conversor/i }));
    expect(await screen.findByRole("heading", { name: "Converter moeda" })).toBeInTheDocument();
  });

  it("falls back to cached rates when network fails", async () => {
    localStorage.setItem(
      STORAGE_KEYS.RATES_CACHE,
      JSON.stringify({ base: "USD", date: "2026-11-26", rates: { USD: 1, BRL: 5.25 } })
    );
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new Error("offline"))));

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText("Modo offline (cache)")).toBeInTheDocument();
    });
    expect(screen.getByText(/525,00/)).toBeInTheDocument();
  });
});
