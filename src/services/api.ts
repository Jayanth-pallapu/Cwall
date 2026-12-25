import {
  fetchLivePrices,
  fetchMarketSnapshot,
  formatChange24h,
  formatUnitPrice,
  formatUsdValue,
  MarketCoin,
  MarketQuote,
} from './markets';
import { supabaseClient } from './supabase';

export interface SupportAttachment {
  path: string;
  url: string;
  width?: number;
  height?: number;
  mime_type?: string;
}

export interface SupportMessageRecord {
  id: string;
  user_id: number;
  sender_role: 'user' | 'agent';
  body: string;
  attachments: SupportAttachment[];
  created_at: string;
}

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

function requireSupabase() {
  if (!supabaseClient) {
    throw new Error('Missing EXPO_PUBLIC_SUPABASE_URL or EXPO_PUBLIC_SUPABASE_ANON_KEY');
  }
  return supabaseClient;
}

export function buildPortfolioFromBalances(
  balances: Array<{ asset_symbol: string; available: number | string | null; locked: number | string | null }>,
  prices: Record<string, MarketQuote>,
  coins: MarketCoin[] = []
) {
  let totalBalanceUsd = 0;
  const coinMap = new Map(coins.map((c) => [c.symbol, c]));

  const assets = (balances || []).map((row) => {
    const symbol = row.asset_symbol;
    const avail = Number(row.available || 0);
    const quote = prices[symbol] || { price: 1, change24h: 0 };
    const usdVal = avail * quote.price;
    totalBalanceUsd += usdVal;

    const coin = coinMap.get(symbol);
    const meta = ASSET_META[symbol] || {
      name: coin?.name || symbol,
      color: coin?.color || '#374151',
    };
    const { text: change24h, isPositive } = formatChange24h(quote.change24h);
    return {
      symbol,
      name: coin?.name || meta.name,
      color: coin?.color || meta.color,
      available: avail,
      locked: Number(row.locked || 0),
      unitPrice: formatUnitPrice(quote.price),
      balance: `${avail < 0.00001 && avail > 0 ? '<0.000001' : avail.toLocaleString('en-US', { maximumFractionDigits: 8 })} ${symbol}`,
      usdValue: formatUsdValue(usdVal),
      change24h,
      isPositive,
    };
  });

  return { totalBalanceUsd, assets };
}

