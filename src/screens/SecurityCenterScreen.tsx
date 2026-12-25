import React, { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { COLORS, RADII } from '../theme/tokens';
import { useAppState } from '../context/AppStateContext';
import { EnhancedShieldIllustration } from '../components/BrandIcons';
import { AnimatedBottomSheet } from '../components/Animations';

const ADV_ITEMS = [
  { label: 'Withdrawal whitelist', action: 'Set up now', isGreen: true, icon: 'list-outline' as const },
  { label: 'Anti-phishing code', action: 'Set up now', isGreen: true, icon: 'shield-half-outline' as const },
  { label: 'Device Management', action: '', isGreen: false, icon: 'phone-portrait-outline' as const },
  { label: 'App lock', action: 'Set up now', isGreen: true, icon: 'lock-closed-outline' as const },
];

export const SecurityCenterScreen: React.FC = () => {
  const navigation = useNavigation();
  const {
    currentAccount,
    biometricsEnabled,
    setBiometricsEnabled,
    triggerHaptic,
    showToast,
  } = useAppState();

  const [selectedSecurityItem, setSelectedSecurityItem] = useState<string | null>(null);

  const authRows = [
    { label: 'Email', action: currentAccount.email, isGreen: false, icon: 'mail-outline' as const },
    { label: 'Phone number', action: 'Set up now', isGreen: true, icon: 'call-outline' as const },
    { label: 'Login password', action: '', isGreen: false, icon: 'lock-closed-outline' as const },
    { label: 'Passkey', action: 'Set up now', isGreen: true, icon: 'key-outline' as const },
    { label: 'Biometrics', isSwitch: true, icon: 'finger-print-outline' as const },
    { label: 'Payment PIN', action: 'Set up now', isGreen: true, icon: 'keypad-outline' as const },
    { label: 'Authenticator', action: 'Set up now', isGreen: true, icon: 'shield-checkmark-outline' as const },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Security Center</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Enhanced Protection Blue/Navy Banner with 3D Shield (02:24.5) */}
        <LinearGradient
          colors={['#0F172A', '#1E3A5F']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.protectionCard}
        >
          <View style={styles.protectionTopRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.protectionTierTag}>SECURITY LEVEL</Text>
              <Text style={styles.protectionTitle}>Enhanced Protection</Text>
            </View>
            <EnhancedShieldIllustration size={54} />
          </View>

          <TouchableOpacity
            style={styles.passkeyPromptPill}
            activeOpacity={0.8}
            onPress={() => {
              triggerHaptic();
              setSelectedSecurityItem('Passkey');
            }}
          >
            <Ionicons name="key-outline" size={14} color="#BFDBFE" />
            <Text style={styles.protectionSub}>Add a passkey for faster, safer sign-in</Text>
            <Ionicons name="chevron-forward" size={14} color="#93C5FD" style={{ marginLeft: 'auto' }} />
          </TouchableOpacity>
        </LinearGradient>

        <Text style={styles.sectionTitle}>Authentication</Text>
        <View style={styles.groupCard}>
          {authRows.map((item) =>
            item.isSwitch ? (
              <View key={item.label} style={styles.row}>
                <Ionicons name={item.icon} size={18} color={COLORS.textPrimary} />
                <Text style={styles.rowLabel}>{item.label}</Text>
                <Switch
                  value={biometricsEnabled}
                  onValueChange={(val) => {
                    triggerHaptic();
                    setBiometricsEnabled(val);
                    showToast(val ? 'Biometrics enabled' : 'Biometrics disabled');
                  }}
                  trackColor={{ false: '#D1D5DB', true: '#111111' }}
                  thumbColor="#FFFFFF"
                />
              </View>
            ) : (
              <TouchableOpacity
                key={item.label}
                style={styles.row}
                onPress={() => {
                  triggerHaptic();
                  setSelectedSecurityItem(item.label);
                }}
              >
                <Ionicons name={item.icon} size={18} color={COLORS.textPrimary} />
                <Text style={styles.rowLabel}>{item.label}</Text>
                {!!item.action && (
                  <Text style={[styles.rowAction, item.isGreen && { color: '#65A30D' }]}>
                    {item.action}
                  </Text>
                )}
                <Ionicons name="chevron-forward" size={15} color={COLORS.textMuted} />
              </TouchableOpacity>
            )
          )}
        </View>

        <Text style={styles.sectionTitle}>Advanced security</Text>
        <View style={styles.groupCard}>
          {ADV_ITEMS.map((item) => (
            <TouchableOpacity
              key={item.label}
              style={styles.row}
              onPress={() => {
                triggerHaptic();
                setSelectedSecurityItem(item.label);
              }}
            >
              <Ionicons name={item.icon} size={18} color={COLORS.textPrimary} />
              <Text style={styles.rowLabel}>{item.label}</Text>
              {!!item.action && (
                <Text style={[styles.rowAction, item.isGreen && { color: '#65A30D' }]}>
                  {item.action}
                </Text>
              )}
              <Ionicons name="chevron-forward" size={15} color={COLORS.textMuted} />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Security Item Setup Sheet */}
      <AnimatedBottomSheet
        visible={!!selectedSecurityItem}
        onClose={() => setSelectedSecurityItem(null)}
        maxHeightPct={0.42}
      >
        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>{selectedSecurityItem}</Text>
          <TouchableOpacity onPress={() => setSelectedSecurityItem(null)}>
            <Ionicons name="close" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>
        <Text style={styles.sheetDesc}>
          Configure {selectedSecurityItem} for {currentAccount.email} to strengthen withdrawal and sign-in verification.
        </Text>
        <TouchableOpacity
          style={styles.sheetBtn}
          onPress={() => {
            showToast(`${selectedSecurityItem} verification code sent`);
            setSelectedSecurityItem(null);
          }}
        >
          <Text style={styles.sheetBtnText}>Continue</Text>
        </TouchableOpacity>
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
  scroll: { paddingHorizontal: 18, paddingBottom: 32 },
  protectionCard: {
    borderRadius: RADII.lg,
    padding: 18,
    marginTop: 6,
  },
  protectionTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  protectionTierTag: {
    color: '#93C5FD',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  protectionTitle: { color: '#FFFFFF', fontSize: 19, fontWeight: '800' },
  passkeyPromptPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 14,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  protectionSub: { color: '#E2E8F0', fontSize: 12, fontWeight: '500' },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary, marginTop: 22, marginBottom: 10 },
  groupCard: { backgroundColor: COLORS.bgSecondary, borderRadius: RADII.lg, paddingHorizontal: 14 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
  rowLabel: { flex: 1, fontSize: 14, fontWeight: '500', color: COLORS.textPrimary, marginLeft: 12 },
  rowAction: { fontSize: 12, color: COLORS.textMuted, marginRight: 6, fontWeight: '600' },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sheetTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  sheetDesc: { fontSize: 13.5, lineHeight: 20, color: COLORS.textSecondary, marginBottom: 18 },
  sheetBtn: {
    height: 48,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.bgDarkCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
});
