import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { COLORS, RADII } from '../theme/tokens';
import { FIAT_PAY_CURRENCIES } from '../data/mockData';
import { useAppState } from '../context/AppStateContext';
import { AnimatedBottomSheet } from '../components/Animations';

export const BuySellPaymentScreen: React.FC = () => {
  const navigation = useNavigation();
  const { fiatCurrency, setFiatCurrency, triggerHaptic } = useAppState();
  const [sheetVisible, setSheetVisible] = useState(false);

  const selected = FIAT_PAY_CURRENCIES.find((c) => c.code === fiatCurrency) ?? FIAT_PAY_CURRENCIES[0];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Buy/Sell payment</Text>
        <View style={{ width: 22 }} />
      </View>

      <View style={styles.body}>
        <Text style={styles.desc}>
          Add or view accounts to receive money when you sell crypto. Accounts you add while selling also show up here.
        </Text>

        <TouchableOpacity style={styles.currencyCard} onPress={() => setSheetVisible(true)}>
          <View style={[styles.badge, { backgroundColor: selected.color }]}>
            <Text style={styles.badgeText}>{selected.symbol}</Text>
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.currCode}>{selected.code}</Text>
            <Text style={styles.currName}>{selected.name}</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={COLORS.textMuted} />
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>Receiving accounts</Text>

        {['CashPay', 'TodayPay'].map((provider) => (
          <View key={provider} style={styles.providerBlock}>
            <Text style={styles.providerTitle}>{provider}</Text>
            <TouchableOpacity
              style={styles.addCard}
              onPress={() => Alert.alert(provider, `Add a ${selected.code} receiving account under ${provider}`)}
            >
              <Ionicons name="add-circle-outline" size={20} color={COLORS.textPrimary} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.addTitle}>Add a receiving account</Text>
                <Text style={styles.addSub}>No account under {provider} yet</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={COLORS.textMuted} />
            </TouchableOpacity>
          </View>
        ))}
      </View>

      <AnimatedBottomSheet visible={sheetVisible} onClose={() => setSheetVisible(false)}>
        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>Currency</Text>
          <TouchableOpacity onPress={() => setSheetVisible(false)}>
            <Ionicons name="close" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>
        <ScrollView style={{ maxHeight: 420 }} showsVerticalScrollIndicator={false}>
          {FIAT_PAY_CURRENCIES.map((c) => {
            const isCurrent = c.code === fiatCurrency;
            return (
              <TouchableOpacity
                key={c.code}
                style={styles.sheetRow}
                onPress={() => {
                  triggerHaptic();
                  setFiatCurrency(c.code);
                  setSheetVisible(false);
                }}
              >
                <View style={[styles.badge, { backgroundColor: c.color }]}>
                  <Text style={styles.badgeText}>{c.symbol}</Text>
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Text style={styles.currCode}>{c.code}</Text>
                    {isCurrent && (
                      <View style={styles.currentPill}>
                        <Text style={styles.currentPillText}>Current</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.currName}>{c.name}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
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
  body: { paddingHorizontal: 18 },
  desc: { fontSize: 12, color: COLORS.textSecondary, lineHeight: 18, marginTop: 4 },
  currencyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgSecondary,
    borderRadius: RADII.lg,
    padding: 14,
    marginTop: 16,
  },
  badge: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: '#FFF', fontSize: 11, fontWeight: '700' },
  currCode: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  currName: { fontSize: 12, color: COLORS.textMuted },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary, marginTop: 22, marginBottom: 12 },
  providerBlock: { marginBottom: 16 },
  providerTitle: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary, marginBottom: 8 },
  addCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgSecondary,
    borderRadius: RADII.lg,
    padding: 14,
  },
  addTitle: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  addSub: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sheetTitle: { fontSize: 18, fontWeight: '700', color: COLORS.textPrimary },
  sheetRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 11 },
  currentPill: {
    borderWidth: 1,
    borderColor: COLORS.accentLimeBrand,
    backgroundColor: '#F7FEE7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  currentPillText: { fontSize: 10, fontWeight: '700', color: COLORS.profitDark },
});
