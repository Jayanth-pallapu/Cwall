import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { COLORS, RADII } from '../theme/tokens';

export const ReferralCenterScreen: React.FC = () => {
  const navigation = useNavigation();
  const [subTab, setSubTab] = useState<'Referrals' | 'Mission' | 'Rewards'>('Referrals');

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Referral Center</Text>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <Ionicons name="refresh" size={18} color={COLORS.textPrimary} />
          <Ionicons name="help-circle-outline" size={20} color={COLORS.textPrimary} />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.heroTitle}>Invite Friends to Earn</Text>
        <Text style={styles.heroHighlight}>80% Trading Commissions</Text>
        <Text style={styles.heroSub}>Earn up to 80% trading commissions</Text>

        {/* Stats Card */}
        <View style={styles.statsCard}>
          <Text style={styles.statsCardTitle}>My Invite & Earn</Text>
          <View style={styles.statsRow}>
            <View style={styles.statCol}>
              <Text style={styles.statNum}>1</Text>
              <Text style={styles.statLabel}>Invited</Text>
            </View>
            <View style={styles.statCol}>
              <Text style={styles.statNum}>0</Text>
              <Text style={styles.statLabel}>Verified</Text>
            </View>
            <View style={styles.statCol}>
              <Text style={[styles.statNum, { color: COLORS.accentBorderFocus }]}>0</Text>
              <Text style={styles.statLabel}>Deposited</Text>
            </View>
          </View>
          <Text style={styles.statsNote}>* If data isn't updating promptly, refresh the page.</Text>
        </View>

        <TouchableOpacity
          style={styles.referBtn}
          onPress={() => Alert.alert('Referral Link', 'https://cwallet.com/r/37368829 copied!')}
        >
          <Text style={styles.referBtnText}>Refer & Earn</Text>
        </TouchableOpacity>

        {/* 3 Steps */}
        <View style={styles.stepsRow}>
          {[
            { num: '1', title: 'Invite Friends', icon: 'people-outline' as const },
            { num: '2', title: 'Invite Trade', icon: 'bar-chart-outline' as const },
            { num: '3', title: 'Get Rebates', icon: 'trending-up-outline' as const },
          ].map((s) => (
            <View key={s.num} style={styles.stepItem}>
              <View style={styles.stepGraphic}>
                <Ionicons name={s.icon} size={28} color={COLORS.textPrimary} />
              </View>
              <View style={styles.stepLabelRow}>
                <View style={styles.stepBadge}>
                  <Text style={styles.stepBadgeText}>{s.num}</Text>
                </View>
                <Text style={styles.stepTitle}>{s.title}</Text>
              </View>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>My Referral</Text>
        <View style={styles.referralEmpty}>
          <Text style={{ fontSize: 13, color: COLORS.textMuted }}>Invite 1 friend · Pending verification</Text>
        </View>
      </ScrollView>

      {/* Sub-navigation */}
      <View style={styles.bottomSubNav}>
        {(['Referrals', 'Mission', 'Rewards'] as const).map((item) => {
          const active = subTab === item;
          return (
            <TouchableOpacity key={item} style={styles.subNavItem} onPress={() => setSubTab(item)}>
              <Ionicons
                name={item === 'Referrals' ? 'people' : item === 'Mission' ? 'person-add-outline' : 'cash-outline'}
                size={20}
                color={active ? COLORS.textPrimary : COLORS.textMuted}
              />
              <Text style={[styles.subNavLabel, active && { color: COLORS.textPrimary, fontWeight: '700' }]}>
                {item}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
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
  scroll: { paddingHorizontal: 18, paddingBottom: 24 },
  heroTitle: { fontSize: 22, fontWeight: '800', color: COLORS.textPrimary, textAlign: 'center', marginTop: 10 },
  heroHighlight: { fontSize: 22, fontWeight: '800', color: COLORS.accentBorderFocus, textAlign: 'center' },
  heroSub: { fontSize: 12, color: COLORS.textMuted, textAlign: 'center', marginTop: 4 },
  statsCard: {
    backgroundColor: COLORS.bgSecondary,
    borderRadius: RADII.lg,
    padding: 18,
    marginTop: 20,
  },
  statsCardTitle: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 16 },
  statCol: { alignItems: 'center' },
  statNum: { fontSize: 24, fontWeight: '800', color: COLORS.textPrimary },
  statLabel: { fontSize: 11, color: COLORS.textMuted, marginTop: 4 },
  statsNote: { fontSize: 10, color: COLORS.textMuted, marginTop: 14, textAlign: 'center' },
  referBtn: {
    backgroundColor: COLORS.accentLimeBrand,
    height: 46,
    borderRadius: RADII.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
  },
  referBtnText: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  stepsRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 22 },
  stepItem: { width: '31%', alignItems: 'center' },
  stepGraphic: {
    width: 72,
    height: 60,
    borderRadius: RADII.md,
    backgroundColor: COLORS.bgSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8 },
  stepBadge: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: COLORS.accentLimeBrand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBadgeText: { fontSize: 9, fontWeight: '800', color: COLORS.textPrimary },
  stepTitle: { fontSize: 10, fontWeight: '600', color: COLORS.textPrimary },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, marginTop: 24 },
  referralEmpty: {
    backgroundColor: COLORS.bgSecondary,
    borderRadius: RADII.md,
    padding: 18,
    marginTop: 10,
    alignItems: 'center',
  },
  bottomSubNav: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    paddingVertical: 10,
    justifyContent: 'space-around',
  },
  subNavItem: { alignItems: 'center' },
  subNavLabel: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
});
