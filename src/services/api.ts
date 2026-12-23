import { Platform } from 'react-native';

const getBaseUrl = () => {
  if (process.env.EXPO_PUBLIC_API_BASE_URL) {
    return process.env.EXPO_PUBLIC_API_BASE_URL.replace(/\/$/, '');
  }
  if (Platform.OS === 'web') {
    return '';
  }
  return 'http://localhost:3000';
};

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${getBaseUrl()}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
    ...options,
  });
  const json = await res.json();
  if (!res.ok || json.ok === false) {
    throw new Error(json.error || `Request failed: ${res.status}`);
  }
  return json as T;
}

export const api = {
  getWalletSummary: (uid: string) =>
    request<{ ok: boolean; totalBalanceUsd: number; assets: any[] }>(`/api/wallet/summary?uid=${uid}`),

  sendTransfer: (payload: { uid: string; recipient: string; asset: string; amount: number }) =>
    request<{ ok: boolean; result: any }>('/api/wallet/send', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  creditDeposit: (payload: { uid: string; asset: string; amount: number; category?: string }) =>
    request<{ ok: boolean; result: any }>('/api/wallet/deposit', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getTransactions: (uid: string, category?: string) =>
    request<{ ok: boolean; transactions: any[] }>(
      `/api/transactions?uid=${uid}${category ? `&category=${encodeURIComponent(category)}` : ''}`
    ),

  executeSwap: (payload: { uid: string; payAsset: string; receiveAsset: string; payAmount: number }) =>
    request<{ ok: boolean; receiveAmount: number }>('/api/trade/swap', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getPerpsPositions: (uid: string) =>
    request<{ ok: boolean; positions: any[] }>(`/api/trade/perps?uid=${uid}`),

  placePerpsOrder: (payload: {
    uid: string;
    symbol: string;
    side: 'long' | 'short';
    amountUsdt: number;
    leverage: number;
  }) =>
    request<{ ok: boolean; position: any }>('/api/trade/perps', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  placeSpotOrder: (payload: {
    uid: string;
    marketType: 'Stocks' | 'Memes';
    symbol: string;
    side: 'Buy' | 'Sell';
    payAsset: string;
    payAmount: number;
  }) =>
    request<{ ok: boolean; order: any }>('/api/trade/spot', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getMarkets: () => request<{ ok: boolean; prices: Record<string, { price: number; change24h: number }> }>('/api/markets'),

  getProfile: (uid: string) =>
    request<{ ok: boolean; user: any; addressBook: any[]; authorizedApps: any[] }>(`/api/me/profile?uid=${uid}`),

  updateProfile: (payload: Record<string, unknown>) =>
    request<{ ok: boolean }>('/api/me/profile', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
};
