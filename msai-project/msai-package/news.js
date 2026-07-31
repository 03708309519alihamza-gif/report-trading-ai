/**
 * news.js — Market Signal AI
 * ---------------------------------------------------------
 * Mock news layer. Headlines below are placeholder sample content
 * for building/testing the UI — not real reported news. Swap
 * NEWS_ITEMS for real results from a news API later; keep the same
 * shape and nothing else needs to change.
 *
 * News item shape:
 * {
 *   id:            string
 *   headline:      string
 *   source:        string
 *   time:          string   display label, e.g. "2h ago"
 *   category:      'crypto' | 'metal' | 'forex' | 'stock' | 'macro'
 *   relatedAssets: string[]   asset ids this item is specifically about
 *   currency:      string | null   e.g. 'USD', 'EUR' (for forex/macro items)
 *   impact:        'POSITIVE' | 'NEGATIVE' | 'NEUTRAL' | 'UNKNOWN'
 *   body:          string   longer summary shown in the detail view
 * }
 *
 * 'macro' items (Fed policy, CPI, rate decisions) are shown for
 * every asset, since they move the whole market. Category/asset
 * items are shown only when relevant to the selected asset.
 */

export const NEWS_ITEMS = [
  {
    id: 'n1',
    headline: 'Bitcoin holds above key support level as spot ETF inflows continue',
    source: 'Market Wire',
    time: '1h ago',
    category: 'crypto',
    relatedAssets: ['btc'],
    currency: null,
    impact: 'POSITIVE',
    body: 'Bitcoin has stayed above a widely watched support level this week, with analysts pointing to continued inflows into spot ETF products as a supportive factor. Trading volume has been moderate, and volatility has cooled compared to the prior week.',
  },
  {
    id: 'n2',
    headline: 'Ethereum network activity rises ahead of upcoming protocol upgrade',
    source: 'Chain Report',
    time: '3h ago',
    category: 'crypto',
    relatedAssets: ['eth'],
    currency: null,
    impact: 'POSITIVE',
    body: 'On-chain activity for Ethereum has ticked higher in recent sessions as developers finalize details of an upcoming network upgrade. Gas fees remain within a normal range, and staking participation continues to trend upward.',
  },
  {
    id: 'n3',
    headline: 'Regulatory uncertainty weighs on smaller altcoins, majors more resilient',
    source: 'Crypto Daily',
    time: '5h ago',
    category: 'crypto',
    relatedAssets: ['xrp', 'ada', 'dot'],
    currency: null,
    impact: 'NEGATIVE',
    body: 'A number of smaller-cap crypto assets saw outsized selling this week amid renewed regulatory scrutiny in several jurisdictions. Larger, more established coins have been comparatively resilient, though sentiment across the sector remains cautious.',
  },
  {
    id: 'n4',
    headline: 'Exchange trading volumes tick up across major crypto pairs',
    source: 'Market Wire',
    time: '7h ago',
    category: 'crypto',
    relatedAssets: ['btc', 'eth', 'bnb', 'sol'],
    currency: null,
    impact: 'NEUTRAL',
    body: 'Aggregate trading volume across major exchanges rose modestly this week. Analysts note the move appears more consistent with routine rebalancing than a decisive shift in market direction.',
  },
  {
    id: 'n5',
    headline: 'Gold steadies near multi-week highs as investors weigh Fed policy path',
    source: 'Macro Insights',
    time: '2h ago',
    category: 'metal',
    relatedAssets: ['xau'],
    currency: 'USD',
    impact: 'POSITIVE',
    body: 'Gold prices have held firm near recent highs as investors assess the likely path of Federal Reserve policy. Safe-haven demand has been a supportive factor, alongside steady central bank buying reported in recent months.',
  },
  {
    id: 'n6',
    headline: 'Silver tracks gold higher, industrial demand also in focus',
    source: 'Macro Insights',
    time: '4h ago',
    category: 'metal',
    relatedAssets: ['xag'],
    currency: 'USD',
    impact: 'POSITIVE',
    body: 'Silver has moved in tandem with gold this week, supported by both safe-haven flows and steady industrial demand from the solar and electronics sectors. The gold-silver ratio has narrowed slightly.',
  },
  {
    id: 'n7',
    headline: 'Dollar index little changed ahead of key inflation data',
    source: 'FX Daily',
    time: '6h ago',
    category: 'forex',
    relatedAssets: ['eurusd', 'gbpusd', 'usdjpy', 'usdchf', 'audusd', 'xau', 'xag'],
    currency: 'USD',
    impact: 'NEUTRAL',
    body: 'The US dollar index has traded in a narrow range as investors await the next round of inflation data. Positioning suggests traders are reluctant to commit to a strong directional view before the release.',
  },
  {
    id: 'n8',
    headline: 'ECB officials signal caution on near-term rate moves',
    source: 'FX Daily',
    time: '8h ago',
    category: 'forex',
    relatedAssets: ['eurusd'],
    currency: 'EUR',
    impact: 'NEUTRAL',
    body: 'Several European Central Bank officials struck a cautious tone in recent public remarks, suggesting policymakers want more data before committing to further rate changes. EUR/USD has traded in a tight range as a result.',
  },
  {
    id: 'n9',
    headline: 'Bank of Japan intervention chatter resurfaces as yen weakens',
    source: 'FX Daily',
    time: '9h ago',
    category: 'forex',
    relatedAssets: ['usdjpy'],
    currency: 'JPY',
    impact: 'NEGATIVE',
    body: 'Renewed yen weakness has revived speculation about possible intervention from Japanese authorities. USD/JPY has approached levels last seen several months ago, keeping traders on alert for official commentary.',
  },
  {
    id: 'n10',
    headline: 'Sterling steady as traders look ahead to UK inflation release',
    source: 'FX Daily',
    time: '10h ago',
    category: 'forex',
    relatedAssets: ['gbpusd'],
    currency: 'GBP',
    impact: 'NEUTRAL',
    body: 'GBP/USD has traded in a holding pattern as markets position ahead of the next UK inflation print, which is expected to influence near-term Bank of England policy expectations.',
  },
  {
    id: 'n11',
    headline: 'Apple supplier reports point to steady device demand',
    source: 'Market Wire',
    time: '3h ago',
    category: 'stock',
    relatedAssets: ['aapl'],
    currency: null,
    impact: 'POSITIVE',
    body: 'Recent commentary from component suppliers suggests device demand has been steady, easing some concerns about a slowdown. Shares have responded modestly, with broader market conditions also playing a role.',
  },
  {
    id: 'n12',
    headline: 'Tesla delivery estimates revised as analysts assess demand trends',
    source: 'Market Wire',
    time: '5h ago',
    category: 'stock',
    relatedAssets: ['tsla'],
    currency: null,
    impact: 'NEUTRAL',
    body: 'Analyst estimates for upcoming delivery figures have been adjusted following recent regional sales data. Views remain mixed on near-term demand trends heading into the next reporting period.',
  },
  {
    id: 'n13',
    headline: 'NVIDIA remains in focus as AI infrastructure spending continues',
    source: 'Tech Report',
    time: '4h ago',
    category: 'stock',
    relatedAssets: ['nvda'],
    currency: null,
    impact: 'POSITIVE',
    body: 'Continued spending on AI infrastructure by major cloud providers has kept sentiment constructive. Commentary from industry partners suggests demand remains robust heading into the next quarter.',
  },
  {
    id: 'n14',
    headline: 'Microsoft cloud unit growth remains a key focus for investors',
    source: 'Tech Report',
    time: '6h ago',
    category: 'stock',
    relatedAssets: ['msft'],
    currency: null,
    impact: 'NEUTRAL',
    body: 'Investor attention remains on cloud segment growth rates as a bellwether for enterprise IT spending. Recent commentary has been mixed, with no clear consensus on near-term trajectory.',
  },
  {
    id: 'n15',
    headline: 'US CPI data due this week — markets brace for volatility',
    source: 'Macro Insights',
    time: '30m ago',
    category: 'macro',
    relatedAssets: [],
    currency: 'USD',
    impact: 'UNKNOWN',
    body: 'This week\'s US CPI release is a key focus for markets across asset classes. Economists\' estimates vary, and positioning suggests the potential for above-average volatility around the release regardless of outcome.',
  },
  {
    id: 'n16',
    headline: 'Fed officials offer mixed signals on rate-cut timeline',
    source: 'Macro Insights',
    time: '1h ago',
    category: 'macro',
    relatedAssets: [],
    currency: 'USD',
    impact: 'UNKNOWN',
    body: 'Recent public remarks from Federal Reserve officials have not offered a clear consensus on the timing of future rate cuts, leaving markets to weigh a range of scenarios heading into the next policy meeting.',
  },
  {
    id: 'n17',
    headline: 'Global PMI readings point to modest expansion in manufacturing',
    source: 'Macro Insights',
    time: '2h ago',
    category: 'macro',
    relatedAssets: [],
    currency: null,
    impact: 'NEUTRAL',
    body: 'The latest round of global manufacturing PMI readings came in broadly in line with expectations, pointing to modest expansion in most major economies. Services sector readings have been somewhat stronger.',
  },
  {
    id: 'n18',
    headline: 'Jobless claims data shows labor market cooling gradually',
    source: 'Macro Insights',
    time: '12h ago',
    category: 'macro',
    relatedAssets: [],
    currency: 'USD',
    impact: 'NEUTRAL',
    body: 'The latest initial jobless claims figures point to a gradual cooling in labor market conditions, consistent with a soft-landing scenario that many economists have been anticipating.',
  },
];

/**
 * Returns news relevant to a given asset: items specifically tagged
 * with the asset id, items tagged with the asset's category, and
 * all 'macro' items (which apply market-wide).
 */
export function getNewsForAsset(asset) {
  return NEWS_ITEMS.filter(
    (n) =>
      n.category === 'macro' ||
      n.relatedAssets.includes(asset.id) ||
      n.category === asset.category
  ).sort((a, b) => (a.impact === 'UNKNOWN' ? 1 : 0) - (b.impact === 'UNKNOWN' ? 1 : 0));
}
