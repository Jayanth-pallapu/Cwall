import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, RADII } from '../theme/tokens';
import { EXPLORE_APPS, POPULAR_APPS } from '../data/mockData';
import { useAppState } from '../context/AppStateContext';
import { RootStackParamList } from '../navigation/types';

export const AppsScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { authorizedApps, openOAuthPrompt, triggerHaptic } = useAppState();

  const handleOpenApp = (app: { id: string; name: string; bg: string; fg: string; label: string }) => {
    triggerHaptic();
    if (authorizedApps[app.id]) {
      navigation.navigate('MiniAppWebView', {
        appId: app.id,
        appName: app.name,
        iconBg: app.bg,
        iconLabel: app.label,
      });
    } else {
      openOAuthPrompt({
        appId: app.id,
        appName: app.name,
        publisher: 'Cwallet Ecosystem',
        iconBg: app.bg,
        iconFg: app.fg,
        iconLabel: app.label,
      });
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Apps</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Featured Hero Banner */}
        <LinearGradient
          colors={['#064E3B', '#111827', '#991B1B']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.heroBanner}
        >
          <View style={styles.vsCenter}>
            <Text style={styles.vsText}>VS</Text>
          </View>
          <View style={styles.heroBottomRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.heroTitle}>Predict Avengers vs Spider-Man</Text>
              <Text style={styles.heroSub}>Who's taking the 2026 box office crown?</Text>
            </View>
            <TouchableOpacity
              style={styles.heroOpenBtn}
              onPress={() =>
                handleOpenApp({ id: 'predict', name: 'Predict', bg: '#7C3AED', fg: '#FFF', label: 'P' })
              }
            >
              <Text style={styles.heroOpenText}>Open</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        <Text style={styles.sectionTitle}>Popular and notable</Text>
        {POPULAR_APPS.map((app) => (
          <View key={app.id} style={styles.appRow}>
            <View style={[styles.appIcon, { backgroundColor: app.bg }]}>
              <Text style={[styles.appIconText, { color: app.fg }]}>{app.label}</Text>
            </View>
            <View style={styles.appInfo}>
              <Text style={styles.appName}>{app.name}</Text>
              <Text style={styles.appDesc} numberOfLines={2}>{app.desc}</Text>
            </View>
            <TouchableOpacity style={styles.openPill} onPress={() => handleOpenApp(app)}>
              <Text style={styles.openPillText}>Open</Text>
            </TouchableOpacity>
          </View>
        ))}

        <Text style={[styles.sectionTitle, { marginTop: 22 }]}>Explore and earn</Text>
        {EXPLORE_APPS.map((app) => (
          <View key={app.id} style={styles.appRow}>
            <View style={[styles.appIcon, { backgroundColor: app.bg }]}>
              <Text style={[styles.appIconText, { color: app.fg }]}>{app.label}</Text>
            </View>
            <View style={styles.appInfo}>
              <Text style={styles.appName}>{app.name}</Text>
              <Text style={styles.appDesc} numberOfLines={2}>{app.desc}</Text>
            </View>
            <TouchableOpacity style={styles.openPill} onPress={() => handleOpenApp(app)}>
              <Text style={styles.openPillText}>Open</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPrimary },
  header: { paddingHorizontal: 18, paddingVertical: 10 },
  headerTitle: { fontSize: 22, fontWeight: '800', color: COLORS.textPrimary },
  scroll: { paddingHorizontal: 18, paddingBottom: 28 },
  heroBanner: {
    height: 164,
    borderRadius: RADII.lg,
    padding: 16,
    justifyContent: 'space-between',
    marginTop: 6,
  },
  vsCenter: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  vsText: { color: '#FFFFFF', fontSize: 40, fontWeight: '900', letterSpacing: 2 },
  heroBottomRow: { flexDirection: 'row', alignItems: 'center' },
  heroTitle: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  heroSub: { color: 'rgba(255,255,255,0.8)', fontSize: 11, marginTop: 2 },
  heroOpenBtn: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: RADII.pill,
  },
  heroOpenText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary, marginTop: 20, marginBottom: 8 },
  appRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 11 },
  appIcon: { width: 46, height: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  appIconText: { fontSize: 14, fontWeight: '800' },
  appInfo: { flex: 1, marginHorizontal: 12 },
  appName: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  appDesc: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  openPill: {
    backgroundColor: COLORS.bgSecondary,
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: RADII.pill,
  },
  openPillText: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary },
});
