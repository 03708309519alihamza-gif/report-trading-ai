/**
 * data.js — Market Signal AI
 * ---------------------------------------------------------
 * Raw asset + market data layer — the shape a live provider adapter
 * (see providers.js) will fill later. This file intentionally does
 * NOT contain "signal", "direction", "momentum", or "sentiment" —
 * those are computed by signal-engine.js from the raw numbers below,
 * so nothing here needs hand-authored analysis per asset.
 *
 * Raw asset shape:
 * {
 *   id:          string   unique key
 *   symbol:      string   ticker
 *   name:        string   display name
 *   pair:        string   trading pair label shown under name
 *   category:    'crypto' | 'forex' | 'metal' | 'stock' | 'index'
 *   icon:        string   single letter/emoji shown in the avatar
 *   price:       number
 *   change24h:   number   percent, signed
 *   buyPressure: number   0-100, raw model output
 *   sellPressure:number   0-100, raw model output (need not sum to 100)
 *   confidence:  number   0-100, raw AI confidence output
 * }
 *
 * Feed this list through signal-engine.js's process(asset) to get the
 * derived direction / signal / marketStrength / momentum / volatility
 * / sentiment / lastUpdated fields used throughout the UI.
 */

export const MARKET_ASSETS = [
  // ---- Crypto ----
  { id: 'btc',  symbol: 'BTC',  name: 'Bitcoin',      pair: 'BTC/USDT',  category: 'crypto', icon: '₿', price: 67245.80, change24h: 1.82,  buyPressure: 82, sellPressure: 18, confidence: 83 },
  { id: 'eth',  symbol: 'ETH',  name: 'Ethereum',     pair: 'ETH/USDT',  category: 'crypto', icon: 'Ξ', price: 3749.25,  change24h: 2.14,  buyPressure: 77, sellPressure: 23, confidence: 81 },
  { id: 'bnb',  symbol: 'BNB',  name: 'BNB',          pair: 'BNB/USDT',  category: 'crypto', icon: 'B', price: 602.15,  change24h: 0.94,  buyPressure: 70, sellPressure: 30, confidence: 78 },
  { id: 'sol',  symbol: 'SOL',  name: 'Solana',       pair: 'SOL/USDT',  category: 'crypto', icon: 'S', price: 175.45,  change24h: 3.05,  buyPressure: 68, sellPressure: 32, confidence: 76 },
  { id: 'xrp',  symbol: 'XRP',  name: 'XRP',          pair: 'XRP/USDT',  category: 'crypto', icon: 'X', price: 0.5248,  change24h: -1.36, buyPressure: 38, sellPressure: 62, confidence: 64 },
  { id: 'ada',  symbol: 'ADA',  name: 'Cardano',      pair: 'ADA/USDT',  category: 'crypto', icon: 'A', price: 0.6782,  change24h: 1.11,  buyPressure: 66, sellPressure: 34, confidence: 74 },
  { id: 'doge', symbol: 'DOGE', name: 'Dogecoin',     pair: 'DOGE/USDT', category: 'crypto', icon: 'D', price: 0.1425,  change24h: -0.62, buyPressure: 63, sellPressure: 37, confidence: 71 },
  { id: 'avax', symbol: 'AVAX', name: 'Avalanche',    pair: 'AVAX/USDT', category: 'crypto', icon: 'A', price: 34.18,   change24h: 0.55,  buyPressure: 65, sellPressure: 35, confidence: 73 },
  { id: 'dot',  symbol: 'DOT',  name: 'Polkadot',     pair: 'DOT/USDT',  category: 'crypto', icon: 'P', price: 7.24,    change24h: -0.88, buyPressure: 41, sellPressure: 59, confidence: 61 },
  { id: 'link', symbol: 'LINK', name: 'Chainlink',    pair: 'LINK/USDT', category: 'crypto', icon: 'L', price: 16.85,  change24h: 1.47,  buyPressure: 69, sellPressure: 31, confidence: 75 },
  { id: 'ltc',  symbol: 'LTC',  name: 'Litecoin',     pair: 'LTC/USDT',  category: 'crypto', icon: 'L', price: 89.45,  change24h: 1.72,  buyPressure: 71, sellPressure: 29, confidence: 77 },
  { id: 'bch',  symbol: 'BCH',  name: 'Bitcoin Cash', pair: 'BCH/USDT',  category: 'crypto', icon: 'B', price: 445.32, change24h: 1.29,  buyPressure: 74, sellPressure: 26, confidence: 80 },
  { id: 'xlm',  symbol: 'XLM',  name: 'Stellar',      pair: 'XLM/USDT',  category: 'crypto', icon: 'S', price: 0.1136, change24h: -1.05, buyPressure: 40, sellPressure: 60, confidence: 60 },
  { id: 'ton',  symbol: 'TON',  name: 'Toncoin',      pair: 'TON/USDT',  category: 'crypto', icon: 'T', price: 7.12,   change24h: 0.41,  buyPressure: 64, sellPressure: 36, confidence: 72 },
  { id: 'shib', symbol: 'SHIB', name: 'Shiba Inu',    pair: 'SHIB/USDT', category: 'crypto', icon: 'S', price: 0.0000245, change24h: 1.63, buyPressure: 72, sellPressure: 28, confidence: 78 },
  { id: 'trx',  symbol: 'TRX',  name: 'TRON',         pair: 'TRX/USDT',  category: 'crypto', icon: 'T', price: 0.1354, change24h: 0.98,  buyPressure: 67, sellPressure: 33, confidence: 75 },
  { id: 'matic',symbol: 'MATIC',name: 'Polygon',      pair: 'MATIC/USDT',category: 'crypto', icon: 'P', price: 0.8721, change24h: 1.35,  buyPressure: 73, sellPressure: 27, confidence: 79 },
  { id: 'uni',  symbol: 'UNI',  name: 'Uniswap',      pair: 'UNI/USDT',  category: 'crypto', icon: 'U', price: 10.64,  change24h: 0.72,  buyPressure: 60, sellPressure: 40, confidence: 70 },
  { id: 'near', symbol: 'NEAR', name: 'NEAR Protocol',pair: 'NEAR/USDT', category: 'crypto', icon: 'N', price: 6.38,   change24h: -0.44, buyPressure: 44, sellPressure: 56, confidence: 58 },
  { id: 'icp',  symbol: 'ICP',  name: 'Internet Computer', pair: 'ICP/USDT', category: 'crypto', icon: 'I', price: 12.07, change24h: 0.29, buyPressure: 55, sellPressure: 45, confidence: 66 },
  { id: 'atom', symbol: 'ATOM', name: 'Cosmos', pair: 'ATOM/USDT', category: 'crypto', icon: 'A', price: 8.14, change24h: 0.86, buyPressure: 62, sellPressure: 38, confidence: 69 },

  // ---- Metals ---- (mirrors server/lib/assetUniverse.js METALS_UNIVERSE — small enough to fully match)
  { id: 'xau',  symbol: 'XAU',  name: 'Gold',      pair: 'XAU/USD', category: 'metal', icon: '●', price: 2324.65, change24h: 0.63,  buyPressure: 86, sellPressure: 14, confidence: 88 },
  { id: 'xag',  symbol: 'XAG',  name: 'Silver',    pair: 'XAG/USD', category: 'metal', icon: '●', price: 29.46,   change24h: 0.51,  buyPressure: 75, sellPressure: 25, confidence: 80 },
  { id: 'xpt',  symbol: 'XPT',  name: 'Platinum',  pair: 'XPT/USD', category: 'metal', icon: '●', price: 968.40,  change24h: -0.22, buyPressure: 54, sellPressure: 46, confidence: 63 },
  { id: 'xpd',  symbol: 'XPD',  name: 'Palladium', pair: 'XPD/USD', category: 'metal', icon: '●', price: 1024.10, change24h: -0.35, buyPressure: 47, sellPressure: 53, confidence: 60 },

  // ---- Forex ---- (subset of server's 20-pair FOREX_UNIVERSE — fallback doesn't need full parity, only the live path does)
  { id: 'eurusd', symbol: 'EURUSD', name: 'EUR / USD', pair: 'EUR/USD', category: 'forex', icon: '€', price: 1.0856, change24h: 0.12,  buyPressure: 72, sellPressure: 28, confidence: 78 },
  { id: 'gbpusd', symbol: 'GBPUSD', name: 'GBP / USD', pair: 'GBP/USD', category: 'forex', icon: '£', price: 1.2713, change24h: 0.18,  buyPressure: 70, sellPressure: 30, confidence: 76 },
  { id: 'usdjpy', symbol: 'USDJPY', name: 'USD / JPY', pair: 'USD/JPY', category: 'forex', icon: '¥', price: 156.28, change24h: -0.24, buyPressure: 42, sellPressure: 58, confidence: 65 },
  { id: 'usdchf', symbol: 'USDCHF', name: 'USD / CHF', pair: 'USD/CHF', category: 'forex', icon: '₣', price: 0.8934, change24h: 0.09,  buyPressure: 61, sellPressure: 39, confidence: 68 },
  { id: 'audusd', symbol: 'AUDUSD', name: 'AUD / USD', pair: 'AUD/USD', category: 'forex', icon: 'A', price: 0.6612, change24h: -0.15, buyPressure: 45, sellPressure: 55, confidence: 62 },
  { id: 'usdcad', symbol: 'USDCAD', name: 'USD / CAD', pair: 'USD/CAD', category: 'forex', icon: 'C', price: 1.3684, change24h: 0.07,  buyPressure: 58, sellPressure: 42, confidence: 64 },
  { id: 'nzdusd', symbol: 'NZDUSD', name: 'NZD / USD', pair: 'NZD/USD', category: 'forex', icon: 'N', price: 0.6098, change24h: -0.19, buyPressure: 43, sellPressure: 57, confidence: 61 },
  { id: 'eurgbp', symbol: 'EURGBP', name: 'EUR / GBP', pair: 'EUR/GBP', category: 'forex', icon: '€', price: 0.8541, change24h: 0.05,  buyPressure: 55, sellPressure: 45, confidence: 59 },
  { id: 'eurjpy', symbol: 'EURJPY', name: 'EUR / JPY', pair: 'EUR/JPY', category: 'forex', icon: '€', price: 169.68, change24h: 0.28,  buyPressure: 67, sellPressure: 33, confidence: 70 },
  { id: 'gbpjpy', symbol: 'GBPJPY', name: 'GBP / JPY', pair: 'GBP/JPY', category: 'forex', icon: '£', price: 198.65, change24h: 0.31,  buyPressure: 69, sellPressure: 31, confidence: 71 },
  { id: 'audjpy', symbol: 'AUDJPY', name: 'AUD / JPY', pair: 'AUD/JPY', category: 'forex', icon: 'A', price: 103.36, change24h: -0.11, buyPressure: 47, sellPressure: 53, confidence: 60 },

  // ---- Stocks ---- (subset of server's 28-stock STOCKS_UNIVERSE — fallback doesn't need full parity, only the live path does)
  { id: 'aapl',  symbol: 'AAPL',  name: 'Apple',           pair: 'AAPL/USD',  category: 'stock', icon: 'A', price: 195.42,  change24h: 0.47,  buyPressure: 65, sellPressure: 35, confidence: 71 },
  { id: 'tsla',  symbol: 'TSLA',  name: 'Tesla',           pair: 'TSLA/USD',  category: 'stock', icon: 'T', price: 182.63,  change24h: 0.85,  buyPressure: 66, sellPressure: 34, confidence: 72 },
  { id: 'msft',  symbol: 'MSFT',  name: 'Microsoft',       pair: 'MSFT/USD',  category: 'stock', icon: 'M', price: 441.58,  change24h: 0.33,  buyPressure: 68, sellPressure: 32, confidence: 74 },
  { id: 'nvda',  symbol: 'NVDA',  name: 'NVIDIA',          pair: 'NVDA/USD',  category: 'stock', icon: 'N', price: 121.79,  change24h: 2.02,  buyPressure: 85, sellPressure: 15, confidence: 84 },
  { id: 'googl', symbol: 'GOOGL', name: 'Alphabet',        pair: 'GOOGL/USD', category: 'stock', icon: 'G', price: 178.32,  change24h: 0.61,  buyPressure: 64, sellPressure: 36, confidence: 69 },
  { id: 'amzn',  symbol: 'AMZN',  name: 'Amazon',          pair: 'AMZN/USD',  category: 'stock', icon: 'A', price: 186.75,  change24h: 0.94,  buyPressure: 67, sellPressure: 33, confidence: 72 },
  { id: 'meta',  symbol: 'META',  name: 'Meta Platforms',  pair: 'META/USD',  category: 'stock', icon: 'M', price: 512.40,  change24h: 1.12,  buyPressure: 70, sellPressure: 30, confidence: 75 },
  { id: 'jpm',   symbol: 'JPM',   name: 'JPMorgan Chase',  pair: 'JPM/USD',   category: 'stock', icon: 'J', price: 203.18,  change24h: 0.28,  buyPressure: 60, sellPressure: 40, confidence: 66 },
  { id: 'v',     symbol: 'V',     name: 'Visa',            pair: 'V/USD',     category: 'stock', icon: 'V', price: 275.60,  change24h: 0.41,  buyPressure: 63, sellPressure: 37, confidence: 68 },
  { id: 'jnj',   symbol: 'JNJ',   name: 'Johnson & Johnson', pair: 'JNJ/USD', category: 'stock', icon: 'J', price: 149.85,  change24h: -0.14, buyPressure: 49, sellPressure: 51, confidence: 58 },
  { id: 'wmt',   symbol: 'WMT',   name: 'Walmart',         pair: 'WMT/USD',   category: 'stock', icon: 'W', price: 68.92,   change24h: 0.22,  buyPressure: 59, sellPressure: 41, confidence: 64 },
  { id: 'xom',   symbol: 'XOM',   name: 'ExxonMobil',      pair: 'XOM/USD',   category: 'stock', icon: 'X', price: 112.47,  change24h: -0.38, buyPressure: 46, sellPressure: 54, confidence: 57 },
];

