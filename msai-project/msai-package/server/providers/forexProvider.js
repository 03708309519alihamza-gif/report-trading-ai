/**
 * forexProvider.js — MSAI backend
 * ---------------------------------------------------------
 * Live forex data via Finnhub's OANDA-sourced quotes, covering the
 * 20-pair universe defined in assetUniverse.js (7 majors + 13
 * minors/crosses). Requires FINNHUB_API_KEY — without it, falls
 * back to mock/demo data cleanly.
 */
import { fetchFinnhubQuote, isFinnhubConfigured } from './finnhubProvider.js';
import { FOREX_UNIVERSE } from '../lib/assetUniverse.js';

export const ForexProvider = {
  name: 'Finnhub/OANDA (Live Forex)',
  isConfigured: isFinnhubConfigured,

  async fetchAssets() {
    if (!isFinnhubConfigured()) return [];

    const results = await Promise.allSettled(
      FOREX_UNIVERSE.map(async (f) => {
        const quote = await fetchFinnhubQuote(f.finnhubSymbol);
        return {
          id: f.id, symbol: f.symbol, name: f.name, pair: f.pair,
          category: 'forex', icon: f.icon,
          price: quote.price, change24h: quote.change24h,
          lastUpdated: quote.lastUpdated,
        };
      })
    );
    return results.filter((r) => r.status === 'fulfilled').map((r) => r.value);
  },
};
