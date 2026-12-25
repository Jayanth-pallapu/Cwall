import React, { useMemo, useState } from 'react';
import {
  LayoutAnimation,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  UIManager,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Svg, { Line, Path, Text as SvgText } from 'react-native-svg';
import { COLORS, RADII } from '../theme/tokens';
import { TOKEN_CHART_SERIES, TOKEN_MARKET_STATS } from '../data/mockData';
import { useAppState } from '../context/AppStateContext';
import { formatChange24h, formatUnitPrice } from '../services/markets';
import { TokenBadge } from '../components/BrandIcons';
import { ScreenSkeletonLoader, useBriefSkeleton } from '../components/Animations';
import { RootStackParamList } from '../navigation/types';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

type Timeframe = '24H' | '1W' | '1M' | '1Y' | 'All';
const TIMEFRAMES: Timeframe[] = ['24H', '1W', '1M', '1Y', 'All'];

function parseUsd(val: string): number {
  const n = parseFloat(String(val).replace(/[^0-9.-]/g, ''));
  return Number.isFinite(n) ? n : 0;
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatTxTimestamp(dateStr: string, timeStr?: string): string {
  const parts = dateStr.split('-');
  if (parts.length === 2) {
    const mIdx = parseInt(parts[0], 10) - 1;
    const day = parseInt(parts[1], 10);
    if (MONTH_NAMES[mIdx] && !Number.isNaN(day)) {
      return `${MONTH_NAMES[mIdx]} ${day}, ${timeStr || '21:05'}`;
    }
  }
  return dateStr;
}

export const TokenDetailScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'TokenDetail'>>();
  const {
    balanceHidden,
    toggleBalanceHidden,
    portfolioAssets,
    marketPrices,
    marketCoins,
    transactions,
    triggerHaptic,
    setTradeSubTab,
  } = useAppState();

  // Collapsed by default on screen entry matching 00:05.5–00:07.0
  const [priceExpanded, setPriceExpanded] = useState(false);
  const [timeframe, setTimeframe] = useState<Timeframe>('24H');
  const [marketDataExpanded, setMarketDataExpanded] = useState(false);

  const chartLoading = useBriefSkeleton(330, `${priceExpanded}-${timeframe}`);

  const asset = useMemo(() => {
    const targetSym = route.params.symbol.toUpperCase();
    const held = portfolioAssets.find((a) => a.symbol.toUpperCase() === targetSym);
    if (held) return held;

    const coin = marketCoins.find((c) => c.symbol.toUpperCase() === targetSym);
    const quote =
      marketPrices[route.params.symbol] ??
      marketPrices[targetSym] ??
      (coin ? { price: coin.price, change24h: coin.change24h } : null);
    const price = quote?.price ?? (targetSym === 'USDT' ? 0.9994 : 1.0);
    const change = quote?.change24h ?? (targetSym === 'USDT' ? -0.01 : 0.01);
    const formattedChange = formatChange24h(change);

    return {
      symbol: coin?.symbol ?? route.params.symbol,
      name: coin?.name ?? (targetSym === 'USDT' ? 'Tether USD' : route.params.symbol),
      unitPrice: formatUnitPrice(price),
      balance: '0 ' + (coin?.symbol ?? route.params.symbol),
      usdValue: '$0',
      change24h: formattedChange.text,
      isPositive: formattedChange.isPositive,
      color: coin?.color ?? '#26A17B',
    };
  }, [portfolioAssets, marketCoins, marketPrices, route.params.symbol]);

  const displayName = asset.symbol.toUpperCase() === 'USDT' ? 'Tether USD' : asset.name;
  const usdNum = parseUsd(asset.usdValue);
  const unitPriceNum = parseUsd(asset.unitPrice);
  const pctNum = parseFloat(String(asset.change24h).replace(/[^0-9.-]/g, '')) || 0;
  const deltaUsd = usdNum * (pctNum / 100);
  const priceDelta = unitPriceNum * (pctNum / 100);
  const priceDeltaLabel = `${priceDelta >= 0 ? '+' : '-'}$${Math.abs(priceDelta).toFixed(
    unitPriceNum < 1 ? 4 : 2
  )} (${asset.change24h})`;

  const chartSeries = TOKEN_CHART_SERIES[timeframe];
  const marketStats = TOKEN_MARKET_STATS[asset.symbol.toUpperCase()] ?? {
    marketCap: '$184.22B',
    circulatingSupply: `184.29B ${asset.symbol}`,
    totalSupply: `189.76B ${asset.symbol}`,
    volume24h: '$60.15B',
  };

  const chartGeometry = useMemo(() => {
    const w = 310;
    const h = 136;
    const padTop = 22;
    const padBot = 22;
    const usableH = h - padTop - padBot;
    const pts = chartSeries.points;
    const stepX = w / (pts.length - 1);

    let maxVal = -Infinity;
    let minVal = Infinity;
    let maxIdx = 0;
    let minIdx = 0;

    pts.forEach((v, idx) => {
      if (v > maxVal) {
        maxVal = v;
        maxIdx = idx;
      }
      if (v < minVal) {
        minVal = v;
        minIdx = idx;
      }
    });

    const coords = pts.map((v, idx) => ({
      x: idx * stepX,
      y: padTop + (1 - v) * usableH,
    }));

    const d = coords
      .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
      .join(' ');

    return {
      w,
      h,
      d,
      highPt: coords[maxIdx],
      lowPt: coords[minIdx],
    };
  }, [chartSeries]);

  const tokenHistory = useMemo(
    () =>
      transactions
        .filter((t) => t.subtitle.toUpperCase().includes(asset.symbol.toUpperCase()))
        .slice(0, 6),
    [transactions, asset.symbol]
  );

  const handleTogglePriceCard = () => {
    triggerHaptic();
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setPriceExpanded((prev) => !prev);
  };

  const handleToggleMarketData = () => {
    triggerHaptic();
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setMarketDataExpanded((prev) => !prev);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={10}>
          <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <TokenBadge symbol={asset.symbol} color={asset.color} size={22} />
          <Text style={styles.headerTitle}>{displayName}</Text>
        </View>
        <TouchableOpacity
          onPress={() => navigation.navigate('Transactions', { initialFilter: 'Transfer' })}
          hitSlop={10}
        >
          <MaterialCommunityIcons name="history" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Centered Holdings Hero */}
        <View style={styles.hero}>
          <View style={styles.holdingsRow}>
            <Text style={styles.holdingsLabel}>
              {asset.balance} · Your holdings
            </Text>
            <TouchableOpacity onPress={toggleBalanceHidden} hitSlop={8}>
              <Ionicons
                name={balanceHidden ? 'eye-off-outline' : 'eye-outline'}
                size={15}
                color={COLORS.textSecondary}
              />
            </TouchableOpacity>
          </View>
          <Text style={styles.heroValue}>{balanceHidden ? '****' : asset.usdValue}</Text>
          <Text
            style={[
              styles.heroDelta,
              { color: deltaUsd >= 0 ? COLORS.profitDark : COLORS.lossDark },
            ]}
          >
            {balanceHidden
              ? '****'
              : `${deltaUsd >= 0 ? '+' : '-'}$${Math.abs(deltaUsd).toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })} (${asset.change24h}) · 24h`}
          </Text>
        </View>

        {/* Collapsible Price & Interactive Chart Card (00:05.5–00:15.5) */}
        <View style={styles.card}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleTogglePriceCard}
          >
            <View style={styles.priceHeader}>
              <Text style={styles.priceLabel}>{asset.symbol} price · USD</Text>
              <Ionicons
                name={priceExpanded ? 'chevron-up' : 'chevron-down'}
                size={18}
                color={COLORS.textSecondary}
              />
            </View>
            <View style={{ marginTop: 6 }}>
              <Text style={styles.priceValue}>{asset.unitPrice}</Text>
              <Text
                style={[
                  styles.priceChange,
                  { color: asset.isPositive ? COLORS.profitDark : COLORS.lossDark },
                ]}
              >
                {priceExpanded ? `${chartSeries.change} · ${timeframe}` : priceDeltaLabel}
              </Text>
            </View>
          </TouchableOpacity>

          {priceExpanded && (
            <View style={styles.chartSection}>
              {chartLoading ? (
                <ScreenSkeletonLoader variant="chart" />
              ) : (
                <View style={styles.svgChartWrap}>
                  <Svg
                    width="100%"
                    height={chartGeometry.h}
                    viewBox={`0 0 ${chartGeometry.w} ${chartGeometry.h}`}
                  >
                    <Line
                      x1="0"
                      y1={chartGeometry.h * 0.55}
                      x2={chartGeometry.w}
                      y2={chartGeometry.h * 0.55}
                      stroke="#E5E7EB"
                      strokeWidth="1"
                      strokeDasharray="4 4"
                    />
                    <Path
                      d={chartGeometry.d}
                      fill="none"
                      stroke="#16A34A"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <SvgText
                      x={Math.min(Math.max(chartGeometry.highPt.x, 26), chartGeometry.w - 28)}
                      y={Math.max(chartGeometry.highPt.y - 7, 12)}
                      fontSize="10.5"
                      fill="#6B7280"
                      fontWeight="600"
                      textAnchor="middle"
                    >
                      {chartSeries.high}
                    </SvgText>
                    <SvgText
                      x={Math.min(Math.max(chartGeometry.lowPt.x, 26), chartGeometry.w - 28)}
                      y={Math.min(chartGeometry.lowPt.y + 14, chartGeometry.h - 4)}
                      fontSize="10.5"
                      fill="#6B7280"
                      fontWeight="600"
                      textAnchor="middle"
                    >
                      {chartSeries.low}
                    </SvgText>
                  </Svg>
                </View>
              )}

              <View style={styles.timeframeRow}>
                {TIMEFRAMES.map((tf) => {
                  const active = timeframe === tf;
                  return (
                    <TouchableOpacity
                      key={tf}
                      style={[styles.tfPill, active && styles.tfPillActive]}
                      onPress={() => {
                        triggerHaptic();
                        setTimeframe(tf);
                      }}
                    >
                      <Text style={[styles.tfText, active && styles.tfTextActive]}>{tf}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}
        </View>

        {/* 4 Action Circles */}
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.actionItem}
            onPress={() => {
              triggerHaptic();
              navigation.navigate('Receive');
            }}
          >
            <View style={styles.actionCircle}>
              <Ionicons name="download-outline" size={21} color={COLORS.textPrimary} />
            </View>
            <Text style={styles.actionLabel}>Receive</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionItem}
            onPress={() => {
              triggerHaptic();
              navigation.navigate('Send');
            }}
          >
            <View style={styles.actionCircle}>
              <Ionicons name="arrow-up-circle-outline" size={22} color={COLORS.textPrimary} />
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
              <Ionicons name="swap-horizontal" size={21} color={COLORS.textPrimary} />
            </View>
            <Text style={styles.actionLabel}>Swap</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionItem}
            onPress={() => {
              triggerHaptic();
              navigation.navigate('BuySell');
            }}
          >
            <View style={styles.actionCircle}>
              <Ionicons name="bag-handle-outline" size={20} color={COLORS.textPrimary} />
            </View>
            <Text style={styles.actionLabel}>Buy</Text>
          </TouchableOpacity>
        </View>

        {/* Where it lives */}
        <Text style={styles.sectionTitle}>Where it lives</Text>
        <View style={styles.card}>
          <View style={styles.livesRow}>
            <View style={styles.livesIcon}>
              <Ionicons name="wallet-outline" size={18} color={COLORS.textPrimary} />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.livesTitle}>Spot</Text>
              <Text style={styles.livesSub}>Available to use</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.livesAmt}>{asset.balance.replace(/,/g, '')}</Text>
              <Text style={styles.livesUsd}>{balanceHidden ? '****' : asset.usdValue.replace(/,/g, '')}</Text>
            </View>
          </View>
        </View>

        {/* History */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>History</Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('Transactions', { initialFilter: 'Transfer' })}
          >
            <Text style={styles.seeAll}>See all ›</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.card}>
          {tokenHistory.length === 0 ? (
            <Text style={styles.emptyText}>No transactions yet.</Text>
          ) : (
            tokenHistory.map((tx, idx) => {
              const isRecv = tx.direction === 'Receive';
              const isSwap = tx.title.toLowerCase().includes('swap');
              const cleanAmt = tx.subtitle
                .replace(/^(Receive|Send|Buy|Sell|Card top-up|CozyCard payment)\s+/i, isRecv ? '+' : '-')
                .replace(/\s+Succeeded$/i, '');

              return (
                <React.Fragment key={tx.id}>
                  {idx > 0 && <View style={styles.divider} />}
                  <View style={styles.txRow}>
                    <View style={styles.txIcon}>
                      <Ionicons
                        name={
                          isSwap
                            ? 'swap-horizontal'
                            : isRecv
                            ? 'arrow-down-outline'
                            : 'arrow-up-outline'
                        }
                        size={17}
                        color={COLORS.textPrimary}
                      />
                    </View>
                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <Text style={styles.txTitle}>{tx.title}</Text>
                      <Text style={styles.txDate}>{formatTxTimestamp(tx.date, tx.time)}</Text>
                    </View>
                    <Text
                      style={[
                        styles.txSub,
                        { color: isRecv ? COLORS.profitDark : COLORS.textPrimary },
                      ]}
                      numberOfLines={1}
                    >
                      {cleanAmt}
                    </Text>
                  </View>
                </React.Fragment>
              );
            })
          )}
        </View>

        {/* Inline Expandable Market Data Info Card (00:17.0–00:18.5) */}
        <View style={[styles.card, { marginTop: 4 }]}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Token</Text>
            <Text style={styles.infoVal}>{displayName}</Text>
          </View>
          <View style={styles.divider} />
          <TouchableOpacity
            style={styles.infoRow}
            activeOpacity={0.7}
            onPress={handleToggleMarketData}
          >
            <Text style={styles.infoLabel}>Market data</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Text style={styles.infoActionText}>
                {marketDataExpanded ? 'Hide' : 'View details'}
              </Text>
              <Ionicons
                name={marketDataExpanded ? 'chevron-up' : 'chevron-forward'}
                size={14}
                color={COLORS.textSecondary}
              />
            </View>
          </TouchableOpacity>

          {marketDataExpanded && (
            <View style={styles.marketStatsWrap}>
              <View style={styles.divider} />
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Market cap</Text>
                <Text style={styles.infoVal}>{marketStats.marketCap}</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Circulating supply</Text>
                <Text style={styles.infoVal}>{marketStats.circulatingSupply}</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Total supply</Text>
                <Text style={styles.infoVal}>{marketStats.totalSupply}</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>24h volume</Text>
                <Text style={styles.infoVal}>{marketStats.volume24h}</Text>
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F4F5F6' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  headerCenter: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  scroll: { paddingHorizontal: 16, paddingBottom: 36, gap: 14 },
  hero: { alignItems: 'center', paddingVertical: 16 },
  holdingsRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  holdingsLabel: { fontSize: 13, fontWeight: '500', color: COLORS.textSecondary },
  heroValue: {
    fontSize: 38,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginTop: 6,
    letterSpacing: -0.6,
    fontVariant: ['tabular-nums'],
  },
  heroDelta: { fontSize: 13, fontWeight: '600', marginTop: 6, fontVariant: ['tabular-nums'] },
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
  priceHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  priceLabel: { fontSize: 13, fontWeight: '500', color: COLORS.textSecondary },
  priceValue: { fontSize: 28, fontWeight: '800', color: COLORS.textPrimary, fontVariant: ['tabular-nums'] },
  priceChange: { fontSize: 13, fontWeight: '600', marginTop: 2 },
  chartSection: {
    marginTop: 12,
  },
  svgChartWrap: {
    height: 146,
    justifyContent: 'center',
  },
  timeframeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 6,
  },
  tfPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: RADII.pill,
  },
  tfPillActive: {
    backgroundColor: '#F3F4F6',
  },
  tfText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  tfTextActive: {
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    marginVertical: 4,
  },
  actionItem: { alignItems: 'center', minWidth: 64 },
  actionCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  actionLabel: { marginTop: 7, fontSize: 12, fontWeight: '500', color: COLORS.textPrimary },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
    marginTop: 4,
  },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary, paddingHorizontal: 2 },
  seeAll: { fontSize: 13, fontWeight: '500', color: COLORS.textSecondary },
  livesRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4 },
  livesIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  livesTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  livesSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 1 },
  livesAmt: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, fontVariant: ['tabular-nums'] },
  livesUsd: { fontSize: 12, color: COLORS.textSecondary, marginTop: 1, fontVariant: ['tabular-nums'] },
  txRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  txIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  txTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  txDate: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  txSub: { fontSize: 14, fontWeight: '700', fontVariant: ['tabular-nums'] },
  divider: { height: 1, backgroundColor: '#F3F4F6' },
  emptyText: { textAlign: 'center', color: COLORS.textSecondary, fontSize: 13, paddingVertical: 14 },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
  },
  infoLabel: { fontSize: 14, color: COLORS.textSecondary },
  infoVal: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, fontVariant: ['tabular-nums'] },
  infoActionText: { fontSize: 14, fontWeight: '600', color: COLORS.textSecondary },
  marketStatsWrap: {
    marginTop: 2,
  },
});
