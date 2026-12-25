import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, RADII } from '../theme/tokens';
import { WATCHLIST_DATA } from '../data/mockData';
import { useAppState } from '../context/AppStateContext';
import { ServiceDuotoneIcon, Sparkline7D, TokenBadge } from '../components/BrandIcons';
import { RootStackParamList } from '../navigation/types';

type MarketTab = 'Swap' | 'Perps' | 'Memes' | 'Stocks';

const SERVICE_ITEMS = [
  { id: 'card', label: 'Card' },
  { id: 'savings', label: 'Savings' },
  { id: 'referral', label: 'Referral' },
  { id: 'luckybox', label: 'Luckybox' },
  { id: 'rewards', label: 'Rewards Mall' },
  { id: 'topup', label: 'Top-up' },
  { id: 'giftcard', label: 'Gift card' },
  { id: 'all', label: 'All' },
];

export const WalletScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { balanceHidden, toggleBalanceHidden, totalBalanceUsd, triggerHaptic, setTradeSubTab, openOAuthPrompt } = useAppState();
  const [marketTab, setMarketTab] = useState<MarketTab>('Swap');
  const formattedBal = totalBalanceUsd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const [balInt, balDec] = formattedBal.split('.');

  const handleServicePress = (id: string) => {
    triggerHaptic();
    switch (id) {
      case 'card':
        navigation.navigate('CozyCard');
        break;
      case 'referral':
        navigation.navigate('ReferralCenter');
        break;
      case 'luckybox':
        navigation.navigate('Luckybox');
        break;
      case 'all':
        navigation.navigate('AllServices');
        break;
      case 'topup':
        openOAuthPrompt({
          appId: 'topup',
          appName: 'Top-up',
          publisher: 'CozyWallet',
          iconBg: '#16A34A',
          iconFg: '#FFFFFF',
          iconLabel: '⚡',
        });
        break;
      case 'giftcard':
        openOAuthPrompt({
          appId: 'giftcard',
          appName: 'Gift Card',
          publisher: 'CozyWallet',
          iconBg: '#2563EB',
          iconFg: '#FFFFFF',
          iconLabel: '🎁',
        });
        break;
      case 'rewards':
        navigation.navigate('MiniAppWebView', {
          appId: 'rewards_mall',
          appName: 'Rewards Mall',
          iconBg: '#111111',
          iconLabel: '🏆',
        });
        break;
      case 'savings':
        navigation.navigate('MiniAppWebView', {
          appId: 'savings',
          appName: 'Savings',
          iconBg: '#16A34A',
          iconLabel: '8%',
        });
        break;
    }
  };

  const handleTokenPress = (tab: MarketTab) => {
    triggerHaptic();
    setTradeSubTab(tab);
    navigation.navigate('MainTabs', { screen: 'Trade' });
  };

  const rows = WATCHLIST_DATA[marketTab];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Top Header */}
      <View style={styles.topHeader}>
        <Text style={styles.brandWordmark}>Cwallet</Text>
        <View style={styles.headerIcons}>
          <TouchableOpacity
            style={styles.headerIconBtn}
            onPress={() => {
              triggerHaptic();
              navigation.navigate('Receive');
            }}
          >
            <MaterialCommunityIcons name="line-scan" size={21} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.headerIconBtn}
            onPress={() => {
              triggerHaptic();
              navigation.navigate('Transactions', { initialFilter: 'Transfer' });
            }}
          >
            <MaterialCommunityIcons name="history" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Total Balance Hero */}
        <View style={styles.balanceSection}>
          <View style={styles.balanceLabelRow}>
            <Text style={styles.balanceLabel}>Total Balance</Text>
            <TouchableOpacity onPress={toggleBalanceHidden} hitSlop={8}>
              <Ionicons
                name={balanceHidden ? 'eye-off-outline' : 'eye-outline'}
                size={16}
                color={COLORS.textSecondary}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.balanceHeroRow}>
            <TouchableOpacity
              style={styles.balanceAmountTouch}
              activeOpacity={0.75}
              onPress={() => {
                triggerHaptic();
                navigation.navigate('BalanceDetail');
              }}
            >
              {balanceHidden ? (
                <Text style={styles.balanceInteger}>****</Text>
              ) : (
                <View style={styles.splitAmountRow}>
                  <Text style={styles.balanceInteger}>${balInt}</Text>
                  <Text style={styles.balanceDecimal}>.{balDec}</Text>
                </View>
              )}
              <Ionicons name="chevron-forward" size={18} color={COLORS.textSecondary} style={{ marginLeft: 6 }} />
            </TouchableOpacity>
            <Sparkline7D />
          </View>

          <View style={styles.pnlRow}>
            <Text style={styles.pnlMuted}>
              Total assets <Text style={styles.pnlValue}>{balanceHidden ? '****' : `$${formattedBal}`}</Text>
            </Text>
            <Text style={[styles.pnlMuted, { marginLeft: 14 }]}>
              7D PnL <Text style={styles.pnlPositive}>{balanceHidden ? '****' : '+$0.01'}</Text>
            </Text>
          </View>
        </View>

        {/* 4 Quick Actions */}
        <View style={styles.quickActionsRow}>
          <TouchableOpacity
            style={styles.quickActionItem}
            onPress={() => {
              triggerHaptic();
              navigation.navigate('Send');
            }}
          >
            <LinearGradient
              colors={['#E6F9AF', '#BEF264']}
              start={{ x: 0.15, y: 0.1 }}
              end={{ x: 0.85, y: 0.9 }}
              style={styles.quickCircle}
            >
              <Ionicons name="arrow-up-circle-outline" size={24} color={COLORS.textPrimary} />
            </LinearGradient>
            <Text style={styles.quickLabel}>Pay/Send</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickActionItem}
            onPress={() => {
              triggerHaptic();
              navigation.navigate('Receive');
            }}
          >
            <View style={styles.quickCircle}>
              <Ionicons name="download-outline" size={22} color={COLORS.textPrimary} />
            </View>
            <Text style={styles.quickLabel}>Receive</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickActionItem}
            onPress={() => {
              triggerHaptic();
              setTradeSubTab('Swap');
              navigation.navigate('MainTabs', { screen: 'Trade' });
            }}
          >
            <View style={styles.quickCircle}>
              <Ionicons name="swap-horizontal" size={22} color={COLORS.textPrimary} />
            </View>
            <Text style={styles.quickLabel}>Swap</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickActionItem}
            onPress={() => {
              triggerHaptic();
              navigation.navigate('BuySell');
            }}
          >
            <View style={styles.quickCircle}>
              <MaterialCommunityIcons name="bank-outline" size={22} color={COLORS.textPrimary} />
            </View>
            <Text style={styles.quickLabel}>Buy/Sell</Text>
          </TouchableOpacity>
        </View>

        {/* 2x4 Duotone Service Grid */}
        <View style={styles.serviceGridCard}>
          {SERVICE_ITEMS.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.serviceGridCell}
              activeOpacity={0.7}
              onPress={() => handleServicePress(item.id)}
            >
              <View style={styles.serviceIconBox}>
                <ServiceDuotoneIcon id={item.id} size={24} />
              </View>
              <Text style={styles.serviceLabel} numberOfLines={1}>
                {item.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Market Watchlist Tabs */}
        <View style={styles.marketTabsRow}>
          {(['Swap', 'Perps', 'Memes', 'Stocks'] as MarketTab[]).map((tab) => {
            const active = marketTab === tab;
            return (
              <TouchableOpacity
                key={tab}
                style={styles.marketTabBtn}
                onPress={() => {
                  triggerHaptic();
                  setMarketTab(tab);
                }}
              >
                <Text style={[styles.marketTabText, active && styles.marketTabTextActive]}>{tab}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Table Header */}
        <View style={styles.tableHeader}>
          <Text style={[styles.tableColLabel, { flex: 1 }]}>Name</Text>
          <Text style={[styles.tableColLabel, { width: 92, textAlign: 'right' }]}>Price</Text>
          <Text style={[styles.tableColLabel, { width: 78, textAlign: 'right' }]}>24h %</Text>
        </View>

        {/* Token Rows */}
        {rows.map((token) => (
          <TouchableOpacity
            key={token.symbol}
            style={styles.tokenRow}
            activeOpacity={0.7}
            onPress={() => handleTokenPress(marketTab)}
          >
            <TokenBadge symbol={token.symbol} color={token.color} label={token.badgeText} size={34} />
            <View style={styles.tokenNameCol}>
              <Text style={styles.tokenSymbol}>{token.symbol}</Text>
              <Text style={styles.tokenFullName} numberOfLines={1}>
                {token.name}
              </Text>
            </View>
            <Text style={styles.tokenPrice}>{token.price}</Text>
            <View
              style={[
                styles.changeBadge,
                { backgroundColor: token.isPositive ? COLORS.profit : COLORS.loss },
              ]}
            >
              <Text style={styles.changeBadgeText}>{token.change24h}</Text>
            </View>
          </TouchableOpacity>
        ))}

        {/* View more row */}
        <TouchableOpacity
          style={styles.viewMoreRow}
          onPress={() => handleTokenPress(marketTab)}
        >
          <View style={styles.miniAvatarStack}>
            <View style={styles.miniRing}>
              <TokenBadge symbol="BTC" color="#F7931A" size={18} />
            </View>
            <View style={[styles.miniRing, { marginLeft: -6 }]}>
              <TokenBadge symbol="ETH" color="#627EEA" size={18} />
            </View>
            <View style={[styles.miniRing, { marginLeft: -6 }]}>
              <TokenBadge symbol="SOL" color="#141414" size={18} />
            </View>
          </View>
          <Text style={styles.viewMoreText}>View more ›</Text>
        </TouchableOpacity>

        {/* Today, for you (Polymarket-style card) */}
        <View style={styles.feedSection}>
          <View style={styles.feedHeaderRow}>
            <Text style={styles.feedTitle}>Today, for you</Text>
            <Ionicons name="ellipsis-horizontal" size={18} color={COLORS.textMuted} />
          </View>

          <View style={styles.discoveryCard}>
            <View style={styles.polyMetaRow}>
              <Text style={styles.polyTag}>POLITICS</Text>
              <Text style={styles.polyDate}>• 2027-01-01</Text>
            </View>
            <Text style={styles.polyQuestion}>2026 Box Office & Macro Market Outcome?</Text>
            <View style={styles.polyButtonsRow}>
              <TouchableOpacity
                style={[styles.polyBtn, { backgroundColor: '#DCFCE7' }]}
                onPress={() => navigation.navigate('MainTabs', { screen: 'Apps' })}
              >
                <Text style={[styles.polyBtnText, { color: COLORS.profitDark }]}>Yes · $5</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.polyBtn, { backgroundColor: '#FEE2E2' }]}
                onPress={() => navigation.navigate('MainTabs', { screen: 'Apps' })}
              >
                <Text style={[styles.polyBtnText, { color: COLORS.lossDark }]}>No · $5</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.polyFootnote}>Polymarket · 2026-12-22 snapshot</Text>
          </View>

          {/* CozyCard Promo Card */}
          <View style={styles.discoveryCard}>
            <View style={styles.cardHeaderMeta}>
              <Text style={styles.cardMetaLeft}>COZYCARD</Text>
              <Text style={styles.cardMetaRight}>• USD · virtual</Text>
            </View>
            <LinearGradient
              colors={['#114B3C', '#0A2E24']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.virtualCardGraphic}
            >
              <Text style={styles.visaText}>VISA</Text>
              <Text style={styles.virtualCardSub}>USD · VIRTUAL CARD</Text>
            </LinearGradient>
            <Text style={styles.cardPromoHeadline}>Your next subscription, paid with crypto.</Text>
            <Text style={styles.cardPromoSub}>Online shopping and recurring payments.</Text>
            <View style={styles.dualBtnRow}>
              <TouchableOpacity
                style={styles.darkPillBtn}
                onPress={() => navigation.navigate('CozyCard')}
              >
                <Text style={styles.darkPillText}>Apply for card</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.greyPillBtn}
                onPress={() => navigation.navigate('CozyCard')}
              >
                <Text style={styles.greyPillText}>Fees & limits</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Fixed USDT 360d Savings Card */}
          <View style={[styles.discoveryCard, { marginBottom: 24 }]}>
            <View style={styles.cardHeaderMeta}>
              <Text style={styles.cardMetaLeft}>Fixed USDT · 360d</Text>
              <Text style={[styles.cardMetaRight, { color: COLORS.profitDark, fontWeight: '600' }]}>• 8.0% APR</Text>
            </View>
            <Text style={styles.savingsLabel}>Est. profit at maturity</Text>
            <Text style={styles.savingsProfit}>+100.00 USDT</Text>
            <Text style={styles.savingsSub}>Est. total at maturity: 1,100.00 USDT</Text>
            <View style={styles.savingsStatsRow}>
              <View style={styles.savingsStatBox}>
                <Text style={styles.savingsStatLabel}>Example investment</Text>
                <Text style={styles.savingsStatVal}>1,000 USDT</Text>
              </View>
              <View style={styles.savingsStatBox}>
                <Text style={styles.savingsStatLabel}>Lock-up period</Text>
                <Text style={styles.savingsStatVal}>360 days</Text>
              </View>
            </View>
            <View style={styles.dualBtnRow}>
              <TouchableOpacity
                style={styles.darkPillBtn}
                onPress={() => handleServicePress('savings')}
              >
                <Text style={styles.darkPillText}>Invest $100</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.greyPillBtn}
                onPress={() => handleServicePress('savings')}
              >
                <Text style={styles.greyPillText}>View</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.bgPrimary },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  brandWordmark: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: -0.6,
  },
  headerIcons: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  headerIconBtn: { padding: 4 },
  scrollContent: { paddingHorizontal: 18, paddingBottom: 24 },
  balanceSection: { marginTop: 8 },
  balanceLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  balanceLabel: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '500' },
  balanceHeroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  balanceAmountTouch: { flexDirection: 'row', alignItems: 'center' },
  splitAmountRow: { flexDirection: 'row', alignItems: 'baseline' },
  balanceInteger: {
    fontSize: 36,
    fontWeight: '800',
    color: COLORS.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  balanceDecimal: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textMuted,
    fontVariant: ['tabular-nums'],
  },
  pnlRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  pnlMuted: { fontSize: 12, color: COLORS.textMuted },
  pnlValue: { color: COLORS.textSecondary, fontWeight: '600' },
  pnlPositive: { color: COLORS.profitDark, fontWeight: '600' },

  quickActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    paddingHorizontal: 4,
  },
  quickActionItem: { alignItems: 'center', width: 72 },
  quickCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.bgCircle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickLabel: { marginTop: 6, fontSize: 12, fontWeight: '500', color: COLORS.textPrimary },

  serviceGridCard: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: COLORS.bgSecondary,
    borderRadius: RADII.lg,
    paddingVertical: 14,
    paddingHorizontal: 6,
    marginTop: 20,
  },
  serviceGridCell: {
    width: '25%',
    alignItems: 'center',
    paddingVertical: 8,
  },
  serviceIconBox: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceLabel: { marginTop: 4, fontSize: 11, color: COLORS.textPrimary, fontWeight: '500' },

  marketTabsRow: { flexDirection: 'row', alignItems: 'center', gap: 18, marginTop: 22 },
  marketTabBtn: { paddingVertical: 4 },
  marketTabText: { fontSize: 16, fontWeight: '600', color: COLORS.textMuted },
  marketTabTextActive: { color: COLORS.textPrimary, fontWeight: '700' },

  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 4,
  },
  tableColLabel: { fontSize: 11, color: COLORS.textMuted, fontWeight: '500' },
  tokenRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
  },
  tokenNameCol: { flex: 1, marginLeft: 10 },
  tokenSymbol: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  tokenFullName: { fontSize: 12, color: COLORS.textMuted, marginTop: 1 },
  tokenPrice: {
    width: 92,
    textAlign: 'right',
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
    fontVariant: ['tabular-nums'],
    marginRight: 10,
  },
  changeBadge: {
    width: 68,
    paddingVertical: 6,
    borderRadius: RADII.xs,
    alignItems: 'center',
  },
  changeBadgeText: {
    color: COLORS.textWhite,
    fontSize: 12,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  viewMoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  miniAvatarStack: { flexDirection: 'row', alignItems: 'center' },
  miniRing: {
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    backgroundColor: '#FFFFFF',
  },
  viewMoreText: { fontSize: 12, color: COLORS.textSecondary, fontWeight: '500' },

  feedSection: { marginTop: 14 },
  feedHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  feedTitle: { fontSize: 18, fontWeight: '700', color: COLORS.textPrimary },
  discoveryCard: {
    backgroundColor: COLORS.bgSecondary,
    borderRadius: RADII.lg,
    padding: 16,
    marginBottom: 14,
  },
  polyMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  polyTag: { fontSize: 11, fontWeight: '700', color: COLORS.textSecondary },
  polyDate: { fontSize: 11, color: '#2563EB', fontWeight: '600' },
  polyQuestion: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, marginTop: 6 },
  polyButtonsRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  polyBtn: { flex: 1, paddingVertical: 10, borderRadius: RADII.sm, alignItems: 'center' },
  polyBtnText: { fontSize: 13, fontWeight: '700' },
  polyFootnote: { fontSize: 11, color: COLORS.textMuted, marginTop: 10 },

  cardHeaderMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  cardMetaLeft: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary },
  cardMetaRight: { fontSize: 12, color: COLORS.textSecondary },
  virtualCardGraphic: {
    height: 112,
    borderRadius: RADII.md,
    padding: 14,
    justifyContent: 'space-between',
  },
  visaText: { color: '#FFFFFF', fontSize: 18, fontWeight: '800', fontStyle: 'italic' },
  virtualCardSub: { color: '#A7F3D0', fontSize: 11, fontWeight: '600' },
  cardPromoHeadline: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary, marginTop: 12 },
  cardPromoSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4 },
  dualBtnRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  darkPillBtn: {
    flex: 1,
    backgroundColor: COLORS.bgDarkCard,
    paddingVertical: 11,
    borderRadius: RADII.pill,
    alignItems: 'center',
  },
  darkPillText: { color: COLORS.textWhite, fontSize: 13, fontWeight: '600' },
  greyPillBtn: {
    flex: 1,
    backgroundColor: COLORS.bgTertiary,
    paddingVertical: 11,
    borderRadius: RADII.pill,
    alignItems: 'center',
  },
  greyPillText: { color: COLORS.textPrimary, fontSize: 13, fontWeight: '600' },

  savingsLabel: { fontSize: 12, color: COLORS.textSecondary },
  savingsProfit: { fontSize: 22, fontWeight: '800', color: COLORS.textPrimary, marginTop: 2 },
  savingsSub: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  savingsStatsRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  savingsStatBox: {
    flex: 1,
    backgroundColor: COLORS.bgPrimary,
    borderRadius: RADII.sm,
    padding: 10,
  },
  savingsStatLabel: { fontSize: 11, color: COLORS.textMuted },
  savingsStatVal: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary, marginTop: 3 },
});
