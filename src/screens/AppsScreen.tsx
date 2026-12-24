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
          colors={['#064E3B', '#111827', '#7F1D1D']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.heroBanner}
        >
          <View style={styles.bannerDecoLeft} />
          <View style={styles.bannerDecoRight} />
          <View style={styles.vsCenter}>
            <Text style={styles.vsSubTopLeft}>AVENGERS</Text>
            <Text style={styles.vsText}>VS</Text>
            <Text style={styles.vsSubBotRight}>SPIDER-MAN</Text>
          </View>
          <View style={styles.heroBottomRow}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={styles.heroTitle} numberOfLines={1}>Predict Avengers vs Spider-Man</Text>
              <Text style={styles.heroSub} numberOfLines={1}>Who's taking the 2026 box office crown?</Text>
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
        <View style={styles.listGroup}>
          {POPULAR_APPS.map((app) => (
            <TouchableOpacity
              key={app.id}
              style={styles.appRow}
              activeOpacity={0.75}
              onPress={() => handleOpenApp(app)}
            >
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
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Explore and earn</Text>
        <View style={styles.listGroup}>
          {EXPLORE_APPS.map((app) => (
            <TouchableOpacity
              key={app.id}
              style={styles.appRow}
              activeOpacity={0.75}
              onPress={() => handleOpenApp(app)}
            >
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
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPrimary },
  header: { paddingHorizontal: 18, paddingTop: 10, paddingBottom: 12 },
  headerTitle: { fontSize: 24, fontWeight: '800', color: COLORS.textPrimary, letterSpacing: -0.4 },
  scroll: { paddingHorizontal: 18, paddingBottom: 32 },
  heroBanner: {
    height: 174,
    borderRadius: 18,
    padding: 16,
    justifyContent: 'space-between',
    marginTop: 4,
    overflow: 'hidden',
  },
  bannerDecoLeft: {
    position: 'absolute',
    left: -30,
    top: -10,
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 14,
    borderColor: 'rgba(134, 239, 172, 0.28)',
  },
  bannerDecoRight: {
    position: 'absolute',
    right: -30,
    top: -20,
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 12,
    borderColor: 'rgba(248, 113, 113, 0.28)',
  },
  vsCenter: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14 },
  vsSubTopLeft: { color: 'rgba(255,255,255,0.8)', fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  vsText: { color: '#FFFFFF', fontSize: 44, fontWeight: '900', letterSpacing: 2 },
  vsSubBotRight: { color: 'rgba(255,255,255,0.8)', fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  heroBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.32)',
    marginHorizontal: -16,
    marginBottom: -16,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  heroTitle: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  heroSub: { color: 'rgba(255,255,255,0.82)', fontSize: 11, marginTop: 2 },
  heroOpenBtn: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 18,
    paddingVertical: 7,
    borderRadius: RADII.pill,
  },
  heroOpenText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginTop: 22,
    marginBottom: 8,
    letterSpacing: -0.3,
  },
  listGroup: { gap: 2 },
  appRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 11 },
  appIcon: {
    width: 50,
    height: 50,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  appIconText: { fontSize: 14, fontWeight: '900' },
  appInfo: { flex: 1, marginHorizontal: 12 },
  appName: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  appDesc: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2, lineHeight: 16 },
  openPill: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 18,
    paddingVertical: 7,
    borderRadius: RADII.pill,
  },
  openPillText: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },
});
