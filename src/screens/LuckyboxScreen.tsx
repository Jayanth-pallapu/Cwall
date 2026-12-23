import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { COLORS, RADII } from '../theme/tokens';
import { CatInBoxIllustration, LuckyboxCubeGraphic } from '../components/BrandIcons';
import { AnimatedBottomSheet } from '../components/Animations';

export const LuckyboxScreen: React.FC = () => {
  const navigation = useNavigation();
  const [tab, setTab] = useState<'Sent' | 'Claimed'>('Sent');
  const [infoVisible, setInfoVisible] = useState(false);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setInfoVisible(true)} hitSlop={8}>
          <Ionicons name="information-circle-outline" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Send a Luckybox</Text>
        <Text style={styles.subtitle}>Send crypto with a personal touch.</Text>

        <View style={styles.cubeWrap}>
          <LuckyboxCubeGraphic size={172} />
        </View>

        <View style={styles.ctaRow}>
          <TouchableOpacity
            style={styles.claimBtn}
            onPress={() => Alert.alert('Claim Luckybox', 'Enter Luckybox code to claim crypto')}
          >
            <Text style={styles.claimBtnText}>Claim Box</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.sendBtn}
            onPress={() => Alert.alert('Send Luckybox', 'Choose asset, total amount, and number of recipients')}
          >
            <Text style={styles.sendBtnText}>Send Luckybox</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.tabsRow}>
          {(['Sent', 'Claimed'] as const).map((t) => (
            <TouchableOpacity key={t} onPress={() => setTab(t)}>
              <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>{t}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.emptyWrap}>
          <CatInBoxIllustration size={108} />
          <Text style={styles.emptyTitle}>
            {tab === 'Sent' ? "You haven't sent a Luckybox" : "You haven't claimed a Luckybox"}
          </Text>
          <Text style={styles.emptySub}>
            {tab === 'Sent' ? 'Send your first Luckybox now' : 'Claimed Luckyboxes show up here'}
          </Text>
        </View>
      </ScrollView>

      {/* Luckybox Features Info Sheet */}
      <AnimatedBottomSheet visible={infoVisible} onClose={() => setInfoVisible(false)}>
        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>Luckybox—Send crypto to friends</Text>
          <TouchableOpacity onPress={() => setInfoVisible(false)}>
            <Ionicons name="close" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>
        <View style={{ alignItems: 'center', marginVertical: 14 }}>
          <LuckyboxCubeGraphic size={120} />
        </View>
        <Text style={styles.featuresHeading}>Luckybox Features</Text>
        {['Fast and Secure', 'Multiple Claim Options', 'Customizable Content'].map((feat) => (
          <View key={feat} style={styles.featureRow}>
            <Ionicons name="checkmark-circle-outline" size={18} color={COLORS.accentBorderFocus} />
            <Text style={styles.featureText}>{feat}</Text>
          </View>
        ))}
      </AnimatedBottomSheet>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPrimary, paddingHorizontal: 18 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 },
  scroll: { paddingBottom: 32 },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.textPrimary, textAlign: 'center', marginTop: 6 },
  subtitle: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', marginTop: 4 },
  cubeWrap: { alignItems: 'center', marginVertical: 22 },
  ctaRow: { flexDirection: 'row', gap: 12 },
  claimBtn: {
    flex: 1,
    height: 46,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.borderMedium,
    alignItems: 'center',
    justifyContent: 'center',
  },
  claimBtnText: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  sendBtn: {
    flex: 1,
    height: 46,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.bgDarkCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnText: { fontSize: 14, fontWeight: '600', color: COLORS.textWhite },
  tabsRow: { flexDirection: 'row', gap: 20, marginTop: 28 },
  tabText: { fontSize: 15, fontWeight: '600', color: COLORS.textMuted },
  tabTextActive: { color: COLORS.textPrimary, fontWeight: '700' },
  emptyWrap: { alignItems: 'center', marginTop: 32 },
  emptyTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, marginTop: 10 },
  emptySub: { fontSize: 12, color: COLORS.textMuted, marginTop: 4 },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sheetTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary, flex: 1 },
  featuresHeading: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 10 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  featureText: { fontSize: 14, color: COLORS.textSecondary },
});
