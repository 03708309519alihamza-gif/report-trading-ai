/**
 * newsProvider.js — MSAI backend
 * ---------------------------------------------------------
 * Live news via Finnhub's /news (general/forex/crypto categories)
 * and /company-news (per-stock) endpoints — the SAME Finnhub key
 * already configured for forex/metals/stocks in Phase 2, so no new
 * provider account is needed. Requires FINNHUB_API_KEY; falls back
 * to mock news cleanly if it's not set or a call fails.
 *
 * IMPORTANT HONESTY NOTE: Finnhub's free /news endpoint does not
 * include a sentiment field. Every real news item is therefore
 * tagged impact: 'UNKNOWN' — never a fabricated POSITIVE/NEGATIVE.
 * Also: Finnhub has no dedicated "metals" news category, so gold/
 * silver fall back to the 'general' (macro) category, which in
 * practice often covers USD/Fed/inflation themes relevant to
 * metals anyway — documented here rather than silently pretended
 * to be a dedicated metals feed.
 *
 * Caching: each category (general/forex/crypto) and each stock
 * symbol's company-news is cached with its own TTL, so selecting
 * the same asset repeatedly — or several assets in the same
 * category — doesn't re-hit Finnhub every time.
 */
import { fetchWithRetry } from '../lib/fetchWithRetry.js';
import { MockProvider } from './mockProvider.js';

const FINNHUB_NEWS_URL = 'https://finnhub.io/api/v1/news';
const FINNHUB_COMPANY_NEWS_URL = 'https://finnhub.io/api/v1/company-news';

const CATEGORY_CACHE_TTL_MS = 10 * 60 * 1000;   // general/forex/crypto: 10 min
const COMPANY_NEWS_CACHE_TTL_MS = 15 * 60 * 1000; // per-stock: 15 min

const categoryCache = new Map(); // finnhubCategory -> { data, expiresAt }
const companyCache = new Map();  // symbol -> { data, expiresAt }

function isConfigured() {
  return !!process.env.FINNHUB_API_KEY;
}

function relativeTime(unixSeconds) {
  const diffMs = Date.now() - unixSeconds * 1000;
  const mins = Math.round(diffMs / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.round(hrs / 24)}d ago`;
}

function mapFinnhubItem(item, category, relatedAssets = []) {
  return {
    id: `fh-${item.id}`,
    headline: item.headline,
    source: item.source,
    time: relativeTime(item.datetime),
    publishedAt: new Date(item.datetime * 1000).toISOString(),
    category,
    relatedAssets,
    currency: null,
    impact: 'UNKNOWN', // honest — Finnhub's free news endpoint has no sentiment field
    body: item.summary || item.headline,
    url: item.url || null,
    dataStatus: 'LIVE',
  };
}

async function fetchCategory(finnhubCategory) {
  const cached = categoryCache.get(finnhubCategory);
  if (cached && Date.now() < cached.expiresAt) return cached.data;

  const url = `${FINNHUB_NEWS_URL}?category=${finnhubCategory}&token=${process.env.FINNHUB_API_KEY}`;
  const rows = await fetchWithRetry(url, { timeoutMs: 6000, retries: 1, retryDelayMs: 500 });
  const mappedCategory = finnhubCategory === 'general' ? 'macro' : finnhubCategory;
  const items = (Array.isArray(rows) ? rows : []).slice(0, 12).map((r) => mapFinnhubItem(r, mappedCategory));

  categoryCache.set(finnhubCategory, { data: items, expiresAt: Date.now() + CATEGORY_CACHE_TTL_MS });
  return items;
}

async function fetchCompanyNews(symbol) {
  const cached = companyCache.get(symbol);
  if (cached && Date.now() < cached.expiresAt) return cached.data;

  const to = new Date();
  const from = new Date(to.getTime() - 5 * 24 * 60 * 60 * 1000); // last 5 days
  const fmt = (d) => d.toISOString().slice(0, 10);
  const url = `${FINNHUB_COMPANY_NEWS_URL}?symbol=${encodeURIComponent(symbol)}&from=${fmt(from)}&to=${fmt(to)}&token=${process.env.FINNHUB_API_KEY}`;
  const rows = await fetchWithRetry(url, { timeoutMs: 6000, retries: 1, retryDelayMs: 500 });
  const items = (Array.isArray(rows) ? rows : []).slice(0, 8).map((r) => mapFinnhubItem(r, 'stock', [symbol.toLowerCase()]));

  companyCache.set(symbol, { data: items, expiresAt: Date.now() + COMPANY_NEWS_CACHE_TTL_MS });
  return items;
}

export const NewsProvider = {
  name: 'Finnhub (Live News)',
  isConfigured,

  /**
   * asset: { id, category, symbol?, name }
   * Returns news relevant to the asset: category-specific + macro,
   * same relevance model as the mock provider (see news.js).
   */
  async fetchNews(asset) {
    if (!isConfigured()) {
      return (await MockProvider.fetchNews(asset)).map((n) => ({ ...n, dataStatus: 'DEMO DATA' }));
    }

    try {
      const macro = await fetchCategory('general');
      let categoryNews = [];

      if (asset.category === 'crypto') {
        categoryNews = await fetchCategory('crypto');
      } else if (asset.category === 'forex') {
        categoryNews = await fetchCategory('forex');
      } else if (asset.category === 'metal') {
        // No dedicated metals category on Finnhub's free tier — macro
        // already covers this asset, so no separate category call.
        categoryNews = [];
      } else if (asset.category === 'stock' && asset.symbol) {
        categoryNews = await fetchCompanyNews(asset.symbol);
      }

      const combined = [...categoryNews, ...macro]
        .filter((n, i, arr) => arr.findIndex((x) => x.id === n.id) === i) // de-dupe
        .slice(0, 12);

      if (combined.length === 0) {
        // Live call(s) succeeded but returned nothing usable — fall back rather than show an empty panel.
        return (await MockProvider.fetchNews(asset)).map((n) => ({ ...n, dataStatus: 'ERROR' }));
      }
      return combined;
    } catch (err) {
      return (await MockProvider.fetchNews(asset)).map((n) => ({ ...n, dataStatus: 'ERROR' }));
    }
  },
};
