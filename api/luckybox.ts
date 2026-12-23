import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getSupabaseAdmin, handlePreflight } from './_lib/supabase';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (handlePreflight(req, res)) return;
  const supabase = getSupabaseAdmin();

  try {
    if (req.method === 'GET') {
      const uid = Number(req.query.uid || 37368829);
      const { data, error } = await supabase
        .from('luckyboxes')
        .select('*')
        .eq('sender_id', uid)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return res.status(200).json({ ok: true, luckyboxes: data || [] });
    }

    if (req.method === 'POST') {
      const { uid = 37368829, asset = 'USDT', amount, claimCount = 1 } = req.body || {};
      const numAmount = Number(amount);
      if (!numAmount || numAmount <= 0) {
        return res.status(400).json({ ok: false, error: 'Positive amount required' });
      }

      const code = `LB-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      const { error: txErr } = await supabase.rpc('rpc_execute_transfer', {
        p_sender_uid: Number(uid),
        p_recipient: `luckybox:${code}`,
        p_asset: String(asset),
        p_amount: numAmount,
        p_idempotency_key: `lb-${code}`,
      });
      if (txErr) return res.status(400).json({ ok: false, error: txErr.message });

      const { data, error } = await supabase
        .from('luckyboxes')
        .insert({
          sender_id: Number(uid),
          asset_symbol: asset,
          total_amount: numAmount,
          remaining_amount: numAmount,
          claim_count: Number(claimCount),
          code,
        })
        .select()
        .single();

      if (error) throw error;
      return res.status(200).json({ ok: true, luckybox: data });
    }

    res.status(405).json({ ok: false, error: 'Method not allowed' });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Luckybox operation failed';
    res.status(500).json({ ok: false, error: message });
  }
}
