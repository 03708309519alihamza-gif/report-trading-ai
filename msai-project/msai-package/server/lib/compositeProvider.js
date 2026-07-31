/**
 * compositeProvider.js — MSAI backend
 * ---------------------------------------------------------
 * The one place that decides, per CATEGORY, whether to use live
 * data or fall back to mock — and tags every asset honestly.
 *
 * Model: for each category, try its live provider. If it returns
 * at least one real result, that category's live data becomes the
 * asset list for that category (tagged LIVE), even if it's not a
 * complete set (a partial live batch is still real live data, not
 * fabricated). If the live provider isn't configured (no API key)
 * or returns nothing, fall back to that category's mock data —
 * tagged 'DEMO DATA' if never attempted, 'ERROR' if attempted and
 * failed. This is a category-level swap, not a per-id merge, which
 * keeps the fallback logic simple and each asset's status legible.
 */
import { MockProvider } from '../providers/mockProvider.js';
import { CryptoProvider } from '../providers/cryptoProvider.js';
import { MetalsProvider } from '../providers/metalsProvider.js';
import { ForexProvider } from '../providers/forexProvider.js';
import { StocksProvider } from '../providers/stocksProvider.js';
import { EconomicCalendarProvider } from '../providers/economicCalendarProvider.js';

async function resolveCategory({ category, isConfigured, fetchLive, mockAssets }) {
  if (!isConfigured()) {
    return { assets: mockAssets.map((a) => ({ ...a, dataStatus: 'DEMO DATA' })), status: { status: 'DEMO DATA', note: `${category} provider not configured (no API key set)` } };
  }
  try {
    const live = await fetchLive();
    if (live && live.length > 0) {
      return { assets: live.map((a) => ({ ...a, dataStatus: 'LIVE' })), status: { status: 'LIVE', count: live.length } };
    }
    return { assets: mockAssets.map((a) => ({ ...a, dataStatus: 'ERROR' })), status: { status: 'ERROR', error: `${category} provider returned no usable data` } };
  } catch (err) {
    return { assets: mockAssets.map((a) => ({ ...a, dataStatus: 'ERROR' })), status: { status: 'ERROR', error: err.message } };
  }
}

export const CompositeProvider = {
  name: 'Composite Provider (Live where configured + Demo fallback)',
  lastStatus: {
    crypto: { status: 'NOT_ATTEMPTED_YET' },
    metals: { status: 'NOT_ATTEMPTED_YET' },
    forex: { status: 'NOT_ATTEMPTED_YET' },
    stocks: { status: 'NOT_ATTEMPTED_YET' },
    calendar: { status: 'NOT_ATTEMPTED_YET' },
  },

  async fetchAssets() {
    const allMock = await MockProvider.fetchAssets();
    const byCategory = (cat) => allMock.filter((a) => a.category === cat);

    const [crypto, metals, forex, stocks] = await Promise.all([
      resolveCategory({
        category: 'crypto',
        isConfigured: () => true, // CoinGecko's free tier needs no key to attempt
        fetchLive: () => CryptoProvider.fetchTopByMarketCap(),
        mockAssets: byCategory('crypto'),
      }),
      resolveCategory({
        category: 'metals',
        isConfigured: MetalsProvider.isConfigured,
        fetchLive: () => MetalsProvider.fetchAssets(),
        mockAssets: byCategory('metal'),
      }),
      resolveCategory({
        category: 'forex',
        isConfigured: ForexProvider.isConfigured,
        fetchLive: () => ForexProvider.fetchAssets(),
        mockAssets: byCategory('forex'),
      }),
      resolveCategory({
        category: 'stocks',
        isConfigured: StocksProvider.isConfigured,
        fetchLive: () => StocksProvider.fetchAssets(),
        mockAssets: byCategory('stock'),
      }),
    ]);

    this.lastStatus = { crypto: crypto.status, metals: metals.status, forex: forex.status, stocks: stocks.status };

    return [...crypto.assets, ...metals.assets, ...forex.assets, ...stocks.assets];
  },

  async fetchCalendar() {
    const events = await EconomicCalendarProvider.fetchCalendar();
    const status = events[0]?.dataStatus === 'LIVE'
      ? { status: 'LIVE', count: events.length }
      : events[0]?.dataStatus === 'ERROR'
        ? { status: 'ERROR', error: 'FRED provider returned no usable data' }
        : { status: 'DEMO DATA', note: 'calendar provider not configured (no FRED_API_KEY set)' };
    this.lastStatus = { ...this.lastStatus, calendar: status };
    return events;
  },

  async fetchNews(asset) {
    return MockProvider.fetchNews(asset);
  },

  /** For /api/health — which providers are currently up, honestly. */
  status() {
    return this.lastStatus;
  },
};
