/**
 * finnhubProvider.js — MSAI backend
 * ---------------------------------------------------------
 * Shared client for Finnhub's /quote endpoint, used by forex,
 * metals, and stocks providers (same auth, same response shape,
 * one integration instead of three). Finnhub's free tier requires
 * a free API key (unlike CoinGecko's anonymous tier) — sign up at
 * finnhub.io, then set FINNHUB_API_KEY as a server environment
 * variable. NEVER put this key in frontend code.
 *
 * Free tier: 60 calls/minute, ~15-20 min delayed data (not true
 * real-time) — that delay must be reflected honestly in the UI,
 * not presented as instantaneous.
 *
 * If no key is configured, fetchQuote() throws immediately (no
 * network call attempted) so callers fall back to mock data
 * cleanly — this is intentional, not an error state to fix silently.
 */
import { fetchWithRetry } from '../lib/fetchWithRetry.js';

const FINNHUB_URL = 'https://finnhub.io/api/v1/quote';

export function isFinnhubConfigured() {
  return !!process.env.FINNHUB_API_KEY;
}

/**
 * Fetches one quote. Response shape (Finnhub docs):
 *   c = current price, d = change, dp = percent change,
 *   h = day high, l = day low, o = open, pc = previous close, t = unix timestamp
 */
export async function fetchFinnhubQuote(finnhubSymbol) {
  if (!isFinnhubConfigured()) {
    throw new Error('FINNHUB_API_KEY not set — Finnhub-backed providers are not configured yet');
  }
  const url = `${FINNHUB_URL}?symbol=${encodeURIComponent(finnhubSymbol)}&token=${process.env.FINNHUB_API_KEY}`;
  const data = await fetchWithRetry(url, { timeoutMs: 6000, retries: 1, retryDelayMs: 500 });
  if (data.c === undefined || data.c === 0) {
    // Finnhub returns all-zero fields for an invalid/unsupported symbol
    // rather than an HTTP error — treat that as a failure, not a real quote.
    throw new Error(`No usable quote data for symbol ${finnhubSymbol}`);
  }
  return {
    price: data.c,
    change24h: data.dp ?? 0,
    high: data.h ?? null,
    low: data.l ?? null,
    previousClose: data.pc ?? null,
    lastUpdated: data.t ? new Date(data.t * 1000).toISOString() : new Date().toISOString(),
  };
}
