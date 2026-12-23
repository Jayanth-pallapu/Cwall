import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getSupabaseAdmin, handlePreflight } from '../_lib/supabase';
import { fetchLivePrices } from '../markets';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (handlePreflight(req, res)) return;
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Method not allowed' });

  try {
    const { uid = 37368829, payAsset = 'USDT', receiveAsset = 'SOL', payAmount } = req.body || {};
    const numPay = Number(payAmount);
    if (!numPay || numPay <= 0) {
      return res.status(400).json({ ok: false, error: 'Positive payAmount required' });
    }

    const prices = await fetchLivePrices();
    const payPrice = prices[payAsset]?.price || 1;
    const recvPrice = prices[receiveAsset]?.price || 1;
    const recvAmount = (numPay * payPrice) / recvPrice;

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.rpc('rpc_execute_swap', {
      p_uid: Number(uid),
      p_pay_asset: String(payAsset),
      p_recv_asset: String(receiveAsset),
      p_pay_amount: numPay,
      p_recv_amount: recvAmount,
    });

    if (error) return res.status(400).json({ ok: false, error: error.message });
    res.status(200).json({ ok: true, result: data, receiveAmount: recvAmount });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Swap failed';
    res.status(500).json({ ok: false, error: message });
  }
}
