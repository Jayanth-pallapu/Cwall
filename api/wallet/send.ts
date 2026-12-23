import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getSupabaseAdmin, handlePreflight } from '../_lib/supabase';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (handlePreflight(req, res)) return;
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Method not allowed' });

  try {
    const { uid = 37368829, recipient, asset = 'USDT', amount } = req.body || {};
    const numAmount = Number(amount);

    if (!recipient || !numAmount || numAmount <= 0) {
      return res.status(400).json({ ok: false, error: 'Valid recipient and positive amount required' });
    }

    const idempotencyKey = (req.headers['idempotency-key'] as string) || `${uid}-${Date.now()}`;
    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase.rpc('rpc_execute_transfer', {
      p_sender_uid: Number(uid),
      p_recipient: String(recipient),
      p_asset: String(asset),
      p_amount: numAmount,
      p_idempotency_key: idempotencyKey,
    });

    if (error) return res.status(400).json({ ok: false, error: error.message });
    res.status(200).json({ ok: true, result: data });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Transfer failed';
    res.status(500).json({ ok: false, error: message });
  }
}
