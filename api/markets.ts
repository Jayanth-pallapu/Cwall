import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handlePreflight } from './_lib/supabase';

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
};

const FALLBACK_PRICES: Record<string, { price: number; change24h: number }> = {
  USDT: { price: 0.9998, change24h: 0.03 },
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
  NVDAx: { price: 134.68, change24h: -6.46 },
  PUMPFUN: { price: 0.00256, change24h: -5.12 },
};

export async function fetchLivePrices(): Promise<Record<string, { price: number; change24h: number }>> {
  const prices = { ...FALLBACK_PRICES };
  try {
    const symbols = JSON.stringify(Object.values(BINANCE_PAIRS));
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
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
        const asset = Object.keys(BINANCE_PAIRS).find((k) => BINANCE_PAIRS[k] === item.symbol);
        if (asset) {
          prices[asset] = {
            price: parseFloat(item.lastPrice),
            change24h: parseFloat(item.priceChangePercent),
          };
        }
      }
    }
  } catch {
    // Graceful fallback to baseline prices
  }
  return prices;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (handlePreflight(req, res)) return;
  const prices = await fetchLivePrices();
  res.status(200).json({ ok: true, prices, updatedAt: new Date().toISOString() });
}
