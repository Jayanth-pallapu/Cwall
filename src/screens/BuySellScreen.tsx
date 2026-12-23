import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { COLORS, RADII } from '../theme/tokens';
import { SkeletonShimmer } from '../components/Animations';
import { useAppState } from '../context/AppStateContext';

const KEYPAD = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '⌫'];

export const BuySellScreen: React.FC = () => {
  const navigation = useNavigation();
  const { triggerHaptic } = useAppState();
  const [side, setSide] = useState<'Buy' | 'Sell'>('Buy');
  const [amount, setAmount] = useState('0.00');

  const handleKey = (key: string) => {
    triggerHaptic();
    if (key === '⌫') {
      setAmount((prev) => (prev.length <= 1 || prev === '0.00' ? '0.00' : prev.slice(0, -1)));
      return;
    }
    setAmount((prev) => (prev === '0.00' ? (key === '.' ? '0.' : key) : prev + key));
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Top Bar */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={styles.toggleTrack}>
          {(['Buy', 'Sell'] as const).map((item) => {
            const active = side === item;
            return (
              <TouchableOpacity
                key={item}
                style={[styles.toggleBtn, active && styles.toggleBtnActive]}
                onPress={() => {
                  triggerHaptic();
                  setSide(item);
                }}
              >
                <Text style={[styles.toggleText, active && styles.toggleTextActive]}>{item}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <View style={styles.headerRight}>
          <Ionicons name="headset-outline" size={20} color={COLORS.textPrimary} />
          <MaterialCommunityIcons name="history" size={20} color={COLORS.textPrimary} />
        </View>
      </View>

      {/* You Pay */}
      <View style={styles.payBlock}>
        <Text style={styles.fieldLabel}>You pay</Text>
        <View style={styles.payRow}>
          <View style={styles.fiatPill}>
            <View style={styles.fiatDot}>
              <Text style={styles.fiatDotText}>₹</Text>
            </View>
            <Text style={styles.fiatCode}>INR</Text>
            <Ionicons name="chevron-down" size={14} color={COLORS.textSecondary} />
          </View>
          <Text style={styles.amountText}>{amount}</Text>
        </View>
      </View>

      {/* You Receive */}
      <View style={styles.receiveBlock}>
        <Text style={styles.fieldLabel}>You receive</Text>
        <View style={styles.receiveRow}>
          <SkeletonShimmer width={90} height={28} radius={14} />
          <SkeletonShimmer width={100} height={28} radius={8} />
        </View>
      </View>

      <View style={{ flex: 1 }} />

      {/* Updating progress + CTA + Keypad */}
      <View style={styles.updatingRow}>
        <Text style={styles.updatingText}>Updating...</Text>
        <View style={styles.progressTrack}>
          <View style={styles.progressFill} />
        </View>
      </View>

      <TouchableOpacity
        style={[styles.ctaBtn, amount !== '0.00' && { backgroundColor: COLORS.bgDarkCard }]}
        disabled={amount === '0.00'}
      >
        <Text style={[styles.ctaText, amount !== '0.00' && { color: COLORS.textWhite }]}>
          Select payment method
        </Text>
      </TouchableOpacity>

      <View style={styles.keypadGrid}>
        {KEYPAD.map((k) => (
          <TouchableOpacity key={k} style={styles.keyCell} onPress={() => handleKey(k)}>
            <Text style={styles.keyText}>{k}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPrimary, paddingHorizontal: 18 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  toggleTrack: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgSecondary,
    borderRadius: RADII.pill,
    padding: 3,
  },
  toggleBtn: { paddingHorizontal: 18, paddingVertical: 6, borderRadius: RADII.pill },
  toggleBtnActive: { backgroundColor: COLORS.bgDarkCard },
  toggleText: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  toggleTextActive: { color: COLORS.textWhite },
  headerRight: { flexDirection: 'row', gap: 12 },
  payBlock: { marginTop: 22 },
  fieldLabel: { fontSize: 13, color: COLORS.textSecondary },
  payRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  fiatPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgSecondary,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: RADII.pill,
    gap: 6,
  },
  fiatDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#F97316',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fiatDotText: { color: '#FFF', fontSize: 11, fontWeight: '700' },
  fiatCode: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },
  amountText: { fontSize: 32, fontWeight: '700', color: COLORS.textMuted, fontVariant: ['tabular-nums'] },
  receiveBlock: { marginTop: 26 },
  receiveRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  updatingRow: { marginBottom: 14 },
  updatingText: { fontSize: 12, color: COLORS.textMuted, marginBottom: 6 },
  progressTrack: { height: 4, backgroundColor: COLORS.bgTertiary, borderRadius: 2, overflow: 'hidden' },
  progressFill: { width: '55%', height: '100%', backgroundColor: '#D1D5DB', borderRadius: 2 },
  ctaBtn: {
    backgroundColor: COLORS.bgTertiary,
    height: 48,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  ctaText: { fontSize: 15, fontWeight: '600', color: COLORS.textSecondary },
  keypadGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingBottom: 8 },
  keyCell: { width: '33.33%', height: 52, alignItems: 'center', justifyContent: 'center' },
  keyText: { fontSize: 22, fontWeight: '600', color: COLORS.textPrimary },
});
