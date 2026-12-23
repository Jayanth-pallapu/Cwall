import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getSupabaseAdmin, handlePreflight } from '../_lib/supabase';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (handlePreflight(req, res)) return;
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Method not allowed' });

  try {
    const { uid = 37368829, asset = 'USDT', amount, category = 'Transfer' } = req.body || {};
    const numAmount = Number(amount);
    if (!numAmount || numAmount <= 0) {
      return res.status(400).json({ ok: false, error: 'Positive amount required' });
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.rpc('rpc_credit_deposit', {
      p_uid: Number(uid),
      p_asset: String(asset),
      p_amount: numAmount,
      p_category: String(category),
    });

    if (error) return res.status(400).json({ ok: false, error: error.message });
    res.status(200).json({ ok: true, result: data });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Deposit failed';
    res.status(500).json({ ok: false, error: message });
  }
}
