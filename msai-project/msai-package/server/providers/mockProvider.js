/**
 * mockProvider.js — MSAI backend
 * ---------------------------------------------------------
 * Imports the exact same data.js / news.js the frontend already
 * ships — not a duplicate copy. This is the fallback source for
 * every category, and the only source for categories that don't
 * have a live provider yet (metals/forex/stocks).
 */
import { MARKET_ASSETS, ECONOMIC_EVENTS } from '../../data.js';
import { getNewsForAsset } from '../../news.js';

export const MockProvider = {
  name: 'Mock Provider (Demo Data)',
  async fetchAssets() {
    return MARKET_ASSETS;
  },
  async fetchCalendar() {
    return ECONOMIC_EVENTS;
  },
  async fetchNews(asset) {
    return getNewsForAsset(asset);
  },
};
