import { afterEach, describe, expect, it, vi } from "vitest";
import {
  clearChartMemoryCache,
  fetchFrankfurterHistory,
  fetchMarketBundle
} from "../services/currencyApi";

describe("currencyApi", () => {
  afterEach(() => {
    clearChartMemoryCache();
    vi.restoreAllMocks();
  });

  it("fetches rates and highlights in parallel and tolerates highlights failure", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("frankfurter")) {
        return new Response(
          JSON.stringify({ base: "USD", date: "2026-11-27", rates: { BRL: 5.8 } }),
          { status: 200 }
        );
      }
      return new Response("down", { status: 503 });
    });
    vi.stubGlobal("fetch", fetchMock);

    const bundle = await fetchMarketBundle("USD");
    expect(bundle.rates).toEqual({ BRL: 5.8, USD: 1 });
    expect(bundle.ratesDate).toBe("2026-11-27");
    expect(bundle.highlights).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("caches history queries in memory", async () => {
    const fetchMock = vi.fn(async () => {
      return new Response(
        JSON.stringify({
          base: "USD",
          rates: { "2026-11-26": { BRL: 5.7 }, "2026-11-27": { BRL: 5.8 } }
        }),
        { status: 200 }
      );
    });
    vi.stubGlobal("fetch", fetchMock);

    await fetchFrankfurterHistory("USD", ["BRL"], "2026-11-01", "2026-11-27");
    await fetchFrankfurterHistory("USD", ["BRL"], "2026-11-01", "2026-11-27");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
