import { MarketToken, WATCHLIST_DATA } from '../data/mockData';
import { supabaseClient } from './supabase';

export type WatchlistTab = 'Swap' | 'Perps' | 'Memes' | 'Stocks';

const NON_BINANCE_SYMBOLS = new Set([
  'USDT',
  'XAU',
  'SPYX',
  'MSFTX',
  'METAX',
  'QQQX',
  'GOOGLX',
  'NVDAX',
  'NEET',
  'GRIFFAIN',
  'JELLYJELLY',
  'CARDS',
]);

const BINANCE_PAIRS: Record<string, string> = {
  WLD: 'WLDUSDT',
  PENDLE: 'PENDLEUSDT',
  ALGO: 'ALGOUSDT',
  BCH: 'BCHUSDT',
  BTC: 'BTCUSDT',
  SOL: 'SOLUSDT',
  ETH: 'ETHUSDT',
  DOGE: 'DOGEUSDT',
  BNB: 'BNBUSDT',
  TRX: 'TRXUSDT',
  USDC: 'USDCUSDT',
  AVAX: 'AVAXUSDT',
  ARB: 'ARBUSDT',
  OP: 'OPUSDT',
};

let validBinanceSpotPairsCache: Set<string> | null = null;

async function getValidBinancePairMap(candidateSymbols: string[]): Promise<Record<string, string>> {
  const pairMap: Record<string, string> = { ...BINANCE_PAIRS };

  if (!validBinanceSpotPairsCache && candidateSymbols.length > 0) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4000);
      const resp = await fetch('https://api.binance.com/api/v3/exchangeInfo?permissions=SPOT', {
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (resp.ok) {
        const info = (await resp.json()) as {
          symbols?: Array<{ symbol: string; status: string }>;
        };
        if (Array.isArray(info.symbols)) {
          validBinanceSpotPairsCache = new Set(
            info.symbols.filter((s) => s.status === 'TRADING').map((s) => s.symbol)
          );
        }
      }
    } catch {
      // Fall back to curated BINANCE_PAIRS when exchangeInfo is unreachable
    }
  }

  for (const rawSym of candidateSymbols) {
    const sym = rawSym.trim().toUpperCase();
    if (!sym || NON_BINANCE_SYMBOLS.has(sym) || pairMap[sym]) continue;
    const candidatePair = `${sym}USDT`;
    if (validBinanceSpotPairsCache?.has(candidatePair)) {
      pairMap[sym] = candidatePair;
    }
  }

  return pairMap;
}

export interface MarketQuote {
  price: number;
  change24h: number;
}

export interface MarketCoin {
  symbol: string;
  name: string;
  category: 'Core' | WatchlistTab;
  price: number;
  change24h: number;
  color: string;
  badgeText: string;
  showInWatchlist: boolean;
  sortOrder: number;
  updatedAt?: string;
}

export interface MarketSnapshot {
  prices: Record<string, MarketQuote>;
  coins: MarketCoin[];
  watchlistByTab: Record<WatchlistTab, MarketToken[]>;
  lastUpdatedAt: string | null;
}

export const FALLBACK_PRICES: Record<string, MarketQuote> = {
  USDT: { price: 0.9994, change24h: -0.01 },
  USDC: { price: 1.0, change24h: 0.01 },
  WLD: { price: 0.2453, change24h: 4.34 },
  PENDLE: { price: 0.926, change24h: 3.12 },
  ALGO: { price: 0.103, change24h: 2.59 },
  BCH: { price: 177.2, change24h: 1.9 },
  ASTER: { price: 0.3948, change24h: 1.54 },
  BTC: { price: 45240.3, change24h: 0.4 },
  SOL: { price: 57.27, change24h: -0.62 },
  HYPE: { price: 65.46, change24h: -0.94 },
  ETH: { price: 1465.68, change24h: -1.57 },
  XAU: { price: 3582.63, change24h: -1.6 },
  DOGE: { price: 0.0474, change24h: -0.741 },
  BNB: { price: 442.37, change24h: 0.707 },
  TRX: { price: 0.2786, change24h: -0.07 },
  PUMPFUN: { price: 0.003017, change24h: 10.74 },
  neet: { price: 0.03013, change24h: 18.15 },
  GRIFFAIN: { price: 0.01029, change24h: 11.77 },
  jellyjelly: { price: 0.02437, change24h: 8.96 },
  CARDS: { price: 0.1459, change24h: -0.45 },
  SPYx: { price: 746.6, change24h: 0.67 },
  MSFTx: { price: 465.51, change24h: 0.97 },
  METAx: { price: 729.45, change24h: 0.32 },
  QQQx: { price: 673.42, change24h: -0.73 },
  GOOGLx: { price: 288.1, change24h: -1.7 },
  NVDAx: { price: 134.68, change24h: -6.46 },
};

