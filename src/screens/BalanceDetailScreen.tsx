import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, RADII } from '../theme/tokens';
import { useAppState } from '../context/AppStateContext';
import { TokenBadge } from '../components/BrandIcons';
import { RootStackParamList } from '../navigation/types';

export const BalanceDetailScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { balanceHidden, toggleBalanceHidden, totalBalanceUsd, portfolioAssets, triggerHaptic, setTradeSubTab } = useAppState();

  return (
    <LinearGradient
      colors={[COLORS.bgHeroBalanceStart, COLORS.bgHeroBalanceEnd]}
      style={styles.container}
    >
      <SafeAreaView edges={['top']} style={styles.headerSafe}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
            <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Balance</Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('Transactions', { initialFilter: 'Transfer' })}
            hitSlop={8}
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
                color="rgba(255,255,255,0.75)"
              />
            </TouchableOpacity>
          </View>
          <Text style={styles.heroAmount}>{balanceHidden ? '****' : `$${totalBalanceUsd.toFixed(2)}`}</Text>
          <Text style={styles.heroDelta}>{balanceHidden ? '****' : '-$0 (-0.190%) · 24h'}</Text>
        </View>
      </SafeAreaView>

      <View style={styles.sheet}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.sheetScroll}>
          <View style={styles.actionsRow}>
            <TouchableOpacity style={styles.actionItem} onPress={() => { triggerHaptic(); navigation.navigate('Receive'); }}>
              <View style={styles.actionCircle}>
                <Ionicons name="download-outline" size={20} color={COLORS.textPrimary} />
              </View>
              <Text style={styles.actionLabel}>Receive</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionItem} onPress={() => { triggerHaptic(); navigation.navigate('Send'); }}>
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
                <Ionicons name="swap-horizontal" size={20} color={COLORS.textPrimary} />
              </View>
              <Text style={styles.actionLabel}>Swap</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionItem} onPress={() => { triggerHaptic(); navigation.navigate('BuySell'); }}>
              <View style={styles.actionCircle}>
                <Ionicons name="bag-handle-outline" size={20} color={COLORS.textPrimary} />
              </View>
              <Text style={styles.actionLabel}>Buy</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Your crypto</Text>
            <Text style={styles.viewAll}>View all ›</Text>
          </View>

          {portfolioAssets.map((asset) => (
            <View key={asset.symbol} style={styles.assetRow}>
              <TokenBadge symbol={asset.symbol} color={asset.color} size={36} />
              <View style={styles.assetLeft}>
                <Text style={styles.assetSymbol}>{asset.symbol}</Text>
                <Text style={styles.assetUnit}>
                  {asset.unitPrice} · {asset.balance}
                </Text>
              </View>
              <View style={styles.assetRight}>
                <Text style={styles.assetUsd}>{balanceHidden ? '****' : asset.usdValue}</Text>
                <Text
                  style={[
                    styles.assetChange,
                    { color: asset.isPositive ? COLORS.profitDark : COLORS.lossDark },
                  ]}
                >
                  {asset.change24h}
                </Text>
              </View>
            </View>
          ))}
        </ScrollView>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerSafe: { paddingHorizontal: 18, paddingBottom: 22 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  headerTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
  heroBlock: { marginTop: 14 },
  heroLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  heroLabel: { color: 'rgba(255,255,255,0.78)', fontSize: 13 },
  heroAmount: { color: '#FFFFFF', fontSize: 38, fontWeight: '800', marginTop: 6, fontVariant: ['tabular-nums'] },
  heroDelta: { color: 'rgba(255,255,255,0.72)', fontSize: 13, marginTop: 4 },
  sheet: {
    flex: 1,
    backgroundColor: COLORS.bgPrimary,
    borderTopLeftRadius: RADII.xl,
    borderTopRightRadius: RADII.xl,
  },
  sheetScroll: { padding: 18, paddingBottom: 32 },
  actionsRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 24 },
  actionItem: { alignItems: 'center' },
  actionCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.bgCircle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: { marginTop: 6, fontSize: 12, fontWeight: '500', color: COLORS.textPrimary },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.textPrimary },
  viewAll: { fontSize: 13, color: COLORS.textSecondary },
  assetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  assetLeft: { flex: 1, marginLeft: 12 },
  assetSymbol: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  assetUnit: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  assetRight: { alignItems: 'flex-end' },
  assetUsd: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, fontVariant: ['tabular-nums'] },
  assetChange: { fontSize: 12, fontWeight: '600', marginTop: 2 },
});
