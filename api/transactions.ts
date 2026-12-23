import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getSupabaseAdmin, handlePreflight } from './_lib/supabase';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (handlePreflight(req, res)) return;

  try {
    const uid = Number(req.query.uid || 37368829);
    const category = req.query.category as string | undefined;
    const supabase = getSupabaseAdmin();

    let query = supabase
      .from('ledger_entries')
      .select('id, category, direction, title, subtitle, status, created_at')
      .eq('user_id', uid)
      .order('created_at', { ascending: false })
      .limit(50);

    if (category) {
      query = query.eq('category', category);
    }

    const { data, error } = await query;
    if (error) throw error;

    const transactions = (data || []).map((row) => {
      const d = new Date(row.created_at);
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      return {
        id: row.id,
        category: row.category,
        direction: row.direction,
        title: row.title,
        subtitle: row.subtitle,
        date: `${mm}-${dd}`,
      };
    });

    res.status(200).json({ ok: true, transactions });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to load transactions';
    res.status(500).json({ ok: false, error: message });
  }
}
