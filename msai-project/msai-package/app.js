/**
 * app.js — Market Signal AI
 * Loads asset/calendar/news data through the active provider
 * (providers.js — currently MockProvider, swappable for a live
 * provider later without changing this file's logic), runs every
 * asset through the signal engine (signal-engine.js) to get its
 * direction/signal/strength/momentum/volatility/sentiment, and
 * renders the market list, AI Signal panel, Market Strength Meter,
 * Market Analysis view, and News & CPI Data view.
 */

import { activeProvider } from './providers.js';
import { process } from './signal-engine.js';

const state = {
  assets: [],       // raw assets from the provider
  filtered: [],      // raw assets after search filter
  events: [],        // economic calendar from the provider
  selectedId: null,
  impactFilter: 'all',
  newsImpactFilter: 'all',
  activeTab: 'signals',
};

const fmtPrice = (n) => {
  if (n >= 1000) return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (n >= 1) return '$' + n.toFixed(2);
  return '$' + n.toFixed(n < 0.001 ? 7 : 4);
};

const fmtChange = (n) => (n >= 0 ? '+' : '') + n.toFixed(2) + '%';

/** Look up a raw asset by id and run it through the signal engine. */
function getProcessedAsset(id) {
  const raw = state.assets.find((x) => x.id === id);
  return raw ? process(raw) : null;
}

/* ---------------- Clock + Data Status badge ---------------- */
function tickClock() {
  const now = new Date();
  document.getElementById('clock').textContent = now.toLocaleTimeString('en-US', { hour12: true });
}
setInterval(tickClock, 1000);

const STATUS_TEXT = {
  LOADING: 'Connecting…',
  LIVE: 'Live Market',
  ERROR: 'Data Error — Demo Values',
  OFFLINE: 'Backend Offline — Local Demo',
  'DEMO DATA': 'Demo Data',
};
const STATUS_DOT_CLASS = {
  LOADING: 'dot-loading',
  LIVE: 'dot-live',
  ERROR: 'dot-error',
  OFFLINE: 'dot-error',
  'DEMO DATA': 'dot-demo',
};

/** Reflects the CURRENTLY SELECTED asset's actual data source — never a
 * single global claim, since crypto may be live while gold/forex/stocks
 * are still on demo data. Never labels fallback/mock data as LIVE. */
function renderDataStatus(status) {
  const dot = document.getElementById('statusDot');
  const label = document.getElementById('statusLabel');
  const retryBtn = document.getElementById('statusRetryBtn');
  label.textContent = STATUS_TEXT[status] || 'Demo Data';
  dot.className = 'dot ' + (STATUS_DOT_CLASS[status] || 'dot-demo');
  retryBtn.style.display = status === 'ERROR' || status === 'OFFLINE' ? 'inline-block' : 'none';
}

/* ---------------- Market list ---------------- */
function renderMarketList() {
  const listEl = document.getElementById('marketList');
  listEl.innerHTML = '';

  state.filtered.forEach((raw) => {
    const a = process(raw);
    const row = document.createElement('div');
    row.className = 'row' + (a.id === state.selectedId ? ' selected' : '');
    row.dataset.id = a.id;

    const signalClass = a.signal === 'BUY' ? 'buy' : a.signal === 'SELL' ? 'sell' : 'neutral';

    row.innerHTML = `
      <div class="coin-cell">
        <div class="coin-icon">${a.icon}</div>
        <div>
          <div class="coin-name">${a.name}</div>
          <div class="coin-pair">${a.pair}</div>
        </div>
      </div>
      <div class="price-cell">
        ${fmtPrice(a.price)}
        <div class="${a.change24h >= 0 ? 'change-up' : 'change-down'}">${fmtChange(a.change24h)}</div>
      </div>
      <div class="signal-badge ${signalClass}">${a.signal}</div>
      <div class="conf-cell">${a.confidence}% <span class="star row-star">☆</span></div>
    `;

    row.addEventListener('click', () => selectAsset(a.id));
    listEl.appendChild(row);
  });

  document.getElementById('assetCount').textContent = `${state.assets.length}+ Assets`;
  document.getElementById('viewAllCount').textContent = state.assets.length;
}

