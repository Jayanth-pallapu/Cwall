import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, RADII } from '../theme/tokens';
import { useAppState } from '../context/AppStateContext';
import { TokenBadge } from '../components/BrandIcons';
import { GreenPerspectiveGrid } from '../components/GreenPerspectiveGrid';
import { RootStackParamList } from '../navigation/types';

type TokenFilter = 'All' | 'Stablecoins' | '< $1';
type AccountTab = 'Spot' | 'Perps' | 'Stocks' | 'Savings' | 'Memes';
type SortMode = 'valueDesc' | 'valueAsc' | 'nameAsc';

const STABLES = new Set(['USDT', 'USDC', 'DAI', 'FDUSD']);
const ACCOUNT_TABS: AccountTab[] = ['Spot', 'Perps', 'Stocks', 'Savings', 'Memes'];

function parseUsd(val: string): number {
  const n = parseFloat(String(val).replace(/[^0-9.-]/g, ''));
  return Number.isFinite(n) ? n : 0;
}

function formatUsd(val: number): string {
  const abs = Math.abs(val);
  const s = abs.toLocaleString('en-US', {
    minimumFractionDigits: abs === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return `${val < 0 ? '-' : ''}$${s}`;
}

export const AssetsScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'Assets'>>();
  const { balanceHidden, toggleBalanceHidden, totalBalanceUsd, portfolioAssets, triggerHaptic } = useAppState();

  const [mode, setMode] = useState<'token' | 'account'>(route.params?.initialMode ?? 'token');
  const [tokenFilter, setTokenFilter] = useState<TokenFilter>('All');
  const [accountTab, setAccountTab] = useState<AccountTab>(route.params?.initialAccount ?? 'Spot');
  const [query, setQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('valueDesc');

  const { deltaUsd, deltaPct } = useMemo(() => {
    let d = 0;
    for (const a of portfolioAssets) {
      const usd = parseUsd(a.usdValue);
      const pct = parseFloat(String(a.change24h).replace(/[^0-9.-]/g, '')) || 0;
      d += usd * (pct / 100);
    }
    return { deltaUsd: d, deltaPct: totalBalanceUsd > 0 ? (d / totalBalanceUsd) * 100 : 0 };
  }, [portfolioAssets, totalBalanceUsd]);

  const displayedAssets = useMemo(() => {
    let list = mode === 'account' && accountTab !== 'Spot' ? [] : [...portfolioAssets];

    if (mode === 'token') {
      if (tokenFilter === 'Stablecoins') {
        list = list.filter((a) => STABLES.has(a.symbol.toUpperCase()));
      } else if (tokenFilter === '< $1') {
        list = list.filter((a) => parseUsd(a.usdValue) < 1);
      }
      const q = query.trim().toLowerCase();
      if (q) {
        list = list.filter(
          (a) => a.symbol.toLowerCase().includes(q) || a.name.toLowerCase().includes(q)
        );
      }
    }

    if (sortMode === 'valueDesc') {
      list.sort((a, b) => parseUsd(b.usdValue) - parseUsd(a.usdValue));
    } else if (sortMode === 'valueAsc') {
      list.sort((a, b) => parseUsd(a.usdValue) - parseUsd(b.usdValue));
    } else {
      list.sort((a, b) => a.symbol.localeCompare(b.symbol));
    }

    return list;
  }, [mode, accountTab, portfolioAssets, tokenFilter, query, sortMode]);

  const showingTotal = useMemo(
    () => displayedAssets.reduce((acc, a) => acc + parseUsd(a.usdValue), 0),
    [displayedAssets]
  );

  const cycleSort = () => {
    triggerHaptic();
    setSortMode((prev) =>
      prev === 'valueDesc' ? 'valueAsc' : prev === 'valueAsc' ? 'nameAsc' : 'valueDesc'
    );
  };

  return (
    <View style={styles.container}>
      {/* Same Exact Green 3D Perspective Grid Hero */}
      <View style={styles.heroWrapper}>
        <GreenPerspectiveGrid />
        <SafeAreaView edges={['top']} style={styles.headerSafe}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={10}>
              <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Assets</Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('Transactions', { initialFilter: 'Transfer' })}
              hitSlop={10}
            >
              <MaterialCommunityIcons name="history" size={22} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          <View style={styles.heroBlock}>
            <View style={styles.heroLabelRow}>
              <Text style={styles.heroLabel}>Total crypto assets · USD</Text>
              <TouchableOpacity onPress={toggleBalanceHidden} hitSlop={8}>
                <Ionicons
                  name={balanceHidden ? 'eye-off-outline' : 'eye-outline'}
                  size={15}
                  color="rgba(255,255,255,0.88)"
                />
              </TouchableOpacity>
            </View>
            <Text style={styles.heroAmount}>
              {balanceHidden
                ? '****'
                : `$${totalBalanceUsd.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}`}
            </Text>
            <Text style={styles.heroDelta}>
              {balanceHidden
                ? '****'
                : `${deltaUsd >= 0 ? '+' : ''}${formatUsd(deltaUsd)} (${deltaPct >= 0 ? '+' : ''}${deltaPct.toFixed(2)}%) · 24h`}
            </Text>
          </View>
        </SafeAreaView>
      </View>

      {/* Light-Mode Sheet */}
      <View style={styles.sheet}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.sheetScroll}>
          {/* Segmented Pill Toggle: By token / By account */}
          <View style={styles.segmentWrap}>
            <TouchableOpacity
              style={[styles.segmentBtn, mode === 'token' && styles.segmentBtnActive]}
              onPress={() => { triggerHaptic(); setMode('token'); }}
            >
              <Text style={[styles.segmentText, mode === 'token' && styles.segmentTextActive]}>
                By token
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.segmentBtn, mode === 'account' && styles.segmentBtnActive]}
              onPress={() => { triggerHaptic(); setMode('account'); }}
            >
              <Text style={[styles.segmentText, mode === 'account' && styles.segmentTextActive]}>
                By account
              </Text>
            </TouchableOpacity>
          </View>

          {/* Sub-Tabs */}
          {mode === 'token' ? (
            <View style={styles.subTabRow}>
              {(['All', 'Stablecoins', '< $1'] as TokenFilter[]).map((tab) => {
                const active = tokenFilter === tab;
                return (
                  <TouchableOpacity
                    key={tab}
                    style={styles.subTabBtn}
                    onPress={() => { triggerHaptic(); setTokenFilter(tab); }}
                  >
                    <Text style={[styles.subTabText, active && styles.subTabTextActive]}>{tab}</Text>
                    {active && <View style={styles.subTabUnderline} />}
                  </TouchableOpacity>
                );
              })}
            </View>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.subTabScroll}
            >
              {ACCOUNT_TABS.map((tab) => {
                const active = accountTab === tab;
                return (
                  <TouchableOpacity
                    key={tab}
                    style={styles.subTabBtn}
                    onPress={() => { triggerHaptic(); setAccountTab(tab); }}
                  >
                    <Text style={[styles.subTabText, active && styles.subTabTextActive]}>{tab}</Text>
                    {active && <View style={styles.subTabUnderline} />}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          )}

          {/* Header: Your crypto / Spot assets + Sort */}
          <View style={styles.listHeader}>
            <Text style={styles.listTitle}>
              {mode === 'token' ? 'Your crypto' : `${accountTab} assets`}
            </Text>
            <TouchableOpacity style={styles.sortBtn} onPress={cycleSort} hitSlop={8}>
              <Text style={styles.sortText}>Sort</Text>
              <Ionicons name="swap-vertical" size={14} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>

          {/* Asset Rows */}
          <View style={styles.card}>
            {displayedAssets.length === 0 ? (
              <Text style={styles.emptyText}>No assets in this view yet.</Text>
            ) : (
              displayedAssets.map((asset, idx) => (
                <React.Fragment key={asset.symbol}>
                  {idx > 0 && <View style={styles.divider} />}
                  <TouchableOpacity
                    style={styles.assetRow}
                    activeOpacity={0.7}
                    onPress={() => {
                      triggerHaptic();
                      navigation.navigate('TokenDetail', { symbol: asset.symbol });
                    }}
                  >
                    <TokenBadge symbol={asset.symbol} color={asset.color} size={38} />
                    <View style={styles.assetLeft}>
                      <Text style={styles.assetSymbol}>{asset.symbol}</Text>
                      <Text style={styles.assetUnit}>
                        {asset.unitPrice} · {asset.balance}
                      </Text>
                    </View>
                    <View style={styles.assetRight}>
                      <Text style={styles.assetUsd}>
                        {balanceHidden ? '****' : asset.usdValue}
                      </Text>
                      <Text
                        style={[
                          styles.assetChange,
                          { color: asset.isPositive ? COLORS.profitDark : COLORS.lossDark },
                        ]}
                      >
                        {asset.change24h}
                      </Text>
                    </View>
                  </TouchableOpacity>
                </React.Fragment>
              ))
            )}
          </View>

          {/* Showing Total Row */}
          <View style={styles.showingRow}>
            <Text style={styles.showingLabel}>Showing</Text>
            <Text style={styles.showingVal}>
              {balanceHidden ? '****' : formatUsd(showingTotal)}
            </Text>
          </View>

          {/* Search tokens (By token mode) */}
          {mode === 'token' && (
            <View style={styles.searchPill}>
              <Ionicons name="search" size={18} color={COLORS.textSecondary} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search tokens"
                placeholderTextColor={COLORS.textMuted}
                value={query}
                onChangeText={setQuery}
              />
            </View>
          )}

          {/* Asset allocation card */}
          {mode === 'token' && (
            <View style={styles.card}>
              <Text style={styles.allocTitle}>Asset allocation</Text>
              <View style={styles.allocTrack}>
                <View style={[styles.allocFill, { backgroundColor: '#26A17B' }]} />
              </View>
              <View style={styles.legendRow}>
                <View style={styles.legendLeft}>
                  <View style={[styles.legendDot, { backgroundColor: '#26A17B' }]} />
                  <Text style={styles.legendLabel}>USDT · 100%</Text>
                </View>
                <Text style={styles.legendVal}>
                  {balanceHidden ? '****' : formatUsd(totalBalanceUsd)}
                </Text>
              </View>
            </View>
          )}
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#2C3D13' },
  heroWrapper: { position: 'relative', overflow: 'hidden' },
  headerSafe: { paddingHorizontal: 18, paddingBottom: 28 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  headerTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
  heroBlock: { marginTop: 14 },
  heroLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  heroLabel: { color: 'rgba(255,255,255,0.9)', fontSize: 14, fontWeight: '500' },
  heroAmount: {
    color: '#A6F24C',
    fontSize: 40,
    fontWeight: '800',
    marginTop: 6,
    letterSpacing: -0.6,
    fontVariant: ['tabular-nums'],
  },
  heroDelta: {
    color: '#D9F99D',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 6,
    fontVariant: ['tabular-nums'],
  },
  sheet: {
    flex: 1,
    backgroundColor: '#F4F5F6',
    borderTopLeftRadius: RADII.xl,
    borderTopRightRadius: RADII.xl,
    marginTop: -12,
  },
  sheetScroll: { paddingHorizontal: 16, paddingTop: 18, paddingBottom: 36, gap: 14 },
  segmentWrap: {
    flexDirection: 'row',
    backgroundColor: '#E8EAEB',
    borderRadius: RADII.pill,
    padding: 4,
  },
  segmentBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: RADII.pill,
  },
  segmentBtnActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  segmentText: { fontSize: 14, fontWeight: '600', color: COLORS.textSecondary },
  segmentTextActive: { color: COLORS.textPrimary, fontWeight: '700' },
  subTabRow: {
    flexDirection: 'row',
    gap: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    paddingHorizontal: 4,
  },
  subTabScroll: {
    gap: 22,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    paddingHorizontal: 4,
  },
  subTabBtn: { paddingBottom: 10, position: 'relative' },
  subTabText: { fontSize: 14, fontWeight: '600', color: COLORS.textSecondary },
  subTabTextActive: { color: COLORS.textPrimary, fontWeight: '700' },
  subTabUnderline: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: COLORS.textPrimary,
    borderRadius: 1,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  listTitle: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary },
  sortBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  sortText: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 14,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  divider: { height: 1, backgroundColor: '#F3F4F6' },
  assetRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  assetLeft: { flex: 1, marginLeft: 12 },
  assetSymbol: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  assetUnit: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  assetRight: { alignItems: 'flex-end' },
  assetUsd: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, fontVariant: ['tabular-nums'] },
  assetChange: { fontSize: 12, fontWeight: '600', marginTop: 2, fontVariant: ['tabular-nums'] },
  emptyText: {
    textAlign: 'center',
    color: COLORS.textSecondary,
    fontSize: 13,
    paddingVertical: 18,
  },
  showingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  showingLabel: { fontSize: 14, fontWeight: '500', color: COLORS.textSecondary },
  showingVal: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, fontVariant: ['tabular-nums'] },
  searchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: RADII.pill,
    height: 48,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.textPrimary,
  },
  allocTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 14 },
  allocTrack: { height: 10, borderRadius: 5, backgroundColor: '#E5E7EB', overflow: 'hidden' },
  allocFill: { width: '100%', height: '100%', borderRadius: 5 },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  legendLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendLabel: { fontSize: 13, fontWeight: '500', color: COLORS.textSecondary },
  legendVal: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, fontVariant: ['tabular-nums'] },
});
