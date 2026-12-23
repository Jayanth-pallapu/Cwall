import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getSupabaseAdmin, handlePreflight } from '../_lib/supabase';
import { fetchLivePrices } from '../markets';

const ASSET_META: Record<string, { name: string; color: string }> = {
  USDT: { name: 'Tether', color: '#26A17B' },
  DOGE: { name: 'Dogecoin', color: '#C2A633' },
  SOL: { name: 'Solana', color: '#141414' },
  ETH: { name: 'Ethereum', color: '#627EEA' },
  BNB: { name: 'BNB', color: '#F3BA2F' },
  TRX: { name: 'TRON', color: '#EF0027' },
  BTC: { name: 'Bitcoin', color: '#F7931A' },
  USDC: { name: 'USD Coin', color: '#2775CA' },
  NVDAx: { name: 'NVIDIA xStock', color: '#76B900' },
  PUMPFUN: { name: 'PumpFun', color: '#10B981' },
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (handlePreflight(req, res)) return;

  try {
    const uid = Number(req.query.uid || 37368829);
    const supabase = getSupabaseAdmin();

    const [{ data: balances, error: balErr }, prices] = await Promise.all([
      supabase.from('wallet_balances').select('asset_symbol, available, locked').eq('user_id', uid),
      fetchLivePrices(),
    ]);

    if (balErr) throw balErr;

    let totalUsd = 0;
    const assets = (balances || []).map((row) => {
      const symbol = row.asset_symbol;
      const avail = Number(row.available || 0);
      const quote = prices[symbol] || { price: 1, change24h: 0 };
      const usdVal = avail * quote.price;
      totalUsd += usdVal;

      const meta = ASSET_META[symbol] || { name: symbol, color: '#374151' };
      return {
        symbol,
        name: meta.name,
        color: meta.color,
        available: avail,
        locked: Number(row.locked || 0),
        unitPrice: `$${quote.price < 1 ? quote.price.toFixed(4) : quote.price.toLocaleString('en-US', { maximumFractionDigits: 2 })}`,
        balance: `${avail < 0.00001 && avail > 0 ? '<0.000001' : avail} ${symbol}`,
        usdValue: `$${usdVal < 0.01 && usdVal > 0 ? '0.01' : usdVal.toFixed(2)}`,
        change24h: `${quote.change24h >= 0 ? '+' : ''}${quote.change24h.toFixed(2)}%`,
        isPositive: quote.change24h >= 0,
      };
    });

    res.status(200).json({
      ok: true,
      uid,
      totalBalanceUsd: totalUsd,
      assets,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to load wallet summary';
    res.status(500).json({ ok: false, error: message });
  }
}