/**
 * Economic calendar shape:
 * { date, time, currency, event, category, impact: 1|2|3, actual, forecast, previous }
 * impact: 3 = high, 2 = medium, 1 = low
 * category: 'CPI' | 'FOMC' | 'Employment' | 'GDP' | 'PPI' | 'PMI' | 'Other'
 */
export const ECONOMIC_EVENTS = [
  { date: 'TUESDAY, JULY 16', time: '09:30 AM', currency: 'USD', flag: '🇺🇸', event: 'Core CPI m/m', category: 'CPI', impact: 3, actual: '0.2%', forecast: '0.2%', previous: '0.0%' },
  { date: 'TUESDAY, JULY 16', time: '09:30 AM', currency: 'USD', flag: '🇺🇸', event: 'CPI m/m', category: 'CPI', impact: 3, actual: '0.1%', forecast: '0.1%', previous: '0.0%' },
  { date: 'TUESDAY, JULY 16', time: '09:30 AM', currency: 'USD', flag: '🇺🇸', event: 'CPI y/y', category: 'CPI', impact: 3, actual: '3.3%', forecast: '3.1%', previous: '3.0%' },
  { date: 'TUESDAY, JULY 16', time: '10:15 AM', currency: 'USD', flag: '🇺🇸', event: 'Industrial Production m/m', category: 'Other', impact: 2, actual: '0.1%', forecast: '0.2%', previous: '-0.2%' },
  { date: 'TUESDAY, JULY 16', time: '10:15 AM', currency: 'USD', flag: '🇺🇸', event: 'Capacity Utilization Rate', category: 'Other', impact: 2, actual: '78.6%', forecast: '78.1%', previous: '78.2%' },
  { date: 'TUESDAY, JULY 16', time: '11:00 AM', currency: 'USD', flag: '🇺🇸', event: 'Business Inventories m/m', category: 'Other', impact: 2, actual: '0.3%', forecast: '0.2%', previous: '0.1%' },
  { date: 'TUESDAY, JULY 16', time: '02:00 PM', currency: 'USD', flag: '🇺🇸', event: 'Fed Chair Powell Speaks', category: 'FOMC', impact: 3, actual: '-', forecast: '-', previous: '-' },

  { date: 'WEDNESDAY, JULY 17', time: '08:30 AM', currency: 'GBP', flag: '🇬🇧', event: 'CPI y/y', category: 'CPI', impact: 3, actual: '2.6%', forecast: '2.7%', previous: '2.9%' },
  { date: 'WEDNESDAY, JULY 17', time: '08:30 AM', currency: 'GBP', flag: '🇬🇧', event: 'Core CPI y/y', category: 'CPI', impact: 3, actual: '3.5%', forecast: '3.6%', previous: '3.6%' },
  { date: 'WEDNESDAY, JULY 17', time: '10:00 AM', currency: 'EUR', flag: '🇪🇺', event: 'CPI y/y', category: 'CPI', impact: 3, actual: '2.5%', forecast: '2.6%', previous: '2.6%' },
  { date: 'WEDNESDAY, JULY 17', time: '10:00 AM', currency: 'EUR', flag: '🇪🇺', event: 'Core CPI y/y', category: 'CPI', impact: 3, actual: '2.9%', forecast: '2.9%', previous: '2.9%' },
  { date: 'WEDNESDAY, JULY 17', time: '02:00 PM', currency: 'USD', flag: '🇺🇸', event: 'FOMC Interest Rate Decision', category: 'FOMC', impact: 3, actual: '5.50%', forecast: '5.50%', previous: '5.50%' },
  { date: 'WEDNESDAY, JULY 17', time: '02:30 PM', currency: 'USD', flag: '🇺🇸', event: 'Retail Sales m/m', category: 'Other', impact: 3, actual: '0.4%', forecast: '0.3%', previous: '0.1%' },
  { date: 'WEDNESDAY, JULY 17', time: '02:30 PM', currency: 'USD', flag: '🇺🇸', event: 'Retail Sales (Ex Autos) m/m', category: 'Other', impact: 2, actual: '0.3%', forecast: '0.2%', previous: '0.2%' },

  { date: 'THURSDAY, JULY 18', time: '08:30 AM', currency: 'USD', flag: '🇺🇸', event: 'Initial Jobless Claims', category: 'Employment', impact: 3, actual: '235K', forecast: '236K', previous: '234K' },
  { date: 'THURSDAY, JULY 18', time: '08:30 AM', currency: 'USD', flag: '🇺🇸', event: 'PPI m/m', category: 'PPI', impact: 2, actual: '0.2%', forecast: '0.1%', previous: '0.2%' },
  { date: 'THURSDAY, JULY 18', time: '08:30 AM', currency: 'USD', flag: '🇺🇸', event: 'Philly Fed Manufacturing Index', category: 'PMI', impact: 2, actual: '6.3', forecast: '5.0', previous: '4.5' },
  { date: 'THURSDAY, JULY 18', time: '08:30 AM', currency: 'USD', flag: '🇺🇸', event: 'GDP q/q (Advance)', category: 'GDP', impact: 3, actual: '2.8%', forecast: '2.6%', previous: '1.4%' },
  { date: 'THURSDAY, JULY 18', time: '10:00 AM', currency: 'USD', flag: '🇺🇸', event: 'Existing Home Sales', category: 'Other', impact: 2, actual: '4.12M', forecast: '4.10M', previous: '4.11M' },

  { date: 'FRIDAY, JULY 19', time: '08:30 AM', currency: 'JPY', flag: '🇯🇵', event: 'BOJ Core CPI y/y', category: 'CPI', impact: 2, actual: '2.1%', forecast: '2.1%', previous: '2.3%' },
  { date: 'FRIDAY, JULY 19', time: '08:30 AM', currency: 'USD', flag: '🇺🇸', event: 'Non-Farm Payrolls', category: 'Employment', impact: 3, actual: '206K', forecast: '190K', previous: '218K' },
  { date: 'FRIDAY, JULY 19', time: '08:30 AM', currency: 'USD', flag: '🇺🇸', event: 'Unemployment Rate', category: 'Employment', impact: 3, actual: '4.1%', forecast: '4.0%', previous: '4.0%' },
  { date: 'FRIDAY, JULY 19', time: '09:45 AM', currency: 'USD', flag: '🇺🇸', event: 'Manufacturing PMI', category: 'PMI', impact: 2, actual: '51.6', forecast: '51.7', previous: '51.3' },
  { date: 'FRIDAY, JULY 19', time: '10:00 AM', currency: 'USD', flag: '🇺🇸', event: 'Michigan Consumer Sentiment', category: 'Other', impact: 2, actual: '67.8', forecast: '68.0', previous: '66.0' },
];
