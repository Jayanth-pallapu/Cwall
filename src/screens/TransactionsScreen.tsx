import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { COLORS, RADII } from '../theme/tokens';
import { useAppState } from '../context/AppStateContext';
import { CatInBoxIllustration } from '../components/BrandIcons';
import { RootStackParamList } from '../navigation/types';

type FilterType = 'Transfer' | 'Buy/Sell' | 'CozyCard' | 'Finances';

export const TransactionsScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RootStackParamList, 'Transactions'>>();
  const [filter, setFilter] = useState<FilterType>(route.params?.initialFilter ?? 'Transfer');
  const { transactions } = useAppState();

  const items = transactions.filter((t) => t.category === filter);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Transactions</Text>
        <MaterialCommunityIcons name="broom" size={20} color={COLORS.textPrimary} />
      </View>

      <View style={styles.filterRow}>
        {(['Transfer', 'Buy/Sell', 'CozyCard', 'Finances'] as FilterType[]).map((f) => {
          const active = filter === f;
          return (
            <TouchableOpacity
              key={f}
              style={[styles.filterPill, active && styles.filterPillActive]}
              onPress={() => setFilter(f)}
            >
              <Text style={[styles.filterText, active && styles.filterTextActive]}>{f}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {items.length === 0 ? (
        <View style={styles.emptyWrap}>
          <CatInBoxIllustration size={108} />
          <Text style={styles.emptyText}>There is no Transactions</Text>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 28 }}>
          {items.map((tx) => {
            const isRecv = tx.direction === 'Receive';
            return (
              <View key={tx.id} style={styles.txRow}>
                <Ionicons
                  name={isRecv ? 'arrow-down' : 'arrow-up'}
                  size={18}
                  color={isRecv ? COLORS.profitDark : '#EA580C'}
                />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.txTitle}>{tx.title}</Text>
                  <Text style={styles.txSub}>{tx.subtitle}</Text>
                </View>
                <Text style={styles.txDate}>{tx.date}</Text>
              </View>
            );
          })}
        </ScrollView>
      )}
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
  filterPill: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: RADII.pill, backgroundColor: COLORS.bgSecondary },
  filterPillActive: { backgroundColor: COLORS.bgDarkCard },
  filterText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  filterTextActive: { color: COLORS.textWhite },
  txRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, paddingVertical: 13 },
  txTitle: { fontSize: 15, fontWeight: '600', color: COLORS.textPrimary },
  txSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  txDate: { fontSize: 12, color: COLORS.textMuted },
  emptyWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { fontSize: 13, color: COLORS.textMuted, marginTop: 8 },
});
