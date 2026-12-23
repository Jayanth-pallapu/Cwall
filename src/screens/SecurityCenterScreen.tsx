import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { COLORS, RADII } from '../theme/tokens';

const AUTH_ITEMS = [
  { label: 'Email', action: 'Set up now', isGreen: true, icon: 'mail-outline' as const },
  { label: 'Phone number', action: '+91 ***630', isGreen: false, icon: 'phone-portrait-outline' as const },
  { label: 'Login password', action: '', isGreen: false, icon: 'lock-closed-outline' as const },
  { label: 'Passkey', action: 'Set up now', isGreen: true, icon: 'key-outline' as const },
  { label: 'Payment PIN', action: '', isGreen: false, icon: 'keypad-outline' as const },
  { label: 'Authenticator', action: 'Set up now', isGreen: true, icon: 'shield-outline' as const },
];

const ADV_ITEMS = [
  { label: 'Withdrawal whitelist', action: 'Set up now', isGreen: true, icon: 'list-outline' as const },
  { label: 'Anti-phishing code', action: 'Set up now', isGreen: true, icon: 'fish-outline' as const },
  { label: 'Device Management', action: '', isGreen: false, icon: 'laptop-outline' as const },
  { label: 'App lock', action: 'Set up now', isGreen: true, icon: 'lock-open-outline' as const },
];

export const SecurityCenterScreen: React.FC = () => {
  const navigation = useNavigation();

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
        <View style={styles.protectionCard}>
          <Text style={styles.protectionTitle}>Standard Protection</Text>
          <View style={styles.protectionSubRow}>
            <Ionicons name="mail-outline" size={14} color="#D1D5DB" />
            <Text style={styles.protectionSub}>Verify your primary email.</Text>
            <Ionicons name="chevron-forward" size={14} color="#9CA3AF" style={{ marginLeft: 'auto' }} />
          </View>
        </View>

        <Text style={styles.sectionTitle}>Authentication</Text>
        <View style={styles.groupCard}>
          {AUTH_ITEMS.map((item) => (
            <TouchableOpacity key={item.label} style={styles.row}>
              <Ionicons name={item.icon} size={18} color={COLORS.textPrimary} />
              <Text style={styles.rowLabel}>{item.label}</Text>
              {!!item.action && (
                <Text style={[styles.rowAction, item.isGreen && { color: COLORS.accentBorderFocus }]}>
                  {item.action}
                </Text>
              )}
              <Ionicons name="chevron-forward" size={15} color={COLORS.textMuted} />
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Advanced security</Text>
        <View style={styles.groupCard}>
          {ADV_ITEMS.map((item) => (
            <TouchableOpacity key={item.label} style={styles.row}>
              <Ionicons name={item.icon} size={18} color={COLORS.textPrimary} />
              <Text style={styles.rowLabel}>{item.label}</Text>
              {!!item.action && (
                <Text style={[styles.rowAction, item.isGreen && { color: COLORS.accentBorderFocus }]}>
                  {item.action}
                </Text>
              )}
              <Ionicons name="chevron-forward" size={15} color={COLORS.textMuted} />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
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
    backgroundColor: '#1F2124',
    borderRadius: RADII.lg,
    padding: 18,
    marginTop: 6,
  },
  protectionTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
  protectionSubRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 14 },
  protectionSub: { color: '#D1D5DB', fontSize: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary, marginTop: 22, marginBottom: 10 },
  groupCard: { backgroundColor: COLORS.bgSecondary, borderRadius: RADII.lg, paddingHorizontal: 14 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 15 },
  rowLabel: { flex: 1, fontSize: 14, fontWeight: '500', color: COLORS.textPrimary, marginLeft: 12 },
  rowAction: { fontSize: 12, color: COLORS.textMuted, marginRight: 6, fontWeight: '600' },
});
