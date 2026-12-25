import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, RADII } from '../theme/tokens';
import { useAppState } from '../context/AppStateContext';
import { TokenBadge } from '../components/BrandIcons';
import { GreenPerspectiveGrid } from '../components/GreenPerspectiveGrid';
import { RootStackParamList } from '../navigation/types';

function parseUsdNumber(val: string): number {
  const num = parseFloat(String(val).replace(/[^0-9.-]/g, ''));
  return Number.isFinite(num) ? num : 0;
}

function formatUsd(val: number): string {
  const abs = Math.abs(val);
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: abs === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return `${val < 0 ? '-' : ''}$${formatted}`;
}

export const BalanceDetailScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {
    balanceHidden,
    toggleBalanceHidden,
    totalBalanceUsd,
    portfolioAssets,
    perpsPositions,
    triggerHaptic,
    setTradeSubTab,
  } = useAppState();

  const { deltaUsd, deltaPct } = useMemo(() => {
    let weightedDelta = 0;
    for (const a of portfolioAssets) {
      const usd = parseUsdNumber(a.usdValue);
      const pct = parseFloat(String(a.change24h).replace(/[^0-9.-]/g, '')) || 0;
      weightedDelta += usd * (pct / 100);
    }
    const pctTotal = totalBalanceUsd > 0 ? (weightedDelta / totalBalanceUsd) * 100 : 0;
    return { deltaUsd: weightedDelta, deltaPct: pctTotal };
  }, [portfolioAssets, totalBalanceUsd]);

  const allocations = useMemo(() => {
    const items = portfolioAssets
      .map((a) => ({
        symbol: a.symbol,
        color: a.color || '#26A17B',
        usd: parseUsdNumber(a.usdValue),
        usdLabel: a.usdValue,
      }))
      .filter((a) => a.usd > 0);
    const sum = items.reduce((acc, i) => acc + i.usd, 0);
    if (sum <= 0) {
      return [{ symbol: 'USDT', color: '#26A17B', usd: 0, pct: 100, usdLabel: '$0' }];
    }
    return items.map((i) => ({ ...i, pct: (i.usd / sum) * 100 }));
  }, [portfolioAssets]);

  const perpsValue = useMemo(
    () => perpsPositions.reduce((acc, p) => acc + Number(p?.margin_used || p?.size_usdt || 0), 0),
    [perpsPositions]
  );

  const deltaSign = deltaUsd >= 0 ? '+' : '';
  const deltaPctSign = deltaPct >= 0 ? '+' : '';

  const whereItems = [
    { id: 'spot', label: 'Spot', value: totalBalanceUsd, onPress: () => navigation.navigate('Assets', { initialMode: 'account', initialAccount: 'Spot' }) },
    { id: 'perps', label: 'Perps', value: perpsValue, onPress: () => { setTradeSubTab('Perps'); navigation.navigate('MainTabs', { screen: 'Trade' }); } },
    { id: 'stocks', label: 'Stocks', value: 0, onPress: () => { setTradeSubTab('Stocks'); navigation.navigate('MainTabs', { screen: 'Trade' }); } },
    { id: 'memes', label: 'Memes', value: 0, onPress: () => { setTradeSubTab('Memes'); navigation.navigate('MainTabs', { screen: 'Trade' }); } },
    { id: 'savings', label: 'Savings', value: 0, onPress: () => navigation.navigate('MiniAppWebView', { appId: 'savings', appName: 'Savings', iconBg: '#16A34A', iconLabel: '8%' }) },
    { id: 'cozycard', label: 'CozyCard · USD', value: 0, onPress: () => navigation.navigate('CozyCard') },
  ];

  return (
    <View style={styles.container}>
      {/* Exact Measured Green 3D Perspective Grid Hero */}
      <View style={styles.heroWrapper}>
        <GreenPerspectiveGrid />
        <SafeAreaView edges={['top']} style={styles.headerSafe}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={10}>
              <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Balance</Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('Transactions', { initialFilter: 'Transfer' })}
              hitSlop={10}
            >
              <MaterialCommunityIcons name="history" size={22} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          <View style={styles.heroBlock}>
            <View style={styles.heroLabelRow}>
              <Text style={styles.heroLabel}>Total balance · USD</Text>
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
                : `${deltaSign}${formatUsd(deltaUsd)} (${deltaPctSign}${deltaPct.toFixed(2)}%) · 24h`}
            </Text>
          </View>
        </SafeAreaView>
      </View>

      {/* Light-Mode Rounded Sheet with White Cards */}
      <View style={styles.sheet}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.sheetScroll}>
          {/* 4 Action Circles */}
          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={styles.actionItem}
              onPress={() => { triggerHaptic(); navigation.navigate('Receive'); }}
            >
              <View style={styles.actionCircle}>
                <Ionicons name="download-outline" size={22} color={COLORS.textPrimary} />
              </View>
              <Text style={styles.actionLabel}>Receive</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionItem}
              onPress={() => { triggerHaptic(); navigation.navigate('Send'); }}
            >
              <View style={styles.actionCircle}>
                <Ionicons name="arrow-up-circle-outline" size={23} color={COLORS.textPrimary} />
              </View>
              <Text style={styles.actionLabel}>Send</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionItem}
              onPress={() => {
                triggerHaptic();
                setTradeSubTab('Swap');
                navigation.navigate('MainTabs', { screen: 'Trade' });
              }}
            >
              <View style={styles.actionCircle}>
                <Ionicons name="swap-horizontal" size={22} color={COLORS.textPrimary} />
              </View>
              <Text style={styles.actionLabel}>Swap</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionItem}
              onPress={() => { triggerHaptic(); navigation.navigate('BuySell'); }}
            >
              <View style={styles.actionCircle}>
                <Ionicons name="bag-handle-outline" size={21} color={COLORS.textPrimary} />
              </View>
              <Text style={styles.actionLabel}>Buy</Text>
            </TouchableOpacity>
          </View>

          {/* Card 1: Your crypto */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Your crypto</Text>
              <TouchableOpacity
                onPress={() => {
                  triggerHaptic();
                  navigation.navigate('Assets');
                }}
                hitSlop={8}
              >
                <Text style={styles.viewAll}>View all ›</Text>
              </TouchableOpacity>
            </View>

            {portfolioAssets.map((asset, idx) => (
              <TouchableOpacity
                key={asset.symbol}
                activeOpacity={0.7}
                style={[
                  styles.assetRow,
                  idx === 0 && { paddingTop: 6 },
                  idx === portfolioAssets.length - 1 && { paddingBottom: 2 },
                ]}
                onPress={() => {
                  triggerHaptic();
                  navigation.navigate('TokenDetail', { symbol: asset.symbol });
                }}
              >
                <TokenBadge symbol={asset.symbol} color={asset.color} size={38} />
                <View style={styles.assetLeft}>
                  <Text style={styles.assetSymbol}>{asset.symbol}</Text>
                  <Text style={styles.assetUnit}>
                    {asset.unitPrice} · {asset.balance.replace(/,/g, '')}
                  </Text>
                </View>
                <View style={styles.assetRight}>
                  <Text style={styles.assetUsd}>{balanceHidden ? '****' : asset.usdValue.replace(/,/g, '')}</Text>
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
            ))}
          </View>

          {/* Card 2: Asset allocation */}
          <View style={styles.card}>
            <Text style={[styles.cardTitle, { fontSize: 16, marginBottom: 14 }]}>
              Asset allocation
            </Text>

            <View style={styles.allocTrack}>
              {allocations.map((seg) => (
                <View
                  key={seg.symbol}
                  style={[
                    styles.allocSegment,
                    { flex: Math.max(seg.pct, 2), backgroundColor: seg.color },
                  ]}
                />
              ))}
            </View>

            <View style={styles.legendList}>
              {allocations.map((seg) => (
                <View key={seg.symbol} style={styles.legendRow}>
                  <View style={styles.legendLeft}>
                    <View style={[styles.legendDot, { backgroundColor: seg.color }]} />
                    <Text style={styles.legendLabel}>
                      {seg.symbol} · {Math.round(seg.pct)}%
                    </Text>
                  </View>
                  <Text style={styles.legendVal}>
                    {balanceHidden ? '****' : seg.usdLabel.replace(/,/g, '')}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Card 3: Where your money is (all 6 rows from video frame 00:21) */}
          <View style={styles.card}>
            <Text style={[styles.cardTitle, { fontSize: 16, marginBottom: 6 }]}>
              Where your money is
            </Text>

            {whereItems.map((item, idx) => (
              <React.Fragment key={item.id}>
                {idx > 0 && <View style={styles.rowDivider} />}
                <TouchableOpacity
                  style={styles.whereRow}
                  activeOpacity={0.7}
                  onPress={() => {
                    triggerHaptic();
                    item.onPress();
                  }}
                >
                  <Text style={styles.whereLabel}>{item.label}</Text>
                  <View style={styles.whereRight}>
                    <Text style={styles.whereVal}>
                      {balanceHidden ? '****' : formatUsd(item.value)}
                    </Text>
                    <Ionicons name="chevron-forward" size={16} color={COLORS.textMuted} />
                  </View>
                </TouchableOpacity>
              </React.Fragment>
            ))}
          </View>
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#2C3D13' },
  heroWrapper: { position: 'relative', overflow: 'hidden' },
  headerSafe: { paddingHorizontal: 18, paddingBottom: 30 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  headerTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
  heroBlock: { marginTop: 18 },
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
  sheetScroll: { paddingHorizontal: 16, paddingTop: 22, paddingBottom: 36, gap: 14 },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    marginBottom: 8,
  },
  actionItem: { alignItems: 'center', minWidth: 64 },
  actionCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  actionLabel: { marginTop: 8, fontSize: 13, fontWeight: '500', color: COLORS.textPrimary },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 16,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  cardTitle: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary, letterSpacing: -0.2 },
  viewAll: { fontSize: 13, fontWeight: '500', color: COLORS.textSecondary },
  assetRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  assetLeft: { flex: 1, marginLeft: 12 },
  assetSymbol: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  assetUnit: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  assetRight: { alignItems: 'flex-end' },
  assetUsd: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, fontVariant: ['tabular-nums'] },
  assetChange: { fontSize: 12, fontWeight: '600', marginTop: 2, fontVariant: ['tabular-nums'] },
  allocTrack: {
    flexDirection: 'row',
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
    backgroundColor: '#E5E7EB',
    gap: 2,
  },
  allocSegment: { height: '100%', borderRadius: 5 },
  legendList: { marginTop: 14, gap: 8 },
  legendRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  legendLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendLabel: { fontSize: 13, fontWeight: '500', color: COLORS.textSecondary },
  legendVal: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, fontVariant: ['tabular-nums'] },
  whereRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
  },
  whereLabel: { fontSize: 15, fontWeight: '500', color: COLORS.textPrimary },
  whereRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  whereVal: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, fontVariant: ['tabular-nums'] },
  rowDivider: { height: 1, backgroundColor: '#F3F4F6' },
});
