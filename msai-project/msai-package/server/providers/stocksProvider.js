/**
 * stocksProvider.js — MSAI backend
 * ---------------------------------------------------------
 * Live stock data via Finnhub's /quote endpoint, covering the
 * 28-stock universe defined in assetUniverse.js (large-cap,
 * cross-sector). Requires FINNHUB_API_KEY — without it, falls
 * back to mock/demo data cleanly. Note: free-tier Finnhub quotes
 * for US equities are close to real-time during market hours, but
 * this is not guaranteed — never presented as guaranteed-instant.
 */
import { fetchFinnhubQuote, isFinnhubConfigured } from './finnhubProvider.js';
import { STOCKS_UNIVERSE } from '../lib/assetUniverse.js';

export const StocksProvider = {
  name: 'Finnhub (Live Stocks)',
  isConfigured: isFinnhubConfigured,

  async fetchAssets() {
    if (!isFinnhubConfigured()) return [];

    const results = await Promise.allSettled(
      STOCKS_UNIVERSE.map(async (s) => {
        const quote = await fetchFinnhubQuote(s.symbol);
        return {
          id: s.id, symbol: s.symbol, name: s.name, pair: s.pair,
          category: 'stock', icon: s.icon,
          price: quote.price, change24h: quote.change24h,
          lastUpdated: quote.lastUpdated,
        };
      })
    );
    return results.filter((r) => r.status === 'fulfilled').map((r) => r.value);
  },
};
