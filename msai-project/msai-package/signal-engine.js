/**
 * signal-engine.js — Market Signal AI
 * ---------------------------------------------------------
 * The single source of truth for turning a RAW asset record
 * (data.js) into everything the UI displays about that asset's
 * market condition. Nothing here is authored per-asset — every
 * value is derived from buyPressure / sellPressure / change24h /
 * confidence, so the engine works unchanged for the 31 assets in
 * the app today and for the ~190+ it's meant to grow to. Adding an
 * asset means adding one row to data.js — this file never changes.
 *
 * Swapping mock data for a live feed later only changes what feeds
 * IN to process() (real buyPressure/sellPressure/price data instead
 * of the mock values) — the derivation logic stays identical.
 */

const DIRECTION_THRESHOLD = 15; // pressure-delta points needed to call a clear direction

export function deriveDirection(buyPressure, sellPressure) {
  const delta = buyPressure - sellPressure;
  if (delta >= DIRECTION_THRESHOLD) return 'BULLISH';
  if (delta <= -DIRECTION_THRESHOLD) return 'BEARISH';
  return 'MIXED';
}

export function deriveSignal(direction) {
  if (direction === 'BULLISH') return 'BUY';
  if (direction === 'BEARISH') return 'SELL';
  return 'NEUTRAL';
}

export function deriveSentiment(direction) {
  if (direction === 'BULLISH') return 'POSITIVE';
  if (direction === 'BEARISH') return 'NEGATIVE';
  return 'NEUTRAL';
}

/**
 * Momentum reuses direction as its label. Kept as a separate function
 * (rather than aliasing directly) so a future version can compute a
 * genuinely different, smoothed momentum from historical price data
 * without touching every call site.
 */
export function deriveMomentum(direction) {
  return direction === 'MIXED' ? 'NEUTRAL' : direction;
}

/**
 * Volatility is a heuristic based on the 24h % move — there's no
 * historical price series in mock data yet. Label as "(est.)" in the
 * UI and replace with real historical volatility once a live price-
 * history endpoint is connected.
 */
export function deriveVolatility(change24h) {
  const abs = Math.abs(change24h);
  if (abs < 1) return 'LOW';
  if (abs < 2.5) return 'MEDIUM';
  return 'HIGH';
}

export function strengthLabel(pct) {
  if (pct >= 70) return 'STRONG';
  if (pct >= 40) return 'MODERATE';
  return 'WEAK';
}

/**
 * Fallback used ONLY when a provider doesn't supply real buyPressure/
 * sellPressure (e.g. a live price-only feed like CoinGecko's public
 * markets endpoint, which has no order-flow or sentiment metric).
 *
 * This is a transparent, documented function of the REAL 24h price
 * move — not a fabricated number. It is intentionally capped well
 * short of 0/100 so a single day's move can never look absolute, and
 * it is clearly weaker signal than genuine order-flow data would be.
 * Mock assets that already carry authored buyPressure/sellPressure
 * never touch this path — see process() below.
 */
export function deriveImpliedPressure(change24h) {
  const clamped = Math.max(-6, Math.min(6, change24h)); // cap influence of extreme single-day moves
  const buy = Math.round(50 + clamped * 6.5); // ±6% move -> roughly ±39 points around 50
  const buyPressure = Math.max(8, Math.min(92, buy));
  return { buyPressure, sellPressure: 100 - buyPressure };
}

/**
 * Confidence fallback for price-only feeds. Never claims certainty —
 * hard-capped below 100 — and reduced further when there's no volume
 * data to corroborate the move, since a price move without volume
 * context is a weaker basis for a signal.
 */
export function deriveImpliedConfidence(change24h, hasVolumeData) {
  const magnitude = Math.min(Math.abs(change24h), 8);
  let confidence = Math.round(50 + magnitude * 4.5); // up to ~86 at an 8%+ move
  if (!hasVolumeData) confidence -= 8;
  return Math.max(35, Math.min(90, confidence));
}

export function buildReasoning(asset, direction, estimatedFromPriceOnly) {
  const diff = Math.abs(asset.buyPressure - asset.sellPressure);
  const reasons = [];

  if (direction === 'BULLISH') {
    reasons.push(`Buy pressure (${asset.buyPressure}%) outweighs sell pressure (${asset.sellPressure}%) by ${diff} points.`);
  } else if (direction === 'BEARISH') {
    reasons.push(`Sell pressure (${asset.sellPressure}%) outweighs buy pressure (${asset.buyPressure}%) by ${diff} points.`);
  } else {
    reasons.push(`Buy (${asset.buyPressure}%) and sell (${asset.sellPressure}%) pressure are close, only ${diff} points apart.`);
  }

  reasons.push(`${asset.name} moved ${asset.change24h >= 0 ? 'up' : 'down'} ${Math.abs(asset.change24h).toFixed(2)}% in the last 24 hours.`);
  reasons.push(`Market momentum is currently reading ${deriveMomentum(direction)}.`);

  if (estimatedFromPriceOnly) {
    reasons.push(`Buy/sell pressure and confidence (${asset.confidence}%) are estimated from 24h price action only — live order-flow data isn't available for this asset yet.`);
  } else {
    reasons.push(`AI confidence for this signal is ${asset.confidence}%, based on the current price action and pressure balance.`);
  }

  return reasons;
}

/**
 * process(asset) — the main entry point. Takes one raw asset record
 * and returns every derived field the UI needs, plus the original
 * raw fields passed through for convenience.
 *
 * If the asset already carries authored/real buyPressure & sellPressure
 * (mock data, or a future live provider with real order-flow data),
 * those are used as-is. If not (e.g. a live price-only feed), they're
 * honestly estimated from the real price move via deriveImpliedPressure
 * — never fabricated as an arbitrary number.
 */
export function process(asset) {
  const estimatedFromPriceOnly = asset.buyPressure === undefined || asset.sellPressure === undefined;
  const pressure = estimatedFromPriceOnly
    ? deriveImpliedPressure(asset.change24h)
    : { buyPressure: asset.buyPressure, sellPressure: asset.sellPressure };
  const confidence = asset.confidence !== undefined
    ? asset.confidence
    : deriveImpliedConfidence(asset.change24h, asset.volume24h != null);

  const direction = deriveDirection(pressure.buyPressure, pressure.sellPressure);
  const signal = deriveSignal(direction);
  const overallStrengthPct = Math.max(pressure.buyPressure, pressure.sellPressure);
  const merged = { ...asset, buyPressure: pressure.buyPressure, sellPressure: pressure.sellPressure, confidence };

  return {
    ...merged,
    direction,
    signal,
    sentiment: deriveSentiment(direction),
    momentum: deriveMomentum(direction),
    volatility: deriveVolatility(asset.change24h),
    marketStrengthPct: overallStrengthPct,
    marketStrengthLabel: strengthLabel(overallStrengthPct),
    estimatedFromPriceOnly,
    reasoning: buildReasoning(merged, direction, estimatedFromPriceOnly),
    lastUpdated: asset.lastUpdated || new Date().toISOString(),
  };
}