/* ---------------- Search ---------------- */
document.getElementById('searchInput').addEventListener('input', (e) => {
  const q = e.target.value.trim().toLowerCase();
  state.filtered = state.assets.filter(
    (a) => a.name.toLowerCase().includes(q) || a.symbol.toLowerCase().includes(q) || a.pair.toLowerCase().includes(q)
  );
  renderMarketList();
});

/* ---------------- Asset selection -> right panel ---------------- */
function selectAsset(id) {
  state.selectedId = id;
  const a = getProcessedAsset(id);
  if (!a) return;
  const isBuy = a.signal === 'BUY';
  const isSell = a.signal === 'SELL';

  document.getElementById('signalIcon').textContent = a.icon;
  document.getElementById('signalPair').textContent = a.pair.toUpperCase();
  document.getElementById('signalName').textContent = a.name;

  const callEl = document.getElementById('signalCall');
  callEl.textContent = a.signal;
  callEl.className = 'signal-call ' + (isBuy ? 'buy' : isSell ? 'sell' : 'neutral');
  document.getElementById('signalArrow').textContent = isBuy ? '📈' : isSell ? '📉' : '➖';

  const confBox = document.getElementById('confidenceBox');
  confBox.className = 'confidence-box' + (isBuy ? '' : isSell ? ' sell' : ' neutral');
  document.getElementById('confidenceValue').textContent = `${a.confidence}% ${isBuy ? 'UP' : isSell ? 'DOWN' : 'FLAT'}`;
  document.getElementById('confidenceLabel').textContent = a.estimatedFromPriceOnly ? 'Confidence (model-derived estimate)' : 'AI Confidence';
  document.getElementById('signalEstimateNote').style.display = a.estimatedFromPriceOnly ? 'block' : 'none';

  document.getElementById('statPrice').textContent = fmtPrice(a.price);
  const changeEl = document.getElementById('statChange');
  changeEl.textContent = fmtChange(a.change24h);
  changeEl.style.color = a.change24h >= 0 ? 'var(--green)' : 'var(--red)';
  document.getElementById('statTrend').textContent = a.momentum;

  document.getElementById('buyPct').textContent = `${a.buyPressure}%`;
  document.getElementById('sellPct').textContent = `${a.sellPressure}%`;
  document.getElementById('buyFill').style.width = `${a.buyPressure}%`;
  document.getElementById('sellFill').style.width = `${a.sellPressure}%`;
  document.getElementById('buyPressureLabel').textContent = a.estimatedFromPriceOnly ? 'Buy Pressure (est.)' : 'Buy Pressure';
  document.getElementById('sellPressureLabel').textContent = a.estimatedFromPriceOnly ? 'Sell Pressure (est.)' : 'Sell Pressure';

  document.getElementById('buyersStrength').textContent = `${a.buyPressure}%`;
  document.getElementById('sellersStrength').textContent = `${a.sellPressure}%`;
  document.getElementById('buyersTag').textContent = a.buyPressure >= 60 ? 'Strong' : a.buyPressure >= 40 ? 'Moderate' : 'Weak';
  document.getElementById('sellersTag').textContent = a.sellPressure >= 60 ? 'Strong' : a.sellPressure >= 40 ? 'Moderate' : 'Weak';
  document.getElementById('momentumValue').textContent = a.momentum;

  const sentimentEl = document.getElementById('sentimentValue');
  sentimentEl.textContent = a.sentiment;
  sentimentEl.style.color = a.sentiment === 'POSITIVE' ? 'var(--green)' : a.sentiment === 'NEGATIVE' ? 'var(--red)' : 'var(--gold)';

  document.getElementById('updatedTime').textContent = new Date(a.lastUpdated).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  renderDataStatus(a.dataStatus);
  renderAnalysisView(id);
  renderNewsView(id);
  renderMarketList(); // refresh selected highlight
}

