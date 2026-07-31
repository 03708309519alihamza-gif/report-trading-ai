/**
 * economicCalendarProvider.js — MSAI backend
 * ---------------------------------------------------------
 * Live economic data via FRED (Federal Reserve Bank of St. Louis) —
 * the official, free source for actual US macroeconomic releases.
 * Requires FRED_API_KEY (free registration, separate from Finnhub —
 * FRED is a distinct government-run service). Falls back to mock
 * calendar data cleanly if not configured or a call fails.
 *
 * IMPORTANT HONEST LIMITATION: FRED publishes ACTUAL released data
 * only — it has no forward-looking "forecast/consensus" figures the
 * way commercial calendars (Trading Economics, ForexFactory) do.
 * Every real event's "forecast" field is therefore 'N/A', never a
 * fabricated number. This also means the real calendar reads more
 * like "most recent releases" than a scheduled future-dated
 * calendar with release times — FRED doesn't expose intraday
 * release times either. Both gaps are surfaced honestly rather
 * than papered over with invented data.
 *
 * Impact levels (1-3) below are OUR OWN editorial classification of
 * how market-moving each series typically is — the same kind of
 * judgment call any financial calendar makes — not data FRED itself
 * scores.
 */
import { fetchWithRetry } from '../lib/fetchWithRetry.js';
import { MockProvider } from './mockProvider.js';

const FRED_URL = 'https://api.stlouisfed.org/fred/series/observations';
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 min — these update at most daily/monthly

const SERIES = [
  { id: 'CPIAUCSL', event: 'CPI (All Items, index)', category: 'CPI', impact: 3, units: 'lin' },
  { id: 'CPILFESL', event: 'Core CPI (Ex Food & Energy, index)', category: 'CPI', impact: 3, units: 'lin' },
  { id: 'FEDFUNDS', event: 'Federal Funds Effective Rate', category: 'FOMC', impact: 3, units: 'lin' },
  { id: 'UNRATE', event: 'Unemployment Rate', category: 'Employment', impact: 3, units: 'lin' },
  { id: 'PAYEMS', event: 'Nonfarm Payrolls (thousands)', category: 'Employment', impact: 3, units: 'chg' },
  { id: 'GDP', event: 'Gross Domestic Product (billions $)', category: 'GDP', impact: 2, units: 'lin' },
  { id: 'PPIACO', event: 'Producer Price Index (All Commodities, index)', category: 'PPI', impact: 2, units: 'lin' },
];

const cache = new Map(); // seriesId -> { data, expiresAt }

function isConfigured() {
  return !!process.env.FRED_API_KEY;
}

async function fetchSeries(series) {
  const cached = cache.get(series.id);
  if (cached && Date.now() < cached.expiresAt) return cached.data;

  const url = `${FRED_URL}?series_id=${series.id}&api_key=${process.env.FRED_API_KEY}&file_type=json&sort_order=desc&limit=2&units=${series.units}`;
  const data = await fetchWithRetry(url, { timeoutMs: 6000, retries: 1, retryDelayMs: 500 });
  const obs = data.observations || [];
  if (obs.length === 0) throw new Error(`No observations returned for ${series.id}`);

  const [latest, previous] = obs; // sort_order=desc -> newest first
  const dateObj = new Date(latest.date + 'T00:00:00Z');
  const formattedDate = dateObj.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' }).toUpperCase();

  const event = {
    date: formattedDate,
    time: '—', // FRED doesn't expose intraday release times
    currency: 'USD',
    flag: '🇺🇸',
    event: series.event,
    category: series.category,
    impact: series.impact,
    actual: latest.value === '.' ? 'N/A' : latest.value,
    forecast: 'N/A', // honest — FRED has no consensus/forecast data
    previous: previous && previous.value !== '.' ? previous.value : 'N/A',
    dataStatus: 'LIVE',
  };

  cache.set(series.id, { data: event, expiresAt: Date.now() + CACHE_TTL_MS });
  return event;
}

export const EconomicCalendarProvider = {
  name: 'FRED (Live Economic Data — actuals only, no forecasts)',
  isConfigured,

  async fetchCalendar() {
    if (!isConfigured()) {
      return (await MockProvider.fetchCalendar()).map((e) => ({ ...e, dataStatus: 'DEMO DATA' }));
    }
    try {
      const results = await Promise.allSettled(SERIES.map(fetchSeries));
      const events = results.filter((r) => r.status === 'fulfilled').map((r) => r.value);
      if (events.length === 0) {
        return (await MockProvider.fetchCalendar()).map((e) => ({ ...e, dataStatus: 'ERROR' }));
      }
      // Most recent first, grouped by date the way the UI's date-divider expects.
      return events.sort((a, b) => (a.date < b.date ? 1 : -1));
    } catch (err) {
      return (await MockProvider.fetchCalendar()).map((e) => ({ ...e, dataStatus: 'ERROR' }));
    }
  },
};
