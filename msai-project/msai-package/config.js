/**
 * config.js — Market Signal AI (frontend)
 * ---------------------------------------------------------
 * The ONE file to edit for split deployment (frontend on Netlify,
 * backend on Render/Railway/etc). Leave apiBase empty for the
 * default same-origin setup (backend serves this frontend directly
 * — no CORS needed, no edit required).
 *
 * For split deployment: set apiBase to your backend's exact URL
 * (e.g. 'https://msai-backend.onrender.com', no trailing slash),
 * and set ALLOWED_ORIGIN in the backend's server/.env to this
 * frontend's exact deployed URL (e.g. 'https://your-app.netlify.app').
 * Both sides must be set correctly or requests will be blocked by
 * the browser's CORS policy — the same failure mode Step 6 exists
 * to prevent in the default same-origin setup.
 */
window.MSAI_CONFIG = {
  apiBase: '', // e.g. 'https://msai-backend.onrender.com' — leave '' for same-origin
};
