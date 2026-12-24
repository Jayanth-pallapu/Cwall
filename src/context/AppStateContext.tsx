import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import * as Haptics from 'expo-haptics';
import {
  AddressBookEntry,
  PORTFOLIO_ASSETS,
  PortfolioAsset,
  TRANSACTIONS_LIST,
  TransactionItem,
} from '../data/mockData';
import { api } from '../services/api';
import { supabaseClient } from '../services/supabase';

export interface AccountProfile {
  uid: string;
  nickname: string;
  email: string;
  verified: boolean;
}

interface OAuthRequest {
  appId: string;
  appName: string;
  publisher: string;
  iconBg: string;
  iconFg: string;
  iconLabel: string;
}

interface AppStateContextValue {
  balanceHidden: boolean;
  toggleBalanceHidden: () => void;
  totalBalanceUsd: number;
  portfolioAssets: PortfolioAsset[];
  transactions: TransactionItem[];
  perpsPositions: any[];
  backendLive: boolean;

  refreshBackendData: () => Promise<void>;
  executeSend: (recipient: string, asset: string, amount: number) => Promise<void>;
  executeDeposit: (asset: string, amount: number) => Promise<void>;
  executeSwap: (payAsset: string, receiveAsset: string, payAmount: number) => Promise<number>;
  executePerpsOrder: (symbol: string, side: 'long' | 'short', amountUsdt: number, leverage?: number) => Promise<void>;
  executeSpotOrder: (marketType: 'Stocks' | 'Memes', symbol: string, side: 'Buy' | 'Sell', payAsset: string, payAmount: number) => Promise<void>;

  localCurrency: string;
  setLocalCurrency: (code: string) => void;
  language: string;
  setLanguage: (code: string) => void;
  appearance: 'System' | 'Light' | 'Dark';
  setAppearance: (mode: 'System' | 'Light' | 'Dark') => void;
  hapticEnabled: boolean;
  setHapticEnabled: (val: boolean) => void;
  triggerHaptic: (style?: Haptics.ImpactFeedbackStyle) => void;

  tradeSubTab: 'Perps' | 'Swap' | 'Stocks' | 'Memes';
  setTradeSubTab: (tab: 'Perps' | 'Swap' | 'Stocks' | 'Memes') => void;

  currentAccount: AccountProfile;
  otherAccounts: AccountProfile[];
  switchAccount: (uid: string) => void;

  addressBook: AddressBookEntry[];
  authorizedApps: Record<string, { name: string; limit: number | null }>;
  authorizeApp: (appId: string, name: string) => void;

  oauthPrompt: OAuthRequest | null;
  openOAuthPrompt: (req: OAuthRequest) => void;
  closeOAuthPrompt: () => void;

  fiatCurrency: string;
  setFiatCurrency: (code: string) => void;
  wealthHubDismissed: boolean;
  dismissWealthHub: () => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [balanceHidden, setBalanceHidden] = useState(false);
  const [totalBalanceUsd, setTotalBalanceUsd] = useState(50042.48);
  const [portfolioAssets, setPortfolioAssets] = useState<PortfolioAsset[]>(PORTFOLIO_ASSETS);
  const [transactions, setTransactions] = useState<TransactionItem[]>(TRANSACTIONS_LIST);
  const [perpsPositions, setPerpsPositions] = useState<any[]>([]);
  const [backendLive, setBackendLive] = useState(false);

  const [localCurrency, setLocalCurrencyState] = useState('USD');
  const [language, setLanguageState] = useState('en');
  const [appearance, setAppearanceState] = useState<'System' | 'Light' | 'Dark'>('System');
  const [hapticEnabled, setHapticEnabledState] = useState(true);
  const [tradeSubTab, setTradeSubTab] = useState<'Perps' | 'Swap' | 'Stocks' | 'Memes'>('Swap');
  const [fiatCurrency, setFiatCurrency] = useState('IDR');
  const [wealthHubDismissed, setWealthHubDismissed] = useState(false);
  const [oauthPrompt, setOauthPrompt] = useState<OAuthRequest | null>(null);
  const [authorizedApps, setAuthorizedApps] = useState<Record<string, { name: string; limit: number | null }>>({});

  const [currentAccount, setCurrentAccount] = useState<AccountProfile>({
    uid: '37368829',
    nickname: 'Grimreaper',
    email: 'gri***@gmail.com',
    verified: true,
  });

  const [otherAccounts, setOtherAccounts] = useState<AccountProfile[]>([
    {
      uid: '49201854',
      nickname: 'Mahi',
      email: 'mah***@gmail.com',
      verified: true,
    },
  ]);

  const [addressBook] = useState<AddressBookEntry[]>([
    {
      id: 'ab1',
      label: 'Jaysandy',
      type: 'Standard',
      asset: 'USDT',
      network: 'BEP20',
      address: '0x212f8A9c4E3b1D7f6a09C8B2E4d5A6f7C8e9B012',
      color: '#26A17B',
    },
    {
      id: 'ab2',
      label: 'Bybit (mahi)',
      type: 'Standard',
      asset: 'USDT',
      network: 'BEP20',
      address: '0x70e3D4a8B91c2F5e7012D4a6F8c9E1b2C3d4A567',
      color: '#26A17B',
    },
  ]);

