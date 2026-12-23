import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getSupabaseAdmin, handlePreflight } from '../_lib/supabase';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (handlePreflight(req, res)) return;
  const supabase = getSupabaseAdmin();

  try {
    if (req.method === 'GET') {
      const uid = Number(req.query.uid || 37368829);
      const { data, error } = await supabase
        .from('perps_positions')
        .select('*')
        .eq('user_id', uid)
        .eq('status', 'open')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return res.status(200).json({ ok: true, positions: data || [] });
    }

    if (req.method === 'POST') {
      const { uid = 37368829, symbol = 'BTCUSDT', side = 'long', amountUsdt, leverage = 1, entryPrice = 45224.6 } = req.body || {};
      const numUsdt = Number(amountUsdt);
      if (!numUsdt || numUsdt <= 0) {
        return res.status(400).json({ ok: false, error: 'Positive amountUsdt required' });
      }

      const { data: bal } = await supabase
        .from('wallet_balances')
        .select('available')
        .eq('user_id', Number(uid))
        .eq('asset_symbol', 'USDT')
        .single();

      const avail = Number(bal?.available || 0);
      if (avail < numUsdt) {
        return res.status(400).json({ ok: false, error: 'Insufficient USDT margin balance' });
      }

      await supabase
        .from('wallet_balances')
        .update({ available: avail - numUsdt, updated_at: new Date().toISOString() })
        .eq('user_id', Number(uid))
        .eq('asset_symbol', 'USDT');

      const { data: pos, error } = await supabase
        .from('perps_positions')
        .insert({
          user_id: Number(uid),
          symbol,
          side,
          leverage: Number(leverage),
          size_usdt: numUsdt * Number(leverage),
          entry_price: Number(entryPrice),
          margin_used: numUsdt,
        })
        .select()
        .single();

      if (error) throw error;

      await supabase.from('ledger_entries').insert({
        user_id: Number(uid),
        asset_symbol: 'USDT',
        delta_available: -numUsdt,
        category: 'Finances',
        direction: 'Send',
        title: `Perps ${side.toUpperCase()}`,
        subtitle: `Open ${symbol} ${numUsdt} USDT (${leverage}x) Succeeded`,
        status: 'Succeeded',
      });

      return res.status(200).json({ ok: true, position: pos });
    }

    res.status(405).json({ ok: false, error: 'Method not allowed' });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Perps operation failed';
    res.status(500).json({ ok: false, error: message });
  }
}