export const api = {
  getWalletSummary: async (uid: string) => {
    const supabase = requireSupabase();
    const numUid = Number(uid);

    const [{ data: balances, error }, snapshot] = await Promise.all([
      supabase.from('wallet_balances').select('asset_symbol, available, locked').eq('user_id', numUid),
      fetchMarketSnapshot(),
    ]);

    if (error) throw new Error(error.message);

    const { totalBalanceUsd, assets } = buildPortfolioFromBalances(
      balances || [],
      snapshot.prices,
      snapshot.coins
    );

    return { ok: true, totalBalanceUsd, assets, market: snapshot };
  },

  sendTransfer: async (payload: { uid: string; recipient: string; asset: string; amount: number }) => {
    const supabase = requireSupabase();
    const numAmount = Number(payload.amount);
    if (!payload.recipient || !numAmount || numAmount <= 0) {
      throw new Error('Valid recipient and positive amount required');
    }

    const { data, error } = await supabase.rpc('rpc_execute_transfer', {
      p_sender_uid: Number(payload.uid),
      p_recipient: String(payload.recipient),
      p_asset: String(payload.asset || 'USDT'),
      p_amount: numAmount,
      p_idempotency_key: `${payload.uid}-${Date.now()}`,
    });

    if (error) throw new Error(error.message);
    return { ok: true, result: data };
  },

  creditDeposit: async (payload: { uid: string; asset: string; amount: number; category?: string }) => {
    const supabase = requireSupabase();
    const numAmount = Number(payload.amount);
    if (!numAmount || numAmount <= 0) {
      throw new Error('Positive amount required');
    }

    const { data, error } = await supabase.rpc('rpc_credit_deposit', {
      p_uid: Number(payload.uid),
      p_asset: String(payload.asset || 'USDT'),
      p_amount: numAmount,
      p_category: String(payload.category || 'Transfer'),
    });

    if (error) throw new Error(error.message);
    return { ok: true, result: data };
  },

  getTransactions: async (uid: string, category?: string) => {
    const supabase = requireSupabase();
    let query = supabase
      .from('ledger_entries')
      .select('id, category, direction, title, subtitle, status, created_at')
      .eq('user_id', Number(uid))
      .order('created_at', { ascending: false })
      .limit(50);

    if (category) {
      query = query.eq('category', category);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);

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

    return { ok: true, transactions };
  },

  executeSwap: async (payload: { uid: string; payAsset: string; receiveAsset: string; payAmount: number }) => {
    const supabase = requireSupabase();
    const numPay = Number(payload.payAmount);
    if (!numPay || numPay <= 0) {
      throw new Error('Positive payAmount required');
    }

    const prices = await fetchLivePrices();
    const payPrice = prices[payload.payAsset]?.price || 1;
    const recvPrice = prices[payload.receiveAsset]?.price || 1;
    const recvAmount = (numPay * payPrice) / recvPrice;

    const { error } = await supabase.rpc('rpc_execute_swap', {
      p_uid: Number(payload.uid),
      p_pay_asset: String(payload.payAsset),
      p_recv_asset: String(payload.receiveAsset),
      p_pay_amount: numPay,
      p_recv_amount: recvAmount,
    });

    if (error) throw new Error(error.message);
    return { ok: true, receiveAmount: recvAmount };
  },

  getPerpsPositions: async (uid: string) => {
    const supabase = requireSupabase();
    const { data, error } = await supabase
      .from('perps_positions')
      .select('*')
      .eq('user_id', Number(uid))
      .eq('status', 'open')
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return { ok: true, positions: data || [] };
  },

  placePerpsOrder: async (payload: {
    uid: string;
    symbol: string;
    side: 'long' | 'short';
    amountUsdt: number;
    leverage: number;
  }) => {
    const supabase = requireSupabase();
    const numUsdt = Number(payload.amountUsdt);
    if (!numUsdt || numUsdt <= 0) {
      throw new Error('Positive amountUsdt required');
    }

    const prices = await fetchLivePrices();
    const baseAsset = payload.symbol.replace(/USDT$/i, '');
    const entryPrice = prices[baseAsset]?.price || 45224.6;

    const { data, error } = await supabase.rpc('rpc_place_perps_order', {
      p_uid: Number(payload.uid),
      p_symbol: payload.symbol,
      p_side: payload.side,
      p_amount_usdt: numUsdt,
      p_leverage: Number(payload.leverage || 1),
      p_entry_price: entryPrice,
    });

    if (error) throw new Error(error.message);
    return { ok: true, position: data };
  },

  placeSpotOrder: async (payload: {
    uid: string;
    marketType: 'Stocks' | 'Memes';
    symbol: string;
    side: 'Buy' | 'Sell';
    payAsset: string;
    payAmount: number;
  }) => {
    const supabase = requireSupabase();
    const numPay = Number(payload.payAmount);
    if (!numPay || numPay <= 0) {
      throw new Error('Positive payAmount required');
    }

    const prices = await fetchLivePrices();
    const unitPrice = prices[payload.symbol]?.price || 1;

    const { data, error } = await supabase.rpc('rpc_place_spot_order', {
      p_uid: Number(payload.uid),
      p_market_type: payload.marketType,
      p_symbol: payload.symbol,
      p_side: payload.side,
      p_pay_asset: payload.payAsset,
      p_pay_amount: numPay,
      p_price: unitPrice,
    });

    if (error) throw new Error(error.message);
    return { ok: true, order: data };
  },

  getMarkets: async () => {
    const prices = await fetchLivePrices();
    return { ok: true, prices };
  },

  getProfile: async (uid: string) => {
    const supabase = requireSupabase();
    const numUid = Number(uid);
    const [{ data: user, error: uErr }, { data: addresses }, { data: apps }] = await Promise.all([
      supabase.from('users').select('*').eq('id', numUid).single(),
      supabase.from('address_book').select('*').eq('user_id', numUid),
      supabase.from('miniapp_oauth_grants').select('*').eq('user_id', numUid),
    ]);

    if (uErr) throw new Error(uErr.message);
    return {
      ok: true,
      user,
      addressBook: addresses || [],
      authorizedApps: apps || [],
    };
  },

  updateProfile: async (payload: Record<string, unknown>) => {
    const supabase = requireSupabase();
    const authorizeApp = payload.authorizeApp as { appId?: string; appName?: string } | undefined;

    const { error } = await supabase.rpc('rpc_update_profile', {
      p_uid: Number(payload.uid || 37368829),
      p_local_currency: (payload.localCurrency as string) ?? null,
      p_language: (payload.language as string) ?? null,
      p_appearance: (payload.appearance as string) ?? null,
      p_haptic_enabled: typeof payload.hapticEnabled === 'boolean' ? payload.hapticEnabled : null,
      p_app_id: authorizeApp?.appId ?? null,
      p_app_name: authorizeApp?.appName ?? null,
    });

    if (error) throw new Error(error.message);
    return { ok: true };
  },

  getSupportMessages: async (uid: string) => {
    const supabase = requireSupabase();
    const { data, error } = await supabase
      .from('support_messages')
      .select('id, user_id, sender_role, body, attachments, created_at')
      .eq('user_id', Number(uid))
      .order('created_at', { ascending: true })
      .limit(100);

    if (error) throw new Error(error.message);
    const messages: SupportMessageRecord[] = (data || []).map((row) => ({
      id: row.id,
      user_id: Number(row.user_id),
      sender_role: row.sender_role === 'agent' ? 'agent' : 'user',
      body: row.body || '',
      attachments: Array.isArray(row.attachments) ? (row.attachments as SupportAttachment[]) : [],
      created_at: row.created_at,
    }));

    return { ok: true, messages };
  },

  uploadSupportImage: async (
    uid: string,
    file: { uri: string; mimeType?: string | null; fileName?: string | null; width?: number; height?: number },
    index = 0
  ): Promise<SupportAttachment> => {
    const supabase = requireSupabase();
    const mimeType = file.mimeType || 'image/jpeg';
    const ext = mimeType.includes('png')
      ? 'png'
      : mimeType.includes('webp')
        ? 'webp'
        : mimeType.includes('heic')
          ? 'heic'
          : 'jpg';
    const path = `${uid}/${Date.now()}-${index}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

    const response = await fetch(file.uri);
    const buffer = await response.arrayBuffer();

    const { error } = await supabase.storage
      .from('support-attachments')
      .upload(path, buffer, {
        contentType: mimeType,
        upsert: false,
      });

    if (error) throw new Error(error.message);

    const { data: pub } = supabase.storage.from('support-attachments').getPublicUrl(path);
    return {
      path,
      url: pub.publicUrl,
      width: file.width,
      height: file.height,
      mime_type: mimeType,
    };
  },

  sendSupportMessage: async (payload: {
    uid: string;
    body: string;
    attachments: SupportAttachment[];
  }) => {
    const supabase = requireSupabase();
    const { data, error } = await supabase.rpc('rpc_create_support_message', {
      p_uid: Number(payload.uid),
      p_body: payload.body,
      p_attachments: payload.attachments,
    });

    if (error) throw new Error(error.message);
    return { ok: true, message: data as SupportMessageRecord };
  },
};