/* ---------------- Market Analysis view ---------------- */
function renderAnalysisView(id) {
  const a = getProcessedAsset(id);
  if (!a) return;

  document.getElementById('anIcon').textContent = a.icon;
  document.getElementById('anPair').textContent = a.pair.toUpperCase();
  document.getElementById('anName').textContent = a.name;
  document.getElementById('anPrice').textContent = fmtPrice(a.price);
  const anChangeEl = document.getElementById('anChange');
  anChangeEl.textContent = fmtChange(a.change24h);
  anChangeEl.className = 'an-change ' + (a.change24h >= 0 ? 'up' : 'down');

  const banner = document.getElementById('directionBanner');
  const dirLabel = document.getElementById('directionLabel');
  const dirSub = document.getElementById('directionSub');
  banner.className = 'direction-banner ' + a.direction.toLowerCase();
  dirLabel.textContent = a.direction;
  dirSub.textContent = a.direction === 'BULLISH'
    ? `Buyers are in control, ${fmtChange(a.change24h)} over 24h.`
    : a.direction === 'BEARISH'
      ? `Sellers are in control, ${fmtChange(a.change24h)} over 24h.`
      : `Buy and sell pressure are closely matched — no clear edge yet.`;

  document.getElementById('mBuyStrength').textContent = `${a.buyPressure}%`;
  document.getElementById('mSellStrength').textContent = `${a.sellPressure}%`;
  document.getElementById('mBuyStrengthLabel').textContent = a.estimatedFromPriceOnly ? 'Buy Signal Strength (est.)' : 'Buy Signal Strength';
  document.getElementById('mSellStrengthLabel').textContent = a.estimatedFromPriceOnly ? 'Sell Signal Strength (est.)' : 'Sell Signal Strength';
  document.getElementById('mOverall').textContent = `${a.marketStrengthPct}% ${a.marketStrengthLabel}`;
  document.getElementById('mMomentum').textContent = a.momentum;
  document.getElementById('mVolatility').textContent = a.volatility;
  document.getElementById('mSentiment').textContent = a.sentiment;
  document.getElementById('mConfidence').textContent = `${a.confidence}%`;
  document.getElementById('mConfidenceLabel').textContent = a.estimatedFromPriceOnly ? 'Confidence (model-derived estimate)' : 'AI Confidence Score';
  const mMovement = document.getElementById('mMovement');
  mMovement.textContent = fmtChange(a.change24h);
  mMovement.style.color = a.change24h >= 0 ? 'var(--green)' : 'var(--red)';

  const mDataSource = document.getElementById('mDataSource');
  mDataSource.textContent = STATUS_TEXT[a.dataStatus] || 'Demo Data';
  mDataSource.className = 'metric-value data-source ' + (STATUS_DOT_CLASS[a.dataStatus] || 'dot-demo');

  const list = document.getElementById('reasoningList');
  list.innerHTML = a.reasoning.map((r) => `<li>${r}</li>`).join('');
}

/* ---------------- Star / watchlist toggle ---------------- */
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('star')) {
    e.stopPropagation();
    e.target.classList.toggle('filled');
    e.target.textContent = e.target.classList.contains('filled') ? '★' : '☆';
  }
});

/* ---------------- Economic calendar (reusable: Signals tab + News tab) ---------------- */
function renderCalendarInto(listEl, impactFilter) {
  listEl.innerHTML = '';

  const events = impactFilter === 'all'
    ? state.events
    : state.events.filter((ev) => String(ev.impact) === impactFilter);

  let lastDate = null;
  events.forEach((ev) => {
    if (ev.date !== lastDate) {
      const divider = document.createElement('div');
      divider.className = 'date-divider';
      divider.textContent = ev.date;
      listEl.appendChild(divider);
      lastDate = ev.date;
    }

    const row = document.createElement('div');
    row.className = 'event-row clickable';
    const actualClass = ev.actual !== '-' && ev.forecast !== '-' && !isNaN(parseFloat(ev.actual)) && !isNaN(parseFloat(ev.forecast)) && parseFloat(ev.actual) > parseFloat(ev.forecast) ? 'actual-up' : '';
    row.innerHTML = `
      <span>${ev.time}</span>
      <span>${ev.flag} ${ev.currency}</span>
      <span>${ev.event}</span>
      <span class="impact-tag i${ev.impact}">${ev.impact}</span>
      <span class="${actualClass}">${ev.actual}</span>
      <span>${ev.forecast}</span>
      <span>${ev.previous}</span>
    `;
    row.addEventListener('click', () => openEventModal(ev));
    listEl.appendChild(row);
  });

  const calStatus = events[0]?.dataStatus;
  const calStatusWord = calStatus === 'LIVE' ? 'Live (FRED)' : calStatus === 'ERROR' ? 'Fallback (Error)' : 'Demo Data';
  ['calendarStatus1', 'calendarStatus2'].forEach((elId) => {
    const el = document.getElementById(elId);
    if (el) el.textContent = calStatusWord;
  });
}

