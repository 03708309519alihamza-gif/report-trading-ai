/**
 * metalsProvider.js — MSAI backend
 * ---------------------------------------------------------
 * Live metals data via Finnhub's OANDA-sourced quotes. Requires
 * FINNHUB_API_KEY (see finnhubProvider.js) — without it, every
 * call fails fast and metals correctly fall back to mock/demo
 * data rather than crashing or silently claiming live.
 */
import { fetchFinnhubQuote, isFinnhubConfigured } from './finnhubProvider.js';
import { METALS_UNIVERSE } from '../lib/assetUniverse.js';

export const MetalsProvider = {
  name: 'Finnhub/OANDA (Live Metals)',
  isConfigured: isFinnhubConfigured,

  /** Returns raw asset records for whichever metals successfully quote. Never throws — partial results are fine, caller checks which ids are present. */
  async fetchAssets() {
    if (!isFinnhubConfigured()) return [];

    const results = await Promise.allSettled(
      METALS_UNIVERSE.map(async (m) => {
        const quote = await fetchFinnhubQuote(m.finnhubSymbol);
        return {
          id: m.id, symbol: m.symbol, name: m.name, pair: m.pair,
          category: 'metal', icon: m.icon,
          price: quote.price, change24h: quote.change24h,
          lastUpdated: quote.lastUpdated,
        };
      })
    );
    return results.filter((r) => r.status === 'fulfilled').map((r) => r.value);
  },
};
