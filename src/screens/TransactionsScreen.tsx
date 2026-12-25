import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { COLORS, RADII } from '../theme/tokens';
import { TransactionItem } from '../data/mockData';
import { useAppState } from '../context/AppStateContext';
import { CatInBoxIllustration } from '../components/BrandIcons';
import { AnimatedBottomSheet, ScreenSkeletonLoader, useBriefSkeleton } from '../components/Animations';
import { RootStackParamList } from '../navigation/types';

type FilterType = 'Transfer' | 'Buy/Sell' | 'CozyCard' | 'Finances';

export const TransactionsScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RootStackParamList, 'Transactions'>>();
  const [filter, setFilter] = useState<FilterType>(route.params?.initialFilter ?? 'Transfer');
  const [selectedTx, setSelectedTx] = useState<TransactionItem | null>(null);

  const { transactions, unreadTxIds, clearAllUnreadNotifications, triggerHaptic } = useAppState();
  const loading = useBriefSkeleton(310, filter);

  const items = transactions.filter((t) => t.category === filter);
  const unreadInFilter = items.filter((t) => unreadTxIds.includes(t.id)).length;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {unreadInFilter > 0 ? `Transactions (${unreadInFilter})` : 'Transactions'}
        </Text>
        <TouchableOpacity onPress={clearAllUnreadNotifications} hitSlop={8}>
          <MaterialCommunityIcons name="broom" size={21} color={COLORS.textPrimary} />
        </TouchableOpacity>
      </View>

      <View style={styles.filterRow}>
        {(['Transfer', 'Buy/Sell', 'CozyCard', 'Finances'] as FilterType[]).map((f) => {
          const active = filter === f;
          return (
            <TouchableOpacity
              key={f}
              style={[styles.filterPill, active && styles.filterPillActive]}
              onPress={() => {
                triggerHaptic();
                setFilter(f);
              }}
            >
              <Text style={[styles.filterText, active && styles.filterTextActive]}>{f}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {loading ? (
        <ScreenSkeletonLoader variant="transactions" />
      ) : items.length === 0 ? (
        <View style={styles.emptyWrap}>
          <CatInBoxIllustration size={108} />
          <Text style={styles.emptyText}>There is no Transactions</Text>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 28 }}>
          {items.map((tx) => {
            const isRecv = tx.direction === 'Receive';
            const isUnread = unreadTxIds.includes(tx.id);
            return (
              <TouchableOpacity
                key={tx.id}
                style={styles.txRow}
                activeOpacity={0.75}
                onPress={() => {
                  triggerHaptic();
                  setSelectedTx(tx);
                }}
              >
                <View style={styles.iconCircle}>
                  <Ionicons
                    name={isRecv ? 'arrow-down-outline' : 'arrow-up-outline'}
                    size={18}
                    color={isRecv ? COLORS.profitDark : COLORS.textPrimary}
                  />
                  {isUnread && <View style={styles.unreadDot} />}
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <View style={styles.txTopRow}>
                    <Text style={styles.txTitle}>{tx.title}</Text>
                    <Text style={styles.txDate}>
                      {tx.date} {tx.time ?? ''}
                    </Text>
                  </View>
                  <Text style={styles.txSub}>{tx.subtitle}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}

      {/* Transaction Receipt Detail Sheet */}
      <AnimatedBottomSheet visible={!!selectedTx} onClose={() => setSelectedTx(null)} maxHeightPct={0.45}>
        {selectedTx && (
          <View>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>{selectedTx.title} Receipt</Text>
              <TouchableOpacity onPress={() => setSelectedTx(null)}>
                <Ionicons name="close" size={22} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>
            <View style={styles.receiptRow}>
              <Text style={styles.receiptLabel}>Category</Text>
              <Text style={styles.receiptVal}>{selectedTx.category}</Text>
            </View>
            <View style={styles.receiptRow}>
              <Text style={styles.receiptLabel}>Details</Text>
              <Text style={styles.receiptVal}>{selectedTx.subtitle}</Text>
            </View>
            <View style={styles.receiptRow}>
              <Text style={styles.receiptLabel}>Timestamp</Text>
              <Text style={styles.receiptVal}>
                2026-{selectedTx.date} {selectedTx.time ?? '12:00'}
              </Text>
            </View>
            <View style={styles.receiptRow}>
              <Text style={styles.receiptLabel}>Status</Text>
              <Text style={[styles.receiptVal, { color: COLORS.profitDark }]}>Succeeded</Text>
            </View>
          </View>
        )}
      </AnimatedBottomSheet>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPrimary },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  headerTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  filterRow: { flexDirection: 'row', paddingHorizontal: 18, gap: 8, marginBottom: 12 },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.bgSecondary,
  },
  filterPillActive: { backgroundColor: COLORS.bgDarkCard },
  filterText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  filterTextActive: { color: COLORS.textWhite },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 13,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  unreadDot: {
    position: 'absolute',
    top: 1,
    right: 1,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#7ED321',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  txTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  txTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  txSub: { fontSize: 12.5, color: COLORS.textSecondary, marginTop: 3 },
  txDate: { fontSize: 12, color: COLORS.textMuted },
  emptyWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 48 },
  emptyText: { fontSize: 13.5, color: COLORS.textMuted, marginTop: 8 },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sheetTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  receiptLabel: { fontSize: 13, color: COLORS.textSecondary },
  receiptVal: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary, maxWidth: '68%', textAlign: 'right' },
});
