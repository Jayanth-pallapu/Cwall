import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, RADII } from '../theme/tokens';
import { useAppState } from '../context/AppStateContext';
import { TokenBadge } from '../components/BrandIcons';
import { RootStackParamList } from '../navigation/types';

function parseUsd(val: string): number {
  const n = parseFloat(String(val).replace(/[^0-9.-]/g, ''));
  return Number.isFinite(n) ? n : 0;
}

export const TokenDetailScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'TokenDetail'>>();
  const {
    balanceHidden,
    toggleBalanceHidden,
    portfolioAssets,
    transactions,
    triggerHaptic,
    setTradeSubTab,
  } = useAppState();

  const [priceOpen, setPriceOpen] = useState(true);

  const asset = useMemo(
    () =>
      portfolioAssets.find((a) => a.symbol.toUpperCase() === route.params.symbol.toUpperCase()) ?? {
        symbol: route.params.symbol,
        name: route.params.symbol === 'USDT' ? 'Tether USD' : route.params.symbol,
        unitPrice: '$1.00',
        balance: '0 ' + route.params.symbol,
        usdValue: '$0',
        change24h: '+0.01%',
        isPositive: true,
        color: '#26A17B',
      },
    [portfolioAssets, route.params.symbol]
  );

  const displayName = asset.symbol === 'USDT' ? 'Tether USD' : asset.name;
  const usdNum = parseUsd(asset.usdValue);
  const pctNum = parseFloat(String(asset.change24h).replace(/[^0-9.-]/g, '')) || 0;
  const deltaUsd = usdNum * (pctNum / 100);

  const tokenHistory = useMemo(
    () =>
      transactions
        .filter((t) => t.subtitle.toUpperCase().includes(asset.symbol.toUpperCase()))
        .slice(0, 6),
    [transactions, asset.symbol]
  );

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

        {/* Price Card */}
        <TouchableOpacity
          style={styles.card}
          activeOpacity={0.8}
          onPress={() => setPriceOpen((o) => !o)}
        >
          <View style={styles.priceHeader}>
            <Text style={styles.priceLabel}>{asset.symbol} price · USD</Text>
            <Ionicons
              name={priceOpen ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={COLORS.textSecondary}
            />
          </View>
          {priceOpen && (
            <View style={{ marginTop: 6 }}>
              <Text style={styles.priceValue}>{asset.unitPrice}</Text>
              <Text
                style={[
                  styles.priceChange,
                  { color: asset.isPositive ? COLORS.profitDark : COLORS.lossDark },
                ]}
              >
                {asset.change24h} · 24h
              </Text>
            </View>
          )}
        </TouchableOpacity>

        {/* 4 Action Circles */}
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.actionItem}
            onPress={() => { triggerHaptic(); navigation.navigate('Receive'); }}
          >
            <View style={styles.actionCircle}>
              <Ionicons name="download-outline" size={21} color={COLORS.textPrimary} />
            </View>
            <Text style={styles.actionLabel}>Receive</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionItem}
            onPress={() => { triggerHaptic(); navigation.navigate('Send'); }}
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
            onPress={() => { triggerHaptic(); navigation.navigate('BuySell'); }}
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
              <Text style={styles.livesAmt}>{asset.balance}</Text>
              <Text style={styles.livesUsd}>{balanceHidden ? '****' : asset.usdValue}</Text>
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
              return (
                <React.Fragment key={tx.id}>
                  {idx > 0 && <View style={styles.divider} />}
                  <View style={styles.txRow}>
                    <View style={styles.txIcon}>
                      <Ionicons
                        name={isRecv ? 'download-outline' : 'arrow-up-outline'}
                        size={17}
                        color={isRecv ? COLORS.profitDark : COLORS.lossDark}
                      />
                    </View>
                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <Text style={styles.txTitle}>{tx.title}</Text>
                      <Text style={styles.txDate}>{tx.date}</Text>
                    </View>
                    <Text
                      style={[
                        styles.txSub,
                        { color: isRecv ? COLORS.profitDark : COLORS.lossDark },
                      ]}
                      numberOfLines={1}
                    >
                      {tx.subtitle.replace(/^(Receive|Send|Buy|Sell|Card top-up|CozyCard payment)\s+/i, isRecv ? '+' : '-').replace(/\s+Succeeded$/i, '')}
                    </Text>
                  </View>
                </React.Fragment>
              );
            })
          )}
        </View>

        {/* Bottom Info Card */}
        <View style={[styles.card, { marginTop: 4 }]}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Token</Text>
            <Text style={styles.infoVal}>{displayName}</Text>
          </View>
          <View style={styles.divider} />
          <TouchableOpacity
            style={styles.infoRow}
            onPress={() => {
              triggerHaptic();
              setTradeSubTab('Swap');
              navigation.navigate('MainTabs', { screen: 'Trade' });
            }}
          >
            <Text style={styles.infoLabel}>Market data</Text>
            <Text style={styles.infoVal}>View details ›</Text>
          </TouchableOpacity>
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
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  txTitle: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  txDate: { fontSize: 12, color: COLORS.textSecondary, marginTop: 1 },
  txSub: { fontSize: 13, fontWeight: '700', fontVariant: ['tabular-nums'] },
  divider: { height: 1, backgroundColor: '#F3F4F6' },
  emptyText: { textAlign: 'center', color: COLORS.textSecondary, fontSize: 13, paddingVertical: 14 },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  infoLabel: { fontSize: 14, color: COLORS.textSecondary },
  infoVal: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
});
