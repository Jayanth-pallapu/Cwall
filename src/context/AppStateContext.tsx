import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import * as Haptics from 'expo-haptics';
import {
  AddressBookEntry,
  CHAT_THREADS,
  MarketToken,
  PORTFOLIO_ASSETS,
  PortfolioAsset,
  RECENT_RECIPIENTS,
  RecentRecipientItem,
  TRANSACTIONS_LIST,
  TransactionItem,
  WATCHLIST_DATA,
} from '../data/mockData';
import { api, buildPortfolioFromBalances } from '../services/api';
import {
  buildWatchlistByTab,
  FALLBACK_PRICES,
  fetchMarketSnapshot,
  MarketCoin,
  MarketQuote,
  normalizeRealtimeCoinRow,
  subscribeBinanceLivePrices,
  WatchlistTab,
} from '../services/markets';
import { supabaseClient } from '../services/supabase';
import { ToastBanner } from '../components/Animations';

export interface AccountProfile {
  uid: string;
  nickname: string;
  email: string;
  verified: boolean;
}

export interface ChatThreadItem {
  id: string;
  email: string;
  uid: string;
  date: string;
  color: string;
}

export interface PushNotificationPrefs {
  transactions: boolean;
  transfer: boolean;
  buySell: boolean;
  cozyCard: boolean;
  finances: boolean;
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
  marketPrices: Record<string, MarketQuote>;
  marketCoins: MarketCoin[];
  watchlistByTab: Record<WatchlistTab, MarketToken[]>;
  pricesUpdatedAt: string | null;
  transactions: TransactionItem[];
  perpsPositions: any[];
  backendLive: boolean;

  refreshBackendData: () => Promise<void>;
  executeSend: (recipient: string, asset: string, amount: number) => Promise<void>;
  executeDeposit: (asset: string, amount: number) => Promise<void>;
  executeSwap: (payAsset: string, receiveAsset: string, payAmount: number) => Promise<number>;
  executePerpsOrder: (symbol: string, side: 'long' | 'short', amountUsdt: number, leverage?: number) => Promise<void>;
  executeSpotOrder: (
    marketType: 'Stocks' | 'Memes',
    symbol: string,
    side: 'Buy' | 'Sell',
    payAsset: string,
    payAmount: number
  ) => Promise<void>;

  localCurrency: string;
  setLocalCurrency: (code: string) => void;
  language: string;
  setLanguage: (code: string) => void;
  appearance: 'System' | 'Light' | 'Dark';
  setAppearance: (mode: 'System' | 'Light' | 'Dark') => void;
  hapticEnabled: boolean;
  setHapticEnabled: (val: boolean) => void;
  triggerHaptic: (style?: Haptics.ImpactFeedbackStyle) => void;

  biometricsEnabled: boolean;
  setBiometricsEnabled: (val: boolean) => void;

  pushPrefs: PushNotificationPrefs;
  togglePushPref: (key: keyof PushNotificationPrefs) => void;

  unreadNotificationsCount: number;
  unreadTxIds: string[];
  clearAllUnreadNotifications: () => void;

  tradeSubTab: 'Perps' | 'Swap' | 'Stocks' | 'Memes';
  setTradeSubTab: (tab: 'Perps' | 'Swap' | 'Stocks' | 'Memes') => void;

  currentAccount: AccountProfile;
  otherAccounts: AccountProfile[];
  switchAccount: (uid: string) => void;
  updateNickname: (nickname: string) => void;

  addressBook: AddressBookEntry[];
  addAddressBookEntry: (entry: Omit<AddressBookEntry, 'id'>) => void;
  removeAddressBookEntry: (id: string) => void;

  recentRecipients: RecentRecipientItem[];

  chatThreads: ChatThreadItem[];
  addChatUser: (emailOrUid: string) => void;
  clearChatThreads: () => void;