export function formatUnitPrice(price: number): string {
  if (!Number.isFinite(price)) return '$0.00';
  if (price > 0 && price < 0.01) return `$${price.toFixed(6)}`;
  if (price < 1) return `$${price.toFixed(4)}`;
  return `$${price.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatChange24h(change: number): { text: string; isPositive: boolean } {
  const safe = Number.isFinite(change) ? change : 0;
  return {
    text: `${safe >= 0 ? '+' : ''}${safe.toFixed(2)}%`,
    isPositive: safe >= 0,
  };
}

export function formatUsdValue(usdVal: number): string {
  if (!Number.isFinite(usdVal)) return '$0.00';
  if (usdVal < 0.01 && usdVal > 0) return '$0.01';
  return `$${usdVal.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function buildWatchlistByTab(coins: MarketCoin[]): Record<WatchlistTab, MarketToken[]> {
  const tabs: Record<WatchlistTab, MarketToken[]> = {
    Swap: [],
    Perps: [],
    Memes: [],
    Stocks: [],
  };

  const sorted = [...coins].sort((a, b) => a.sortOrder - b.sortOrder);
  for (const coin of sorted) {
    if (!coin.showInWatchlist) continue;
    if (coin.category === 'Core') continue;
    const { text, isPositive } = formatChange24h(coin.change24h);
    tabs[coin.category].push({
      symbol: coin.symbol,
      name: coin.name,
      price: formatUnitPrice(coin.price),
      change24h: text,
      isPositive,
      color: coin.color,
      badgeText: coin.badgeText || coin.symbol.slice(0, 1).toUpperCase(),
    });
  }

  return {
    Swap: tabs.Swap.length ? tabs.Swap : WATCHLIST_DATA.Swap,
    Perps: tabs.Perps.length ? tabs.Perps : WATCHLIST_DATA.Perps,
    Memes: tabs.Memes.length ? tabs.Memes : WATCHLIST_DATA.Memes,
    Stocks: tabs.Stocks.length ? tabs.Stocks : WATCHLIST_DATA.Stocks,
  };
}

function normalizeCoinRow(row: Record<string, unknown>): MarketCoin {
  const rawCategory = String(row.category || 'Core');
  const category: MarketCoin['category'] =
    rawCategory === 'Swap' ||
    rawCategory === 'Perps' ||
    rawCategory === 'Memes' ||
    rawCategory === 'Stocks'
      ? rawCategory
      : 'Core';

  return {
    symbol: String(row.symbol),
    name: String(row.name || row.symbol),
    category,
    price: Number(row.price ?? 0),
    change24h: Number(row.change_24h ?? 0),
    color: String(row.color || '#374151'),
    badgeText: String(row.badge_text || String(row.symbol || '').slice(0, 1).toUpperCase()),
    showInWatchlist: Boolean(row.show_in_watchlist),
    sortOrder: Number(row.sort_order ?? 100),
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

export function normalizeRealtimeCoinRow(row: Record<string, unknown>): MarketCoin {
  return normalizeCoinRow(row);
}

async function fetchBinanceLiveQuotes(
  extraSymbols: string[] = []
): Promise<Record<string, MarketQuote>> {
  const quotes: Record<string, MarketQuote> = {};
  try {
    const pairMap = await getValidBinancePairMap(extraSymbols);
    const pairToAsset = new Map<string, string>();
    for (const [asset, pair] of Object.entries(pairMap)) {
      pairToAsset.set(pair, asset);
    }

    const symbols = JSON.stringify(Array.from(pairToAsset.keys()));
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const resp = await fetch(
      `https://api.binance.com/api/v3/ticker/24hr?symbols=${encodeURIComponent(symbols)}`,
      { signal: controller.signal }
    );
    clearTimeout(timer);

    if (resp.ok) {
      const data = (await resp.json()) as Array<{
        symbol: string;
        lastPrice: string;
        priceChangePercent: string;
      }>;
      for (const item of data) {
        const asset = pairToAsset.get(item.symbol);
        if (asset) {
          const price = parseFloat(item.lastPrice);
          const change24h = parseFloat(item.priceChangePercent);
          if (Number.isFinite(price) && price > 0) {
            quotes[asset] = {
              price,
              change24h: Number.isFinite(change24h) ? change24h : 0,
            };
          }
        }
      }
    }
  } catch {
    // Graceful fallback when offline or rate-limited
  }
  return quotes;
}

/**
 * Subscribe to real-time Binance 24h ticker updates via WebSocket with throttled batching
 * (flushed every 1s) and automatic reconnect + REST polling fallback.
 */
export function subscribeBinanceLivePrices(
  extraSymbols: string[],
  onBatchUpdate: (quotes: Record<string, MarketQuote>, updatedAt: string) => void
): () => void {
  let closed = false;
  let ws: WebSocket | null = null;
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  let flushTimer: ReturnType<typeof setInterval> | null = null;
  let fallbackPollTimer: ReturnType<typeof setInterval> | null = null;
  let reconnectAttempts = 0;
  let pending: Record<string, MarketQuote> = {};

  const stopFallbackPoll = () => {
    if (fallbackPollTimer) {
      clearInterval(fallbackPollTimer);
      fallbackPollTimer = null;
    }
  };

  const startFallbackPoll = () => {
    if (fallbackPollTimer || closed) return;
    fallbackPollTimer = setInterval(async () => {
      if (closed) return;
      const quotes = await fetchBinanceLiveQuotes(extraSymbols);
      if (!closed && Object.keys(quotes).length > 0) {
        onBatchUpdate(quotes, new Date().toISOString());
      }
    }, 10000);
  };

  const flushPending = () => {
    if (closed) return;
    const keys = Object.keys(pending);
    if (keys.length === 0) return;
    const batch = pending;
    pending = {};
    onBatchUpdate(batch, new Date().toISOString());
  };

  flushTimer = setInterval(flushPending, 1000);

  const connect = async () => {
    if (closed) return;
    const pairMap = await getValidBinancePairMap(extraSymbols);
    if (closed) return;

    const pairToAsset = new Map<string, string>();
    for (const [asset, pair] of Object.entries(pairMap)) {
      pairToAsset.set(pair, asset);
    }

    const streams = Array.from(pairToAsset.keys())
      .map((pair) => `${pair.toLowerCase()}@ticker`)
      .join('/');

    if (!streams) return;

    if (typeof WebSocket === 'undefined') {
      startFallbackPoll();
      return;
    }

    try {
      ws = new WebSocket(`wss://stream.binance.com:9443/stream?streams=${streams}`);
    } catch {
      startFallbackPoll();
      return;
    }

    ws.onopen = () => {
      reconnectAttempts = 0;
      stopFallbackPoll();
    };

    ws.onmessage = (event) => {
      if (closed) return;
      try {
        const msg = JSON.parse(String(event.data)) as {
          data?: { s?: string; c?: string; P?: string };
        };
        const ticker = msg?.data;
        if (!ticker?.s || !ticker?.c) return;
        const asset = pairToAsset.get(ticker.s);
        if (!asset) return;
        const price = parseFloat(ticker.c);
        const change24h = parseFloat(ticker.P ?? '0');
        if (Number.isFinite(price) && price > 0) {
          pending[asset] = {
            price,
            change24h: Number.isFinite(change24h) ? change24h : 0,
          };
        }
      } catch {
        // Ignore malformed ticks
      }
    };

    ws.onerror = () => {
      startFallbackPoll();
    };

    ws.onclose = () => {
      if (closed) return;
      startFallbackPoll();
      const delay = Math.min(30000, 1500 * Math.pow(2, reconnectAttempts));
      reconnectAttempts += 1;
      reconnectTimer = setTimeout(() => {
        if (!closed) connect();
      }, delay);
    };
  };

  connect();

  return () => {
    closed = true;
    if (reconnectTimer) clearTimeout(reconnectTimer);
    if (flushTimer) clearInterval(flushTimer);
    stopFallbackPoll();
    if (ws) {
      ws.onopen = null;
      ws.onmessage = null;
      ws.onerror = null;
      ws.onclose = null;
      try {
        ws.close();
      } catch {
        // Ignore close errors
      }
    }
  };
}

/**
 * Hybrid live snapshot used on app open and every refresh:
 * 1. Baseline fallback prices
 * 2. Supabase `public.coin_prices` (all coins + metadata)
 * 3. Binance real-time 24h ticker API overrides supported crypto pairs on every refresh
 *
 * Manual updates pushed from Supabase via Realtime are applied directly in AppStateContext
 * so they appear immediately without waiting for the next refresh.
 */
export async function fetchMarketSnapshot(): Promise<MarketSnapshot> {
  const prices: Record<string, MarketQuote> = { ...FALLBACK_PRICES };
  let coins: MarketCoin[] = [];
  let lastUpdatedAt: string | null = null;

  const supabasePromise = supabaseClient
    ? supabaseClient
        .from('coin_prices')
        .select(
          'symbol, name, category, price, change_24h, color, badge_text, show_in_watchlist, sort_order, updated_at'
        )
        .order('sort_order', { ascending: true })
    : Promise.resolve({ data: null, error: null });

  const [supabaseRes, binanceQuotes] = await Promise.all([
    supabasePromise,
    fetchBinanceLiveQuotes(),
  ]);

  if (!supabaseRes.error && Array.isArray(supabaseRes.data)) {
    coins = supabaseRes.data.map((row) => {
      const coin = normalizeCoinRow(row as Record<string, unknown>);
      prices[coin.symbol] = {
        price: coin.price,
        change24h: coin.change24h,
      };
      if (coin.updatedAt && (!lastUpdatedAt || coin.updatedAt > lastUpdatedAt)) {
        lastUpdatedAt = coin.updatedAt;
      }
      return coin;
    });
  }

  // Apply Binance real-time quotes on refresh for supported crypto pairs
  for (const [symbol, quote] of Object.entries(binanceQuotes)) {
    prices[symbol] = quote;
    const existing = coins.find((c) => c.symbol === symbol);
    if (existing) {
      existing.price = quote.price;
      existing.change24h = quote.change24h;
    }
  }

  const watchlistByTab = buildWatchlistByTab(coins);
  return { prices, coins, watchlistByTab, lastUpdatedAt };
}

export async function fetchLivePrices(): Promise<Record<string, MarketQuote>> {
  const snapshot = await fetchMarketSnapshot();
  return snapshot.prices;
}
