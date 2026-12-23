import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { COLORS, RADII } from '../theme/tokens';
import { SegmentedSpinner } from '../components/Animations';
import { RootStackParamList } from '../navigation/types';

export const MiniAppWebViewScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RootStackParamList, 'MiniAppWebView'>>();
  const { appName, iconBg, iconLabel } = route.params;
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1100);
    return () => clearTimeout(t);
  }, []);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Top Bar with Floating Capsule */}
      <View style={styles.header}>
        <Text style={styles.title}>{appName}</Text>
        <View style={styles.capsule}>
          <Ionicons name="ellipsis-horizontal" size={16} color={COLORS.textPrimary} />
          <View style={styles.capsuleDivider} />
          <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
            <Ionicons name="radio-button-on" size={16} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.body}>
        {loading ? (
          <View style={styles.centerBox}>
            <View style={[styles.appBadge, { backgroundColor: iconBg }]}>
              <Text style={styles.appBadgeLabel}>{iconLabel}</Text>
            </View>
            <Text style={styles.loadingTitle}>{appName}</Text>
            <View style={{ marginTop: 14 }}>
              <SegmentedSpinner size={26} />
            </View>
          </View>
        ) : (
          <View style={styles.centerBox}>
            <View style={[styles.appBadge, { backgroundColor: iconBg }]}>
              <Text style={styles.appBadgeLabel}>{iconLabel}</Text>
            </View>
            <Text style={styles.readyTitle}>{appName} Connected</Text>
            <Text style={styles.readySub}>Authorized via Cwallet OAuth · Instant balance settlement</Text>
            <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
              <Text style={styles.backBtnText}>Close Mini-App</Text>
            </TouchableOpacity>
          </View>
        )}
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
    paddingVertical: 10,
  },
  title: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary },
  capsule: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgSecondary,
    borderWidth: 1,
    borderColor: COLORS.borderMedium,
    borderRadius: RADII.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 10,
  },
  capsuleDivider: { width: 1, height: 14, backgroundColor: COLORS.borderMedium },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 },
  centerBox: { alignItems: 'center' },
  appBadge: { width: 58, height: 58, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  appBadgeLabel: { fontSize: 24, color: '#FFF', fontWeight: '800' },
  loadingTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary, marginTop: 14 },
  readyTitle: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary, marginTop: 14 },
  readySub: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', marginTop: 6 },
  backBtn: {
    marginTop: 20,
    backgroundColor: COLORS.bgDarkCard,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: RADII.pill,
  },
  backBtnText: { color: COLORS.textWhite, fontWeight: '600', fontSize: 14 },
});