function renderCalendar() {
  renderCalendarInto(document.getElementById('calendarList'), state.impactFilter);
}

document.querySelectorAll('[data-impact]').forEach((chip) => {
  chip.addEventListener('click', () => {
    chip.parentElement.querySelectorAll('.filter-chip').forEach((c) => c.classList.remove('active'));
    chip.classList.add('active');
    state.impactFilter = chip.dataset.impact;
    renderCalendar();
  });
});

document.querySelectorAll('[data-news-impact]').forEach((chip) => {
  chip.addEventListener('click', () => {
    chip.parentElement.querySelectorAll('.filter-chip').forEach((c) => c.classList.remove('active'));
    chip.classList.add('active');
    state.newsImpactFilter = chip.dataset.newsImpact;
    renderCalendarInto(document.getElementById('newsCalendarList'), state.newsImpactFilter);
  });
});

/* ---------------- News & CPI Data view ---------------- */
const IMPACT_LABEL_MAP = { 3: 'HIGH', 2: 'MEDIUM', 1: 'LOW' };
let newsRequestToken = 0; // guards against an older, slower request overwriting a newer one

async function renderNewsView(id) {
  const a = state.assets.find((x) => x.id === id);
  if (!a) return;
  document.getElementById('newsContextAsset').textContent = a.name;

  renderCalendarInto(document.getElementById('newsCalendarList'), state.newsImpactFilter);

  const thisRequest = ++newsRequestToken;
  const items = await activeProvider.fetchNews(a);
  if (thisRequest !== newsRequestToken) return; // a newer asset was selected before this resolved — discard

  const listEl = document.getElementById('newsList');
  listEl.innerHTML = '';
  const newsStatus = items[0]?.dataStatus || 'DEMO DATA';
  const statusWord = newsStatus === 'LIVE' ? 'Live News' : newsStatus === 'ERROR' ? 'Fallback (Error)' : newsStatus === 'OFFLINE' ? 'Offline (Local Demo)' : 'Demo News';
  document.getElementById('newsCount').textContent = `${items.length} item${items.length === 1 ? '' : 's'} · ${statusWord}`;

  items.forEach((n) => {
    const card = document.createElement('div');
    card.className = 'news-card';
    card.innerHTML = `
      <div class="news-card-top">
        <span class="news-source">${n.source}</span>
        <span class="news-time">${n.time}</span>
      </div>
      <div class="news-headline">${n.headline}</div>
      <span class="impact-badge ${n.impact.toLowerCase()}">${n.impact}</span>
    `;
    card.addEventListener('click', () => openNewsModal(n, a));
    listEl.appendChild(card);
  });
}

/* ---------------- Detail modal ---------------- */
function openModal(html) {
  document.getElementById('modalBody').innerHTML = html;
  document.getElementById('modalOverlay').style.display = 'flex';
}
function closeModal() {
  document.getElementById('modalOverlay').style.display = 'none';
}
document.getElementById('modalClose').addEventListener('click', closeModal);
document.getElementById('modalOverlay').addEventListener('click', (e) => {
  if (e.target.id === 'modalOverlay') closeModal();
});

