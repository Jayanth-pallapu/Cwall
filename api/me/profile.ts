import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getSupabaseAdmin, handlePreflight } from '../_lib/supabase';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (handlePreflight(req, res)) return;
  const supabase = getSupabaseAdmin();

  try {
    if (req.method === 'GET') {
      const uid = Number(req.query.uid || 37368829);
      const [{ data: user, error: uErr }, { data: addresses }, { data: apps }] = await Promise.all([
        supabase.from('users').select('*').eq('id', uid).single(),
        supabase.from('address_book').select('*').eq('user_id', uid),
        supabase.from('miniapp_oauth_grants').select('*').eq('user_id', uid),
      ]);
      if (uErr) throw uErr;
      return res.status(200).json({
        ok: true,
        user,
        addressBook: addresses || [],
        authorizedApps: apps || [],
      });
    }

    if (req.method === 'PATCH') {
      const { uid = 37368829, localCurrency, language, appearance, hapticEnabled, authorizeApp } = req.body || {};

      const updates: Record<string, unknown> = {};
      if (localCurrency !== undefined) updates.local_currency = localCurrency;
      if (language !== undefined) updates.language = language;
      if (appearance !== undefined) updates.appearance = appearance;
      if (hapticEnabled !== undefined) updates.haptic_enabled = hapticEnabled;

      if (Object.keys(updates).length > 0) {
        const { error } = await supabase.from('users').update(updates).eq('id', Number(uid));
        if (error) throw error;
      }

      if (authorizeApp?.appId) {
        await supabase.from('miniapp_oauth_grants').upsert(
          {
            user_id: Number(uid),
            app_id: authorizeApp.appId,
            app_name: authorizeApp.appName,
          },
          { onConflict: 'user_id,app_id' }
        );
      }

      return res.status(200).json({ ok: true });
    }

    res.status(405).json({ ok: false, error: 'Method not allowed' });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Profile update failed';
    res.status(500).json({ ok: false, error: message });
  }
}