  authorizedApps: Record<string, { name: string; limit: number | null }>;
  authorizeApp: (appId: string, name: string) => void;

  oauthPrompt: OAuthRequest | null;
  openOAuthPrompt: (req: OAuthRequest) => void;
  closeOAuthPrompt: () => void;

  fiatCurrency: string;
  setFiatCurrency: (code: string) => void;
  wealthHubDismissed: boolean;
  dismissWealthHub: () => void;

  showToast: (msg: string) => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [balanceHidden, setBalanceHidden] = useState(false);
  const [totalBalanceUsd, setTotalBalanceUsd] = useState(50012.45);
  const [portfolioAssets, setPortfolioAssets] = useState<PortfolioAsset[]>(PORTFOLIO_ASSETS);
  const [marketPrices, setMarketPrices] = useState<Record<string, MarketQuote>>(FALLBACK_PRICES);
  const [marketCoins, setMarketCoins] = useState<MarketCoin[]>([]);
  const [watchlistByTab, setWatchlistByTab] = useState<Record<WatchlistTab, MarketToken[]>>(WATCHLIST_DATA);
  const [pricesUpdatedAt, setPricesUpdatedAt] = useState<string | null>(null);
  const [transactions, setTransactions] = useState<TransactionItem[]>(TRANSACTIONS_LIST);
  const [perpsPositions, setPerpsPositions] = useState<any[]>([]);
  const [backendLive, setBackendLive] = useState(false);
  const rawBalancesRef = useRef<
    Array<{ asset_symbol: string; available: number; locked: number }>
  >([]);

  const [localCurrency, setLocalCurrencyState] = useState('USD');
  const [language, setLanguageState] = useState('en');
  const [appearance, setAppearanceState] = useState<'System' | 'Light' | 'Dark'>('System');
  const [hapticEnabled, setHapticEnabledState] = useState(true);
  const [biometricsEnabled, setBiometricsEnabled] = useState(false);

  const [pushPrefs, setPushPrefs] = useState<PushNotificationPrefs>({
    transactions: true,
    transfer: true,
    buySell: true,
    cozyCard: true,
    finances: true,
  });

  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState(3);
  const [unreadTxIds, setUnreadTxIds] = useState<string[]>(['t22', 't19', 't18']);

  const [tradeSubTab, setTradeSubTab] = useState<'Perps' | 'Swap' | 'Stocks' | 'Memes'>('Swap');
  const [fiatCurrency, setFiatCurrency] = useState('IDR');
  const [wealthHubDismissed, setWealthHubDismissed] = useState(false);
  const [oauthPrompt, setOauthPrompt] = useState<OAuthRequest | null>(null);
  const [authorizedApps, setAuthorizedApps] = useState<Record<string, { name: string; limit: number | null }>>({});

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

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

