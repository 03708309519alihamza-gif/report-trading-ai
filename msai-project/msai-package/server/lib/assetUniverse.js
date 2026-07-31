/**
 * assetUniverse.js — MSAI backend
 * ---------------------------------------------------------
 * The single source of truth for "how big is the asset universe
 * and what criteria defines it." This is what makes the app scale
 * from ~150 → 300 → 500+ assets by editing CONFIG NUMBERS here,
 * not by rewriting the signal engine, analysis view, provider
 * layer, news tagging, or UI — none of those care how many assets
 * exist, they just process whatever list they're given.
 *
 * Crypto uses a genuine criterion (market capitalization, fetched
 * live from CoinGecko's own ranking) rather than a hand-picked
 * list — see cryptoProvider.js. Forex/metals/stocks don't have a
 * single free "rank by market cap" endpoint, so those use a
 * curated criterion instead: major/liquid instruments only, never
 * padded with obscure ones just to inflate the count.
 */

export const ASSET_UNIVERSE_CONFIG = {
  /**
   * Crypto: top-N by market cap from CoinGecko, live. This is the
   * ONE number to change to scale crypto coverage — 100 now, bump
   * to 200/400 later. CoinGecko's /coins/markets caps per_page at
   * 250, so anything beyond that needs pagination (not implemented
   * yet — noted here for when we cross that threshold).
   */
  crypto: {
    targetCount: 100,
    criterion: 'market_cap_desc (CoinGecko live ranking)',
    maxPerPageBeforePaginationNeeded: 250,
  },

  /** Metals: the standard set of exchange-traded precious/industrial metals. */
  metals: {
    criterion: 'major exchange-traded metals only',
  },

  /**
   * Forex: majors (the 7 pairs that make up the vast majority of
   * global FX volume) plus a curated set of minors/crosses. Real,
   * standard finance categorization — not arbitrary.
   */
  forex: {
    criterion: 'majors + liquid minors/crosses',
  },

  /**
   * Stocks: large-cap, well-known companies across sectors (tech,
   * finance, healthcare, consumer, energy, industrials) rather than
   * an attempt at full market coverage. Expand this list — or swap
   * in a live index-constituents endpoint later — to scale further.
   */
  stocks: {
    criterion: 'large-cap, cross-sector, liquid',
  },
};

/** Metals — Finnhub/OANDA symbol, mapped to local id/display fields. */
export const METALS_UNIVERSE = [
  { id: 'xau', symbol: 'XAU', name: 'Gold',      pair: 'XAU/USD', icon: '●', finnhubSymbol: 'OANDA:XAU_USD' },
  { id: 'xag', symbol: 'XAG', name: 'Silver',    pair: 'XAG/USD', icon: '●', finnhubSymbol: 'OANDA:XAG_USD' },
  { id: 'xpt', symbol: 'XPT', name: 'Platinum',  pair: 'XPT/USD', icon: '●', finnhubSymbol: 'OANDA:XPT_USD' },
  { id: 'xpd', symbol: 'XPD', name: 'Palladium', pair: 'XPD/USD', icon: '●', finnhubSymbol: 'OANDA:XPD_USD' },
];

/** Forex — 7 majors + 13 liquid minors/crosses = 20 pairs. */
export const FOREX_UNIVERSE = [
  // Majors
  { id: 'eurusd', symbol: 'EURUSD', name: 'EUR / USD', pair: 'EUR/USD', icon: '€', finnhubSymbol: 'OANDA:EUR_USD' },
  { id: 'gbpusd', symbol: 'GBPUSD', name: 'GBP / USD', pair: 'GBP/USD', icon: '£', finnhubSymbol: 'OANDA:GBP_USD' },
  { id: 'usdjpy', symbol: 'USDJPY', name: 'USD / JPY', pair: 'USD/JPY', icon: '¥', finnhubSymbol: 'OANDA:USD_JPY' },
  { id: 'usdchf', symbol: 'USDCHF', name: 'USD / CHF', pair: 'USD/CHF', icon: '₣', finnhubSymbol: 'OANDA:USD_CHF' },
  { id: 'audusd', symbol: 'AUDUSD', name: 'AUD / USD', pair: 'AUD/USD', icon: 'A', finnhubSymbol: 'OANDA:AUD_USD' },
  { id: 'usdcad', symbol: 'USDCAD', name: 'USD / CAD', pair: 'USD/CAD', icon: 'C', finnhubSymbol: 'OANDA:USD_CAD' },
  { id: 'nzdusd', symbol: 'NZDUSD', name: 'NZD / USD', pair: 'NZD/USD', icon: 'N', finnhubSymbol: 'OANDA:NZD_USD' },
  // Minors / crosses
  { id: 'eurgbp', symbol: 'EURGBP', name: 'EUR / GBP', pair: 'EUR/GBP', icon: '€', finnhubSymbol: 'OANDA:EUR_GBP' },
  { id: 'eurjpy', symbol: 'EURJPY', name: 'EUR / JPY', pair: 'EUR/JPY', icon: '€', finnhubSymbol: 'OANDA:EUR_JPY' },
  { id: 'gbpjpy', symbol: 'GBPJPY', name: 'GBP / JPY', pair: 'GBP/JPY', icon: '£', finnhubSymbol: 'OANDA:GBP_JPY' },
  { id: 'euraud', symbol: 'EURAUD', name: 'EUR / AUD', pair: 'EUR/AUD', icon: '€', finnhubSymbol: 'OANDA:EUR_AUD' },
  { id: 'eurchf', symbol: 'EURCHF', name: 'EUR / CHF', pair: 'EUR/CHF', icon: '€', finnhubSymbol: 'OANDA:EUR_CHF' },
  { id: 'audjpy', symbol: 'AUDJPY', name: 'AUD / JPY', pair: 'AUD/JPY', icon: 'A', finnhubSymbol: 'OANDA:AUD_JPY' },
  { id: 'cadjpy', symbol: 'CADJPY', name: 'CAD / JPY', pair: 'CAD/JPY', icon: 'C', finnhubSymbol: 'OANDA:CAD_JPY' },
  { id: 'gbpaud', symbol: 'GBPAUD', name: 'GBP / AUD', pair: 'GBP/AUD', icon: '£', finnhubSymbol: 'OANDA:GBP_AUD' },
  { id: 'gbpcad', symbol: 'GBPCAD', name: 'GBP / CAD', pair: 'GBP/CAD', icon: '£', finnhubSymbol: 'OANDA:GBP_CAD' },
  { id: 'nzdjpy', symbol: 'NZDJPY', name: 'NZD / JPY', pair: 'NZD/JPY', icon: 'N', finnhubSymbol: 'OANDA:NZD_JPY' },
  { id: 'audcad', symbol: 'AUDCAD', name: 'AUD / CAD', pair: 'AUD/CAD', icon: 'A', finnhubSymbol: 'OANDA:AUD_CAD' },
  { id: 'chfjpy', symbol: 'CHFJPY', name: 'CHF / JPY', pair: 'CHF/JPY', icon: '₣', finnhubSymbol: 'OANDA:CHF_JPY' },
  { id: 'eurnzd', symbol: 'EURNZD', name: 'EUR / NZD', pair: 'EUR/NZD', icon: '€', finnhubSymbol: 'OANDA:EUR_NZD' },
];

