import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getSupabaseAdmin, handlePreflight } from './_lib/supabase';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (handlePreflight(req, res)) return;

  try {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from('users').select('id').limit(1);
    if (error) throw error;

    res.status(200).json({ ok: true, database: 'connected', timestamp: new Date().toISOString() });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    res.status(500).json({ ok: false, error: message });
  }
}
