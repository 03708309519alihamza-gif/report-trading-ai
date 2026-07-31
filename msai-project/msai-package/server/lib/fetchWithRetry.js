/**
 * fetchWithRetry.js — MSAI backend
 * ---------------------------------------------------------
 * Shared by every live provider adapter: one timeout-bounded
 * attempt, then one retry after a short pause. Throws if both
 * attempts fail — the caller (a provider adapter) decides the
 * fallback, this helper only decides when to give up.
 */
export async function fetchWithRetry(url, { timeoutMs = 8000, retries = 1, retryDelayMs = 800, headers = {} } = {}) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { signal: controller.signal, headers });
      if (!res.ok) throw new Error(`Upstream responded with HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      lastError = err;
      if (attempt < retries) await new Promise((r) => setTimeout(r, retryDelayMs));
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastError;
}
