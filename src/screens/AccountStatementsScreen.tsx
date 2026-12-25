import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { COLORS, RADII } from '../theme/tokens';
import { useAppState } from '../context/AppStateContext';
import { StatementClipboardIllustration } from '../components/BrandIcons';
import {
  AnimatedBottomSheet,
  SweepingArcSpinner,
  useBriefSkeleton,
} from '../components/Animations';

export const AccountStatementsScreen: React.FC = () => {
  const navigation = useNavigation();
  const { currentAccount, triggerHaptic, showToast } = useAppState();
  const loading = useBriefSkeleton(350, 'account-statements');

  const [createSheet, setCreateSheet] = useState(false);
  const [helpSheet, setHelpSheet] = useState(false);
  const [period, setPeriod] = useState<'Last 30 days' | 'Last 90 days' | '2026 YTD'>('Last 30 days');
  const [format, setFormat] = useState<'PDF' | 'CSV'>('PDF');

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Header matching 02:31.7 */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="chevron-back" size={23} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Account statements</Text>
        <TouchableOpacity
          onPress={() => {
            triggerHaptic();
            setHelpSheet(true);
          }}
          hitSlop={8}
        >
          <Ionicons name="help-circle-outline" size={21} color={COLORS.textPrimary} />
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.centerWrap}>
          <SweepingArcSpinner size={30} color="#7ED321" strokeWidth={2.8} />
        </View>
      ) : (
        <View style={styles.centerWrap}>
          <StatementClipboardIllustration size={102} />
          <Text style={styles.emptyTitle}>No records available</Text>
          <Text style={styles.emptySub}>You don't have any account statement stored.</Text>
          <TouchableOpacity
            style={styles.createBtn}
            onPress={() => {
              triggerHaptic();
              setCreateSheet(true);
            }}
          >
            <Text style={styles.createBtnText}>Create Statement</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Create Statement Bottom Sheet */}
      <AnimatedBottomSheet visible={createSheet} onClose={() => setCreateSheet(false)} maxHeightPct={0.52}>
        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>Create Statement</Text>
          <TouchableOpacity onPress={() => setCreateSheet(false)}>
            <Ionicons name="close" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>

        <Text style={styles.fieldLabel}>Date range</Text>
        <View style={styles.chipsRow}>
          {(['Last 30 days', 'Last 90 days', '2026 YTD'] as const).map((p) => (
            <TouchableOpacity
              key={p}
              style={[styles.chip, period === p && styles.chipActive]}
              onPress={() => setPeriod(p)}
            >
              <Text style={[styles.chipText, period === p && { color: '#FFFFFF' }]}>{p}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.fieldLabel, { marginTop: 14 }]}>Export format</Text>
        <View style={styles.chipsRow}>
          {(['PDF', 'CSV'] as const).map((f) => (
            <TouchableOpacity
              key={f}
              style={[styles.chip, format === f && styles.chipActive]}
              onPress={() => setFormat(f)}
            >
              <Text style={[styles.chipText, format === f && { color: '#FFFFFF' }]}>{f}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={styles.generateBtn}
          onPress={() => {
            setCreateSheet(false);
            showToast(`Generating ${format} statement (${period}) for ${currentAccount.email}`);
          }}
        >
          <Text style={styles.generateBtnText}>Generate & Send to Email</Text>
        </TouchableOpacity>
      </AnimatedBottomSheet>

      {/* Statement Help Sheet */}
      <AnimatedBottomSheet visible={helpSheet} onClose={() => setHelpSheet(false)} maxHeightPct={0.4}>
        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>About Account Statements</Text>
          <TouchableOpacity onPress={() => setHelpSheet(false)}>
            <Ionicons name="close" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>
        <Text style={styles.helpText}>
          Account statements summarize your Spot, Perps, Savings, and CozyCard balances and transaction history for tax or audit records. Generated files remain downloadable for 30 days.
        </Text>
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
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  centerWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingBottom: 56,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 14,
  },
  emptySub: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 6,
  },
  createBtn: {
    marginTop: 18,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  createBtnText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#65A30D',
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sheetTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary, marginBottom: 8 },
  chipsRow: { flexDirection: 'row', gap: 8 },
  chip: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.bgSecondary,
    alignItems: 'center',
  },
  chipActive: {
    backgroundColor: COLORS.bgDarkCard,
  },
  chipText: { fontSize: 12.5, fontWeight: '700', color: COLORS.textPrimary },
  generateBtn: {
    marginTop: 22,
    height: 48,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.bgDarkCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  generateBtnText: { color: '#FFFFFF', fontSize: 14.5, fontWeight: '700' },
  helpText: { fontSize: 13.5, lineHeight: 20, color: COLORS.textSecondary },
});
