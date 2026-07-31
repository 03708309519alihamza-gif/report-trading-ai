/**
 * server.js — MSAI backend
 * ---------------------------------------------------------
 * Serves the existing frontend as static files AND exposes a small
 * read-only /api layer that hides every external provider call from
 * the browser. Because the frontend is served BY this same server,
 * frontend → /api/* requests are same-origin — no CORS problem.
 *
 * Read-only endpoints only. Nothing here places, executes, or
 * manages a trade — MSAI provides information and signals only.
 */
import 'dotenv/config'; // loads server/.env into process.env — MUST be the first import
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { CompositeProvider } from './lib/compositeProvider.js';
import { NewsProvider } from './providers/newsProvider.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FRONTEND_DIR = path.join(__dirname, '..'); // the existing frontend files, one level up

const app = express();
const PORT = process.env.PORT || 3000;

/**
 * CORS — only needed when the frontend is hosted on a DIFFERENT origin
 * than this backend (e.g. Netlify frontend + Render backend). When both
 * are served together (the default — see express.static below), this
 * is a no-op since same-origin requests don't need CORS headers at all.
 *
 * Set ALLOWED_ORIGIN in server/.env to your exact frontend URL (e.g.
 * https://your-app.netlify.app) when split-deploying. Never left as a
 * wildcard by default — an unset ALLOWED_ORIGIN means CORS headers are
 * simply not sent, which is correct for same-origin deployments and
 * fails safe (blocked, not open) for split ones until configured.
 */
app.use((req, res, next) => {
  if (process.env.ALLOWED_ORIGIN) {
    res.setHeader('Access-Control-Allow-Origin', process.env.ALLOWED_ORIGIN);
    res.setHeader('Access-Control-Allow-Methods', 'GET');
  }
  next();
});

// Simple in-memory short-TTL cache so concurrent users don't each
// trigger a fresh CoinGecko call (rate-limit protection).
const ASSET_CACHE_TTL_MS = 30_000;
let assetCache = { data: null, expiresAt: 0 };

async function getAssets() {
  if (assetCache.data && Date.now() < assetCache.expiresAt) return assetCache.data;
  const assets = await CompositeProvider.fetchAssets();
  assetCache = { data: assets, expiresAt: Date.now() + ASSET_CACHE_TTL_MS };
  return assets;
}

app.get('/api/assets', async (req, res) => {
  try {
    const assets = await getAssets();
    res.json({ assets });
  } catch (err) {
    // Even a total, unexpected backend failure must not crash the
    // frontend — return an explicit error, never a fake success.
    res.status(500).json({ error: 'Failed to load assets', detail: err.message });
  }
});

app.get('/api/calendar', async (req, res) => {
  try {
    const events = await CompositeProvider.fetchCalendar();
    res.json({ events });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load calendar', detail: err.message });
  }
});

app.get('/api/news', async (req, res) => {
  try {
    const { assetId, category, name, symbol } = req.query;
    if (!assetId) return res.status(400).json({ error: 'assetId query param is required' });
    const news = await NewsProvider.fetchNews({ id: assetId, category: category || '', name: name || assetId, symbol: symbol || '' });
    res.json({ news });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load news', detail: err.message });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ providers: CompositeProvider.status(), cacheAgeMs: assetCache.data ? Date.now() - (assetCache.expiresAt - ASSET_CACHE_TTL_MS) : null });
});

// Serve the existing frontend files unchanged.
app.use(express.static(FRONTEND_DIR));

app.listen(PORT, () => {
  console.log(`MSAI backend running at http://localhost:${PORT}`);
});