/** Stocks — 28 large-cap, cross-sector, liquid US equities. */
export const STOCKS_UNIVERSE = [
  // Tech
  { id: 'aapl', symbol: 'AAPL', name: 'Apple', pair: 'AAPL/USD', icon: 'A' },
  { id: 'msft', symbol: 'MSFT', name: 'Microsoft', pair: 'MSFT/USD', icon: 'M' },
  { id: 'googl', symbol: 'GOOGL', name: 'Alphabet', pair: 'GOOGL/USD', icon: 'G' },
  { id: 'amzn', symbol: 'AMZN', name: 'Amazon', pair: 'AMZN/USD', icon: 'A' },
  { id: 'nvda', symbol: 'NVDA', name: 'NVIDIA', pair: 'NVDA/USD', icon: 'N' },
  { id: 'meta', symbol: 'META', name: 'Meta Platforms', pair: 'META/USD', icon: 'M' },
  { id: 'tsla', symbol: 'TSLA', name: 'Tesla', pair: 'TSLA/USD', icon: 'T' },
  { id: 'crm', symbol: 'CRM', name: 'Salesforce', pair: 'CRM/USD', icon: 'S' },
  { id: 'orcl', symbol: 'ORCL', name: 'Oracle', pair: 'ORCL/USD', icon: 'O' },
  { id: 'amd', symbol: 'AMD', name: 'AMD', pair: 'AMD/USD', icon: 'A' },
  // Finance
  { id: 'jpm', symbol: 'JPM', name: 'JPMorgan Chase', pair: 'JPM/USD', icon: 'J' },
  { id: 'v', symbol: 'V', name: 'Visa', pair: 'V/USD', icon: 'V' },
  { id: 'ma', symbol: 'MA', name: 'Mastercard', pair: 'MA/USD', icon: 'M' },
  { id: 'bac', symbol: 'BAC', name: 'Bank of America', pair: 'BAC/USD', icon: 'B' },
  { id: 'gs', symbol: 'GS', name: 'Goldman Sachs', pair: 'GS/USD', icon: 'G' },
  // Healthcare
  { id: 'jnj', symbol: 'JNJ', name: 'Johnson & Johnson', pair: 'JNJ/USD', icon: 'J' },
  { id: 'unh', symbol: 'UNH', name: 'UnitedHealth', pair: 'UNH/USD', icon: 'U' },
  { id: 'lly', symbol: 'LLY', name: 'Eli Lilly', pair: 'LLY/USD', icon: 'L' },
  { id: 'pfe', symbol: 'PFE', name: 'Pfizer', pair: 'PFE/USD', icon: 'P' },
  // Consumer
  { id: 'wmt', symbol: 'WMT', name: 'Walmart', pair: 'WMT/USD', icon: 'W' },
  { id: 'ko', symbol: 'KO', name: 'Coca-Cola', pair: 'KO/USD', icon: 'K' },
  { id: 'pep', symbol: 'PEP', name: 'PepsiCo', pair: 'PEP/USD', icon: 'P' },
  { id: 'mcd', symbol: 'MCD', name: "McDonald's", pair: 'MCD/USD', icon: 'M' },
  { id: 'nke', symbol: 'NKE', name: 'Nike', pair: 'NKE/USD', icon: 'N' },
  // Energy & Industrials
  { id: 'xom', symbol: 'XOM', name: 'ExxonMobil', pair: 'XOM/USD', icon: 'X' },
  { id: 'cvx', symbol: 'CVX', name: 'Chevron', pair: 'CVX/USD', icon: 'C' },
  { id: 'ba', symbol: 'BA', name: 'Boeing', pair: 'BA/USD', icon: 'B' },
  { id: 'cat', symbol: 'CAT', name: 'Caterpillar', pair: 'CAT/USD', icon: 'C' },
];
