/**
 * providers.js — Market Signal AI (frontend)
 * ---------------------------------------------------------
 * The frontend NEVER calls CoinGecko or any external provider
 * directly anymore — that's what caused the CORS failure in real-
 * browser testing. Instead it talks only to the MSAI backend
 * (server/server.js), which is same-origin (served by that same
 * backend), so there is no CORS exposure at all.
 *
 * Two fallback layers, each honestly labeled:
 *   'LIVE'      — backend successfully received & validated live data
 *   'ERROR'     — backend reached the provider and it failed; backend's
 *                 own fallback values are shown
 *   'DEMO DATA' — this asset isn't wired to a live provider at all yet
 *   'OFFLINE'   — the MSAI backend itself couldn't be reached from the
 *                 browser (e.g. server isn't running) — a DIFFERENT
 *                 failure than 'ERROR', and the frontend falls back to
 *                 its own bundled data.js/news.js so the UI never breaks
 */
import { MARKET_ASSETS, ECONOMIC_EVENTS } from './data.js';
import { getNewsForAsset } from './news.js';

const API_BASE = (typeof window !== 'undefined' && window.MSAI_CONFIG && window.MSAI_CONFIG.apiBase) || ''; // '' = same-origin (default); set via config.js for split deployment

async function apiGet(path) {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) throw new Error(`Backend responded with HTTP ${res.status}`);
  return res.json();
}

/** Local, in-browser fallback used ONLY if the MSAI backend itself is unreachable. */
const LocalFallbackProvider = {
  name: 'Local Fallback (backend offline)',
  async fetchAssets() {
    return MARKET_ASSETS.map((a) => ({ ...a, dataStatus: 'OFFLINE' }));
  },
  async fetchEconomicCalendar() {
    return ECONOMIC_EVENTS.map((e) => ({ ...e, dataStatus: 'OFFLINE' }));
  },
  async fetchNews(asset) {
    return getNewsForAsset(asset).map((n) => ({ ...n, dataStatus: 'OFFLINE' }));
  },
};

export const BackendProvider = {
  name: 'MSAI Backend API',
  async fetchAssets() {
    const { assets } = await apiGet('/api/assets');
    return assets;
  },
  async fetchEconomicCalendar() {
    const { events } = await apiGet('/api/calendar');
    return events;
  },
  async fetchNews(asset) {
    const params = new URLSearchParams({ assetId: asset.id, category: asset.category, name: asset.name, symbol: asset.symbol || '' });
    const { news } = await apiGet(`/api/news?${params}`);
    return news;
  },
};

/**
 * activeProvider — what app.js actually calls. Tries the backend
 * first; only if the backend itself can't be reached does it fall
 * back to local bundled data, clearly tagged 'OFFLINE' so the UI
 * never silently pretends that's live.
 */
export const activeProvider = {
  name: 'MSAI Provider (backend-first, local fallback)',
  async fetchAssets() {
    try {
      return await BackendProvider.fetchAssets();
    } catch (err) {
      console.warn('MSAI backend unreachable, using local fallback data:', err.message);
      return LocalFallbackProvider.fetchAssets();
    }
  },
  async fetchEconomicCalendar() {
    try {
      return await BackendProvider.fetchEconomicCalendar();
    } catch (err) {
      return LocalFallbackProvider.fetchEconomicCalendar();
    }
  },
  async fetchNews(asset) {
    try {
      return await BackendProvider.fetchNews(asset);
    } catch (err) {
      return LocalFallbackProvider.fetchNews(asset);
    }
  },
};
