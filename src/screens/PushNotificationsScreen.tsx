import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { COLORS, RADII } from '../theme/tokens';
import { PushNotificationPrefs, useAppState } from '../context/AppStateContext';
import { ScreenSkeletonLoader, useBriefSkeleton } from '../components/Animations';

const DarkToggleSwitch: React.FC<{ value: boolean; onToggle: () => void }> = ({ value, onToggle }) => (
  <TouchableOpacity
    activeOpacity={0.8}
    onPress={onToggle}
    style={[styles.switchTrack, value && styles.switchTrackOn]}
  >
    <View style={[styles.switchThumb, value && styles.switchThumbOn]} />
  </TouchableOpacity>
);

export const PushNotificationsScreen: React.FC = () => {
  const navigation = useNavigation();
  const { pushPrefs, togglePushPref } = useAppState();
  const loading = useBriefSkeleton(330, 'push-prefs');

  const rows: {
    key: keyof PushNotificationPrefs;
    label: string;
    subtitle?: string;
  }[] = [
    {
      key: 'transactions',
      label: 'Transactions',
      subtitle: "Get notified when there's an update to your transactions",
    },
    { key: 'transfer', label: 'Transfer' },
    { key: 'buySell', label: 'Buy/Sell' },
    { key: 'cozyCard', label: 'Cozy Card' },
    { key: 'finances', label: 'Finances' },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header (01:52.0) */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="chevron-back" size={23} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Push notifications</Text>
        <View style={{ width: 23 }} />
      </View>

      {loading ? (
        <ScreenSkeletonLoader variant="toggles" />
      ) : (
        <View style={styles.body}>
          <Text style={styles.sectionTitle}>Activity</Text>

          <View style={styles.groupCard}>
            {rows.map((row, idx) => (
              <React.Fragment key={row.key}>
                {idx > 0 && <View style={styles.divider} />}
                <View style={styles.toggleRow}>
                  <View style={{ flex: 1, paddingRight: 14 }}>
                    <Text style={styles.rowTitle}>{row.label}</Text>
                    {row.subtitle && <Text style={styles.rowSubtitle}>{row.subtitle}</Text>}
                  </View>
                  <DarkToggleSwitch
                    value={pushPrefs[row.key]}
                    onToggle={() => togglePushPref(row.key)}
                  />
                </View>
              </React.Fragment>
            ))}
          </View>

          <Text style={styles.footnote}>
            Security alerts and other essential notifications can't be turned off.
          </Text>
        </View>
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
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  body: { paddingHorizontal: 18, paddingTop: 10 },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 10,
  },
  groupCard: {
    backgroundColor: '#F7F8F9',
    borderRadius: RADII.lg,
    paddingHorizontal: 16,
  },
  divider: {
    height: 1,
    backgroundColor: '#ECEEF1',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  rowSubtitle: {
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.textSecondary,
    marginTop: 3,
  },
  footnote: {
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.textMuted,
    marginTop: 14,
    paddingHorizontal: 2,
  },
  switchTrack: {
    width: 46,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#D1D5DB',
    padding: 2,
    justifyContent: 'center',
  },
  switchTrackOn: {
    backgroundColor: '#111111',
  },
  switchThumb: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FFFFFF',
  },
  switchThumbOn: {
    alignSelf: 'flex-end',
  },
});