  const refreshBackendData = useCallback(async () => {
    try {
      const [summary, txRes, perpsRes, profileRes] = await Promise.all([
        api.getWalletSummary(currentAccount.uid),
        api.getTransactions(currentAccount.uid),
        api.getPerpsPositions(currentAccount.uid),
        api.getProfile(currentAccount.uid),
      ]);

      setTotalBalanceUsd(summary.totalBalanceUsd);
      if (summary.assets?.length) setPortfolioAssets(summary.assets);
      if (txRes.transactions) setTransactions(txRes.transactions);
      if (perpsRes.positions) setPerpsPositions(perpsRes.positions);
      if (profileRes.user) {
        setLocalCurrencyState(profileRes.user.local_currency || 'USD');
        setLanguageState(profileRes.user.language || 'en');
        setHapticEnabledState(profileRes.user.haptic_enabled ?? true);
      }
      setBackendLive(true);
    } catch {
      // Fallback gracefully to local mock state when backend/env is not yet configured
    }
  }, [currentAccount.uid]);

  useEffect(() => {
    refreshBackendData();
  }, [refreshBackendData]);

  // Supabase Realtime Subscription for live balance & transaction updates
  useEffect(() => {
    if (!supabaseClient) return;
    const channel = supabaseClient
      .channel(`cwallet-uid-${currentAccount.uid}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'wallet_balances', filter: `user_id=eq.${currentAccount.uid}` },
        () => {
          refreshBackendData();
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'ledger_entries', filter: `user_id=eq.${currentAccount.uid}` },
        () => {
          refreshBackendData();
        }
      )
      .subscribe();

    return () => {
      supabaseClient?.removeChannel(channel);
    };
  }, [currentAccount.uid, refreshBackendData]);

  const triggerHaptic = (style = Haptics.ImpactFeedbackStyle.Light) => {
    if (hapticEnabled) {
      Haptics.impactAsync(style).catch(() => {});
    }
  };

  const toggleBalanceHidden = () => {
    triggerHaptic();
    setBalanceHidden((prev) => !prev);
  };

  const switchAccount = (uid: string) => {
    const target = otherAccounts.find((a) => a.uid === uid);
    if (!target) return;
    triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
    setOtherAccounts((prev) => [...prev.filter((a) => a.uid !== uid), currentAccount]);
    setCurrentAccount(target);
  };

  const setLocalCurrency = (code: string) => {
    setLocalCurrencyState(code);
    api.updateProfile({ uid: currentAccount.uid, localCurrency: code }).catch(() => {});
  };

  const setLanguage = (code: string) => {
    setLanguageState(code);
    api.updateProfile({ uid: currentAccount.uid, language: code }).catch(() => {});
  };

  const setAppearance = (mode: 'System' | 'Light' | 'Dark') => {
    setAppearanceState(mode);
    api.updateProfile({ uid: currentAccount.uid, appearance: mode }).catch(() => {});
  };

  const setHapticEnabled = (val: boolean) => {
    setHapticEnabledState(val);
    api.updateProfile({ uid: currentAccount.uid, hapticEnabled: val }).catch(() => {});
  };

  const authorizeApp = (appId: string, name: string) => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
    setAuthorizedApps((prev) => ({
      ...prev,
      [appId]: { name, limit: null },
    }));
    api.updateProfile({ uid: currentAccount.uid, authorizeApp: { appId, appName: name } }).catch(() => {});
  };

  const executeSend = async (recipient: string, asset: string, amount: number) => {
    await api.sendTransfer({ uid: currentAccount.uid, recipient, asset, amount });
    await refreshBackendData();
  };

  const executeDeposit = async (asset: string, amount: number) => {
    await api.creditDeposit({ uid: currentAccount.uid, asset, amount });
    await refreshBackendData();
  };

  const executeSwap = async (payAsset: string, receiveAsset: string, payAmount: number) => {
    const res = await api.executeSwap({ uid: currentAccount.uid, payAsset, receiveAsset, payAmount });
    await refreshBackendData();
    return res.receiveAmount;
  };

  const executePerpsOrder = async (symbol: string, side: 'long' | 'short', amountUsdt: number, leverage = 1) => {
    await api.placePerpsOrder({ uid: currentAccount.uid, symbol, side, amountUsdt, leverage });
    await refreshBackendData();
  };

  const executeSpotOrder = async (
    marketType: 'Stocks' | 'Memes',
    symbol: string,
    side: 'Buy' | 'Sell',
    payAsset: string,
    payAmount: number
  ) => {
    await api.placeSpotOrder({ uid: currentAccount.uid, marketType, symbol, side, payAsset, payAmount });
    await refreshBackendData();
  };

  return (
    <AppStateContext.Provider
      value={{
        balanceHidden,
        toggleBalanceHidden,
        totalBalanceUsd,
        portfolioAssets,
        transactions,
        perpsPositions,
        backendLive,
        refreshBackendData,
        executeSend,
        executeDeposit,
        executeSwap,
        executePerpsOrder,
        executeSpotOrder,
        localCurrency,
        setLocalCurrency,
        language,
        setLanguage,
        appearance,
        setAppearance,
        hapticEnabled,
        setHapticEnabled,
        triggerHaptic,
        tradeSubTab,
        setTradeSubTab,
        currentAccount,
        otherAccounts,
        switchAccount,
        addressBook,
        authorizedApps,
        authorizeApp,
        oauthPrompt,
        openOAuthPrompt: (req) => setOauthPrompt(req),
        closeOAuthPrompt: () => setOauthPrompt(null),
        fiatCurrency,
        setFiatCurrency,
        wealthHubDismissed,
        dismissWealthHub: () => setWealthHubDismissed(true),
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
};

export const useAppState = () => {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used inside AppStateProvider');
  return ctx;
};
