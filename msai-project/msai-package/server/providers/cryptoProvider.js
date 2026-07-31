/**
 * cryptoProvider.js — MSAI backend
 * ---------------------------------------------------------
 * Live crypto data via CoinGecko's free public /coins/markets
 * endpoint — now fetching the top N coins BY MARKET CAP directly,
 * rather than a hand-picked fixed list. Market cap is CoinGecko's
 * own live ranking, so this is a genuine, defensible liquidity/
 * relevance criterion, not an arbitrary selection — and scaling
 * from 100 → 200 → 400 coins later is a single number change in
 * assetUniverse.js, nothing here needs to change.
 *
 * Runs server-side ONLY — the browser never talks to CoinGecko
 * directly (that's what fixed the CORS failure in Step 6). No API
 * key needed on CoinGecko's free/anonymous tier, though a free
 * Demo key (env var COINGECKO_API_KEY) raises the rate limit from
 * ~5-15 calls/min to a stable 30/min — recommended once real
 * traffic shows up, not required to function.
 */
import { fetchWithRetry } from '../lib/fetchWithRetry.js';
import { ASSET_UNIVERSE_CONFIG } from '../lib/assetUniverse.js';

const COINGECKO_URL = 'https://api.coingecko.com/api/v3/coins/markets';

function buildLocalId(coinGeckoId, symbol) {
  // symbol is usually unique and short (e.g. 'btc') — fall back to
  // the full coingecko id if a symbol collision would occur, since
  // ids must stay unique across the whole asset list.
  return symbol.toLowerCase();
}

export const CryptoProvider = {
  name: 'CoinGecko (Live Crypto — top by market cap)',

  /**
   * Returns an array of raw asset records (data.js shape) for the
   * top N coins by market cap, N = ASSET_UNIVERSE_CONFIG.crypto.targetCount.
   * Throws if the request fails after its retry — caller decides fallback.
   */
  async fetchTopByMarketCap() {
    const { targetCount, maxPerPageBeforePaginationNeeded } = ASSET_UNIVERSE_CONFIG.crypto;
    if (targetCount > maxPerPageBeforePaginationNeeded) {
      // Deliberately loud: silently truncating would quietly serve
      // fewer assets than configured, which is worse than an error.
      throw new Error(`crypto.targetCount (${targetCount}) exceeds ${maxPerPageBeforePaginationNeeded} — pagination not implemented yet`);
    }

    const headers = process.env.COINGECKO_API_KEY ? { 'x-cg-demo-api-key': process.env.COINGECKO_API_KEY } : {};
    const url = `${COINGECKO_URL}?vs_currency=usd&order=market_cap_desc&per_page=${targetCount}&page=1&price_change_percentage=24h`;
    const rows = await fetchWithRetry(url, { timeoutMs: 8000, retries: 1, retryDelayMs: 800, headers });

    const seenIds = new Set();
    return rows.map((row) => {
      let localId = buildLocalId(row.id, row.symbol);
      // Guard against a rare symbol collision (two coins sharing a ticker).
      if (seenIds.has(localId)) localId = row.id;
      seenIds.add(localId);

      return {
        id: localId,
        symbol: row.symbol.toUpperCase(),
        name: row.name,
        pair: `${row.symbol.toUpperCase()}/USDT`,
        category: 'crypto',
        icon: row.symbol.charAt(0).toUpperCase(),
        price: row.current_price,
        change24h: row.price_change_percentage_24h ?? 0,
        marketCap: row.market_cap ?? null,
        volume24h: row.total_volume ?? null,
        lastUpdated: row.last_updated || new Date().toISOString(),
        // buyPressure/sellPressure/confidence intentionally omitted —
        // CoinGecko has no such metric; signal-engine.js honestly
        // estimates them from real price action (see Step 5).
      };
    });
  },
};