  const [addressBook, setAddressBook] = useState<AddressBookEntry[]>([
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

  const [recentRecipients, setRecentRecipients] = useState<RecentRecipientItem[]>(RECENT_RECIPIENTS);
  const [chatThreads, setChatThreads] = useState<ChatThreadItem[]>(CHAT_THREADS);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(null), 2100);
  }, []);

  const refreshBackendData = useCallback(async () => {
    try {
      const [summary, txRes, perpsRes, profileRes] = await Promise.all([
        api.getWalletSummary(currentAccount.uid),
        api.getTransactions(currentAccount.uid),
        api.getPerpsPositions(currentAccount.uid),
        api.getProfile(currentAccount.uid),
      ]);

      setTotalBalanceUsd(summary.totalBalanceUsd);
      if (summary.assets?.length) {
        setPortfolioAssets(summary.assets);
        rawBalancesRef.current = summary.assets.map((a) => ({
          asset_symbol: a.symbol,
          available: a.available,
          locked: a.locked,
        }));
      }
      if (summary.market) {
        setMarketPrices(summary.market.prices);
        setMarketCoins(summary.market.coins);
        setWatchlistByTab(summary.market.watchlistByTab);
        setPricesUpdatedAt(summary.market.lastUpdatedAt);
      }
      if (txRes.transactions) setTransactions(txRes.transactions);
      if (perpsRes.positions) setPerpsPositions(perpsRes.positions);
      if (profileRes.user) {
        setLocalCurrencyState(profileRes.user.local_currency || 'USD');
        setLanguageState(profileRes.user.language || 'en');
        setHapticEnabledState(profileRes.user.haptic_enabled ?? true);
      }
      setBackendLive(true);
    } catch {
      // Even if wallet queries fail, still attempt live market prices
      try {
        const snapshot = await fetchMarketSnapshot();
        setMarketPrices(snapshot.prices);
        setMarketCoins(snapshot.coins);
        setWatchlistByTab(snapshot.watchlistByTab);
        setPricesUpdatedAt(snapshot.lastUpdatedAt);
      } catch {
        // Fallback gracefully to local mock state when backend/env is not yet configured
      }
    }
  }, [currentAccount.uid]);

  useEffect(() => {
    refreshBackendData();
  }, [refreshBackendData]);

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
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'coin_prices' },
        (payload) => {
          // Apply manual Supabase pushes directly so Binance doesn't overwrite them immediately
          if (payload.eventType === 'DELETE') {
            const oldRow = payload.old as Record<string, unknown>;
            const symbol = oldRow?.symbol ? String(oldRow.symbol) : null;
            if (!symbol) return;
            setMarketCoins((prev) => {
              const nextCoins = prev.filter((c) => c.symbol !== symbol);
              setWatchlistByTab(buildWatchlistByTab(nextCoins));
              return nextCoins;
            });
            return;
          }

          const updatedCoin = normalizeRealtimeCoinRow(payload.new as Record<string, unknown>);
          setPricesUpdatedAt(updatedCoin.updatedAt || new Date().toISOString());

          setMarketCoins((prev) => {
            const idx = prev.findIndex((c) => c.symbol === updatedCoin.symbol);
            const nextCoins =
              idx >= 0
                ? prev.map((c, i) => (i === idx ? updatedCoin : c))
                : [...prev, updatedCoin];
            setWatchlistByTab(buildWatchlistByTab(nextCoins));

            setMarketPrices((prevPrices) => {
              const nextPrices: Record<string, MarketQuote> = {
                ...prevPrices,
                [updatedCoin.symbol]: {
                  price: updatedCoin.price,
                  change24h: updatedCoin.change24h,
                },
              };
              if (rawBalancesRef.current.length > 0) {
                const { totalBalanceUsd: nextTotal, assets: nextAssets } = buildPortfolioFromBalances(
                  rawBalancesRef.current,
                  nextPrices,
                  nextCoins
                );
                setTotalBalanceUsd(nextTotal);
                setPortfolioAssets(nextAssets);
              }
              return nextPrices;
            });

            return nextCoins;
          });
        }
      )
      .subscribe();

    return () => {
      supabaseClient?.removeChannel(channel);
    };
  }, [currentAccount.uid, refreshBackendData]);

  // Real-time Binance WebSocket price stream (auto-pauses in background)
  const marketSymbolsKey = marketCoins.map((c) => c.symbol).sort().join(',');
  useEffect(() => {
    const extraSymbols = marketSymbolsKey ? marketSymbolsKey.split(',') : [];
    let unsubscribe: (() => void) | null = null;

    const startStream = () => {
      if (unsubscribe) return;
      unsubscribe = subscribeBinanceLivePrices(extraSymbols, (quotes, updatedAt) => {
        setPricesUpdatedAt(updatedAt);
        setMarketPrices((prevPrices) => {
          const nextPrices: Record<string, MarketQuote> = { ...prevPrices, ...quotes };
          setMarketCoins((prevCoins) => {
            if (prevCoins.length === 0) return prevCoins;
            let changed = false;
            const nextCoins = prevCoins.map((coin) => {
              const q = quotes[coin.symbol];
              if (!q) return coin;
              if (coin.price === q.price && coin.change24h === q.change24h) return coin;
              changed = true;
              return { ...coin, price: q.price, change24h: q.change24h, updatedAt };
            });
            if (changed) {
              setWatchlistByTab(buildWatchlistByTab(nextCoins));
            }
            if (rawBalancesRef.current.length > 0) {
              const { totalBalanceUsd: nextTotal, assets: nextAssets } = buildPortfolioFromBalances(
                rawBalancesRef.current,
                nextPrices,
                nextCoins
              );
              setTotalBalanceUsd(nextTotal);
              setPortfolioAssets(nextAssets);
            }
            return changed ? nextCoins : prevCoins;
          });
          return nextPrices;
        });
      });
    };

    const stopStream = () => {
      if (unsubscribe) {
        unsubscribe();
        unsubscribe = null;
      }
    };

    startStream();

    const handleAppState = (nextState: AppStateStatus) => {
      if (nextState === 'active') {
        startStream();
      } else {
        stopStream();
      }
    };

    const sub = AppState.addEventListener('change', handleAppState);
    return () => {
      sub.remove();
      stopStream();
    };
  }, [marketSymbolsKey]);

  const triggerHaptic = (style = Haptics.ImpactFeedbackStyle.Light) => {
    if (hapticEnabled) {
      Haptics.impactAsync(style).catch(() => {});
    }
  };

  const toggleBalanceHidden = () => {
    triggerHaptic();
    setBalanceHidden((prev) => !prev);
  };

  const clearAllUnreadNotifications = () => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
    setUnreadNotificationsCount(0);
    setUnreadTxIds([]);
    showToast('All notifications marked as read');
  };

  const togglePushPref = (key: keyof PushNotificationPrefs) => {
    triggerHaptic();
    setPushPrefs((prev) => {
      if (key === 'transactions') {
        const next = !prev.transactions;
        return {
          transactions: next,
          transfer: next,
          buySell: next,
          cozyCard: next,
          finances: next,
        };
      }
      const updated = { ...prev, [key]: !prev[key] };
      updated.transactions =
        updated.transfer || updated.buySell || updated.cozyCard || updated.finances;
      return updated;
    });
  };

  const switchAccount = (uid: string) => {
    const target = otherAccounts.find((a) => a.uid === uid);
    if (!target) return;
    triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
    setOtherAccounts((prev) => [...prev.filter((a) => a.uid !== uid), currentAccount]);
    setCurrentAccount(target);
  };

  const updateNickname = (nickname: string) => {
    const clean = nickname.trim();
    if (!clean) return;
    setCurrentAccount((prev) => ({ ...prev, nickname: clean }));
    showToast('Nickname updated');
  };

  const addAddressBookEntry = (entry: Omit<AddressBookEntry, 'id'>) => {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
    setAddressBook((prev) => [
      { ...entry, id: `ab-${Date.now()}` },
      ...prev,
    ]);
    showToast('Address saved');
  };

  const removeAddressBookEntry = (id: string) => {
    triggerHaptic();
    setAddressBook((prev) => prev.filter((item) => item.id !== id));
    showToast('Address removed');
  };

  const addChatUser = (emailOrUid: string) => {
    const clean = emailOrUid.trim();
    if (!clean) return;
    triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
    const isNumeric = /^\d+$/.test(clean);
    const newThread: ChatThreadItem = {
      id: `c-${Date.now()}`,
      email: isNumeric ? `uid_${clean.slice(0, 4)}@cwallet` : clean,
      uid: isNumeric ? clean : String(Math.floor(10000000 + Math.random() * 89999999)),
      date: '12/25',
      color: '#BEF264',
    };
    setChatThreads((prev) => [newThread, ...prev]);
    showToast('Contact added to Chats');
  };

  const clearChatThreads = () => {
    triggerHaptic();
    setChatThreads([]);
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
    try {
      await api.sendTransfer({ uid: currentAccount.uid, recipient, asset, amount });
    } catch (e) {
      // Never fake a successful transfer locally: the database is the only source of truth.
      // Re-sync from the backend so the UI shows the real balance, then surface the failure.
      await refreshBackendData();
      throw e instanceof Error ? e : new Error('Transaction failed');
    }
    await refreshBackendData();
    setRecentRecipients((prev) => [
      {
        id: `rr-${Date.now()}`,
        address: recipient,
        displayTitle:
          recipient.length > 16 ? `${recipient.slice(0, 8)}...${recipient.slice(-6)}` : recipient,
        subtitle: 'BNB Smart Chain (BEP20)',
        network: 'BNB Smart Chain (BEP20)',
        networkIcon: 'BNB',
        date: '12-25',
        isInternal: /^\d+$/.test(recipient),
      },
      ...prev.filter((r) => r.address !== recipient),
    ]);
  };

  const executeDeposit = async (asset: string, amount: number) => {
    try {
      await api.creditDeposit({ uid: currentAccount.uid, asset, amount });
      await refreshBackendData();
    } catch {
      const nextTotal = totalBalanceUsd + amount;
      setTotalBalanceUsd(nextTotal);
      const newId = `tx-${Date.now()}`;
      setTransactions((prev) => [
        {
          id: newId,
          category: 'Transfer',
          direction: 'Receive',
          title: 'Receive',
          subtitle: `Receive ${amount.toFixed(2)} ${asset} Succeeded`,
          date: '12-25',
          time: '03:22',
        },
        ...prev,
      ]);
    }
  };

  const executeSwap = async (payAsset: string, receiveAsset: string, payAmount: number) => {
    try {
      const res = await api.executeSwap({ uid: currentAccount.uid, payAsset, receiveAsset, payAmount });
      await refreshBackendData();
      return res.receiveAmount;
    } catch {
      const recvAmount = payAmount * 0.01737944;
      showToast(`Swapped ${payAmount} ${payAsset} → ${recvAmount.toFixed(4)} ${receiveAsset}`);
      return recvAmount;
    }
  };

  const executePerpsOrder = async (symbol: string, side: 'long' | 'short', amountUsdt: number, leverage = 1) => {
    try {
      await api.placePerpsOrder({ uid: currentAccount.uid, symbol, side, amountUsdt, leverage });
      await refreshBackendData();
    } catch {
      setPerpsPositions((prev) => [
        { id: `pos-${Date.now()}`, symbol, side, leverage, margin_used: amountUsdt },
        ...prev,
      ]);
    }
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
        marketPrices,
        marketCoins,
        watchlistByTab,
        pricesUpdatedAt,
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
        biometricsEnabled,
        setBiometricsEnabled,
        pushPrefs,
        togglePushPref,
        unreadNotificationsCount,
        unreadTxIds,
        clearAllUnreadNotifications,
        tradeSubTab,
        setTradeSubTab,
        currentAccount,
        otherAccounts,
        switchAccount,
        updateNickname,
        addressBook,
        addAddressBookEntry,
        removeAddressBookEntry,
        recentRecipients,
        chatThreads,
        addChatUser,
        clearChatThreads,
        authorizedApps,
        authorizeApp,
        oauthPrompt,
        openOAuthPrompt: (req) => setOauthPrompt(req),
        closeOAuthPrompt: () => setOauthPrompt(null),
        fiatCurrency,
        setFiatCurrency,
        wealthHubDismissed,
        dismissWealthHub: () => setWealthHubDismissed(true),
        showToast,
      }}
    >
      {children}
      <ToastBanner message={toastMsg} />
    </AppStateContext.Provider>
  );
};

export const useAppState = () => {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used inside AppStateProvider');
  return ctx;
};
