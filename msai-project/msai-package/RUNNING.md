# Running MSAI locally

## Quick start

```bash
cd server
npm install
cp .env.example .env    # then edit .env and paste your real keys in
npm start
```

Open **http://localhost:3000**. Don't open `index.html` directly — it needs
the backend running, and ES modules don't load over `file://` anyway.

## Getting your API keys (all free)

MSAI works with zero keys — everything just shows "Demo Data" instead of
"Live". Add keys one at a time; each unlocks more of the app:

### 1. Finnhub — unlocks Forex, Metals, Stocks, and their News
1. Go to **https://finnhub.io/register**
2. Sign up (free), confirm your email
3. Your API key is shown on your dashboard immediately after login
4. Paste it into `server/.env` as `FINNHUB_API_KEY=your_key_here`

Free tier: 60 calls/minute, data is delayed ~15-20 minutes (not
real-time) — MSAI's caching keeps you well under that limit.

### 2. FRED — unlocks the Economic Calendar
1. Go to **https://fred.stlouisfed.org/docs/api/api_key.html**
2. Create a free account, request an API key (usually instant)
3. Paste it into `server/.env` as `FRED_API_KEY=your_key_here`

Free, official Federal Reserve data. Two honest limitations either way:
no forecast/consensus figures (shows "N/A"), and no intraday release
times (shows "—") — see `server/providers/economicCalendarProvider.js`
for details.

### 3. CoinGecko — optional, crypto already works without it
Crypto works out of the box with no key (CoinGecko's anonymous tier).
Adding a free Demo key just raises the rate limit from ~5-15 calls/min
to a stable 30/min:
1. Go to **https://www.coingecko.com/en/api/pricing** → "Demo" plan
2. Sign up, get your key from the dashboard
3. Paste it into `server/.env` as `COINGECKO_API_KEY=your_key_here`

## After adding keys

Restart the server (`Ctrl+C`, then `npm start` again) — `.env` is only
read at startup. Then check **http://localhost:3000/api/health** to see
exactly which providers are LIVE vs DEMO DATA vs ERROR.

## What "ERROR" vs "DEMO DATA" means if you see it

- **DEMO DATA** = that provider's key isn't set — expected until you add it
- **ERROR** = the key IS set, but the live call itself failed (bad key,
  network issue, rate limit) — check `/api/health` for the exact error
  message from that provider, and the server's console log

Either way, the app keeps working off mock data — it never crashes and
never falsely claims "Live" when it isn't.

## Security note

`server/.env` is in `.gitignore` — never commit it. `.env.example` (safe,
no real values) is what's tracked instead. Keys are read server-side only
(`process.env.X`) and are never sent to the browser.

## Deploying publicly

### Option A: Same-origin, single host (simpler, recommended)
Needs real Node hosting (Render, Railway, Fly.io, a VPS) rather than
static-only hosting — the backend serves the frontend too, one process,
one URL, zero CORS configuration needed. Set your 3 API key env vars
in your host's dashboard instead of a local `.env` file.

### Option B: Split — frontend on Netlify, backend on Render/Railway
Only do this if you specifically want the frontend on Netlify. It needs
two extra steps beyond Option A, both already wired up in the code:

1. **Deploy the backend first** (`render.yaml` included): set
   `FINNHUB_API_KEY`, `FRED_API_KEY`, `COINGECKO_API_KEY` as usual,
   PLUS `ALLOWED_ORIGIN` = your Netlify URL once you know it (e.g.
   `https://your-app.netlify.app`).
2. **Deploy the frontend to Netlify** (`netlify.toml` included — no
   build step needed). Before deploying, edit `config.js` and set
   `apiBase` to your Render backend's exact URL (e.g.
   `https://msai-backend.onrender.com`).

Both sides must point at each other correctly or the browser will
block requests with a CORS error — the exact failure mode Step 6
fixed for the same-origin setup. If you see CORS errors after a split
deploy, double check `ALLOWED_ORIGIN` (backend) and `apiBase`
(frontend, in `config.js`) match your actual deployed URLs exactly,
including `https://` and no trailing slash.