function openNewsModal(n, asset) {
  openModal(`
    <div class="modal-title">${n.headline}</div>
    <div class="modal-meta">
      <span>${n.source}</span>
      <span>${n.time}</span>
      <span>Context: ${asset.name}</span>
      ${n.currency ? `<span>${n.currency}</span>` : ''}
    </div>
    <span class="impact-badge ${n.impact.toLowerCase()}">${n.impact}</span>
    <p class="modal-body-text" style="margin-top:14px;">${n.body}</p>
    ${n.url ? `<a href="${n.url}" target="_blank" rel="noopener noreferrer" class="modal-article-link">Read full article →</a>` : ''}
  `);
}

function openEventModal(ev) {
  const impactWord = IMPACT_LABEL_MAP[ev.impact] || 'UNKNOWN';
  openModal(`
    <div class="modal-title">${ev.event}</div>
    <div class="modal-meta">
      <span>${ev.date}</span>
      <span>${ev.time}</span>
      <span>${ev.flag} ${ev.currency}</span>
      <span>${ev.category || 'Economic Data'}</span>
    </div>
    <span class="impact-badge ${impactWord === 'HIGH' ? 'negative' : impactWord === 'MEDIUM' ? 'neutral' : 'unknown'}">${impactWord} IMPACT</span>
    <div class="modal-data-grid">
      <div class="modal-data-cell"><div class="stat-label">Actual</div><div class="stat-value">${ev.actual}</div></div>
      <div class="modal-data-cell"><div class="stat-label">Forecast</div><div class="stat-value">${ev.forecast}</div></div>
      <div class="modal-data-cell"><div class="stat-label">Previous</div><div class="stat-value">${ev.previous}</div></div>
    </div>
  `);
}

/* ---------------- Tabs ---------------- */
document.querySelectorAll('.tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');
    state.activeTab = tab.dataset.tab;

    const calendarPanel = document.getElementById('calendarPanel');
    const rightCol = document.getElementById('rightCol');
    const analysisView = document.getElementById('analysisView');
    const newsView = document.getElementById('newsView');

    // Hide every alternate view first, then show the active one.
    calendarPanel.style.display = 'none';
    rightCol.style.display = 'none';
    analysisView.style.display = 'none';
    newsView.style.display = 'none';

    if (state.activeTab === 'analysis') {
      analysisView.style.display = 'block';
      renderAnalysisView(state.selectedId);
    } else if (state.activeTab === 'news') {
      newsView.style.display = 'flex';
      renderNewsView(state.selectedId);
    } else {
      calendarPanel.style.display = '';
      rightCol.style.display = '';
    }
    // Alerts, Settings tabs are built in a later pass.
  });
});

/* ---------------- Retry (crypto live fetch) ---------------- */
async function reloadAssets() {
  const retryBtn = document.getElementById('statusRetryBtn');
  retryBtn.disabled = true;
  retryBtn.textContent = 'Retrying…';

  const q = document.getElementById('searchInput').value.trim().toLowerCase();
  state.assets = await activeProvider.fetchAssets();
  state.filtered = q
    ? state.assets.filter((a) => a.name.toLowerCase().includes(q) || a.symbol.toLowerCase().includes(q) || a.pair.toLowerCase().includes(q))
    : state.assets;

  retryBtn.disabled = false;
  retryBtn.textContent = '⟳ Retry';
  renderMarketList();
  if (state.selectedId) selectAsset(state.selectedId);
}
document.getElementById('statusRetryBtn').addEventListener('click', reloadAssets);

/* ---------------- Init ---------------- */
async function init() {
  renderDataStatus('LOADING');
  tickClock();

  // Data flows through activeProvider so a live provider can be
  // swapped in later without touching any rendering code above.
  // fetchAssets() itself handles the live-vs-fallback decision per
  // asset (see providers.js) — init() just renders whatever comes back.
  state.assets = await activeProvider.fetchAssets();
  state.filtered = state.assets;
  state.events = await activeProvider.fetchEconomicCalendar();
  state.selectedId = state.assets[0].id;

  renderCalendar();
  selectAsset(state.selectedId);
}

init();
