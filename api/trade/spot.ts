import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getSupabaseAdmin, handlePreflight } from '../_lib/supabase';
import { fetchLivePrices } from '../markets';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (handlePreflight(req, res)) return;
  const supabase = getSupabaseAdmin();

  try {
    if (req.method === 'GET') {
      const uid = Number(req.query.uid || 37368829);
      const marketType = req.query.marketType as string | undefined;
      let query = supabase
        .from('spot_orders')
        .select('*')
        .eq('user_id', uid)
        .order('created_at', { ascending: false });
      if (marketType) query = query.eq('market_type', marketType);
      const { data, error } = await query;
      if (error) throw error;
      return res.status(200).json({ ok: true, orders: data || [] });
    }

    if (req.method === 'POST') {
      const { uid = 37368829, marketType = 'Memes', symbol = 'PUMPFUN', side = 'Buy', payAsset = 'USDT', payAmount } = req.body || {};
      const numPay = Number(payAmount);
      if (!numPay || numPay <= 0) {
        return res.status(400).json({ ok: false, error: 'Positive payAmount required' });
      }

      const prices = await fetchLivePrices();
      const unitPrice = prices[symbol]?.price || 1;
      const recvAmount = numPay / unitPrice;

      if (side === 'Buy') {
        const { error: swapErr } = await supabase.rpc('rpc_execute_swap', {
          p_uid: Number(uid),
          p_pay_asset: String(payAsset),
          p_recv_asset: String(symbol),
          p_pay_amount: numPay,
          p_recv_amount: recvAmount,
        });
        if (swapErr) return res.status(400).json({ ok: false, error: swapErr.message });
      }

      const { data: order, error } = await supabase
        .from('spot_orders')
        .insert({
          user_id: Number(uid),
          market_type: marketType,
          symbol,
          side,
          pay_asset: payAsset,
          pay_amount: numPay,
          receive_amount: recvAmount,
          price: unitPrice,
        })
        .select()
        .single();

      if (error) throw error;
      return res.status(200).json({ ok: true, order });
    }

    res.status(405).json({ ok: false, error: 'Method not allowed' });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Spot order failed';
    res.status(500).json({ ok: false, error: message });
  }
}
