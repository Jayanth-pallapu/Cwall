import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { COLORS, RADII } from '../theme/tokens';

export const CozyCardScreen: React.FC = () => {
  const navigation = useNavigation();

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>CozyCard</Text>
        <Ionicons name="headset-outline" size={20} color={COLORS.textPrimary} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* VISA & Mastercard Badges */}
        <View style={styles.brandStrip}>
          <Text style={styles.visaBadge}>VISA</Text>
          <View style={styles.mcWrap}>
            <View style={[styles.mcCircle, { backgroundColor: '#EB001B' }]} />
            <View style={[styles.mcCircle, { backgroundColor: '#F79E1B', marginLeft: -8 }]} />
          </View>
        </View>

        {/* Stacked Metallic Cards */}
        <View style={styles.cardsStack}>
          <LinearGradient colors={['#27272A', '#18181B']} style={[styles.stackedCard, { top: 0, width: '76%' }]}>
            <Text style={styles.cardBrand}>COZY</Text>
            <Text style={styles.cardTier}>USD Premium</Text>
          </LinearGradient>
          <LinearGradient colors={['#3F3F46', '#18181B']} style={[styles.stackedCard, { top: 28, width: '84%' }]}>
            <Text style={styles.cardBrand}>COZY</Text>
            <Text style={styles.cardTier}>Infinity</Text>
          </LinearGradient>
          <LinearGradient colors={['#1F2937', '#0F172A']} style={[styles.stackedCard, { top: 56, width: '92%' }]}>
            <Text style={styles.cardBrand}>COZY</Text>
            <Text style={styles.cardTier}>USD Pro</Text>
          </LinearGradient>
        </View>

        {/* Bottom Feature Sheet Card */}
        <View style={styles.infoCard}>
          <View style={styles.miniCardBadge}>
            <Text style={{ color: '#FFF', fontSize: 10, fontWeight: '700' }}>COZY</Text>
          </View>
          <Text style={styles.title}>Cozy Card</Text>
          <Text style={styles.subtitle}>Spend assets directly, anywhere.</Text>

          <View style={styles.featureList}>
            <View style={styles.featureRow}>
              <View style={styles.featureIcon}>
                <Ionicons name="card-outline" size={18} color={COLORS.profitDark} />
              </View>
              <Text style={styles.featureText}>Pay anywhere</Text>
            </View>
            <View style={styles.featureRow}>
              <View style={styles.featureIcon}>
                <Ionicons name="wallet-outline" size={18} color={COLORS.profitDark} />
              </View>
              <Text style={styles.featureText}>Top-Up Fee Savings</Text>
            </View>
            <View style={styles.featureRow}>
              <View style={styles.featureIcon}>
                <Ionicons name="bag-handle-outline" size={18} color={COLORS.profitDark} />
              </View>
              <Text style={styles.featureText}>Rewards Mall</Text>
            </View>
          </View>

          <View style={styles.merchantStrip}>
            {['X', 'f', '▶', '♪', 'N'].map((m, idx) => (
              <View key={idx} style={styles.merchantPill}>
                <Text style={styles.merchantText}>{m}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.applyBtn}
          onPress={() => Alert.alert('Apply for CozyCard', 'Select USD Virtual or Physical card tier')}
        >
          <Text style={styles.applyBtnText}>Apply a card</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgSecondary },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  headerTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  scroll: { paddingHorizontal: 18, paddingBottom: 24 },
  brandStrip: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16, marginTop: 8 },
  visaBadge: { fontSize: 16, fontWeight: '900', color: '#1E3A8A', fontStyle: 'italic' },
  mcWrap: { flexDirection: 'row', alignItems: 'center' },
  mcCircle: { width: 18, height: 18, borderRadius: 9, opacity: 0.9 },
  cardsStack: { height: 184, alignItems: 'center', marginTop: 14, position: 'relative' },
  stackedCard: {
    position: 'absolute',
    height: 112,
    borderRadius: RADII.md,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  cardBrand: { color: '#FFFFFF', fontSize: 14, fontWeight: '800', letterSpacing: 1 },
  cardTier: { color: 'rgba(255,255,255,0.7)', fontSize: 11, marginTop: 4 },
  infoCard: {
    backgroundColor: COLORS.bgPrimary,
    borderRadius: RADII.xl,
    padding: 20,
    alignItems: 'center',
    marginTop: 8,
  },
  miniCardBadge: {
    width: 48,
    height: 30,
    borderRadius: 6,
    backgroundColor: '#18181B',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.textPrimary },
  subtitle: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4 },
  featureList: { width: '100%', marginTop: 18, gap: 10 },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgSecondary,
    padding: 14,
    borderRadius: RADII.md,
    gap: 12,
  },
  featureIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#ECFCCB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  merchantStrip: { flexDirection: 'row', gap: 16, marginTop: 18 },
  merchantPill: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.bgSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  merchantText: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  footer: { paddingHorizontal: 18, paddingVertical: 12, backgroundColor: COLORS.bgPrimary },
  applyBtn: {
    backgroundColor: COLORS.bgDarkCard,
    height: 50,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyBtnText: { color: COLORS.textWhite, fontSize: 15, fontWeight: '600' },
});
