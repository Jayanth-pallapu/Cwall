import React, { useMemo, useRef, useState } from 'react';
import {
  Animated,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, RADII } from '../theme/tokens';
import { useAppState } from '../context/AppStateContext';
import { CcWalletBadge } from '../components/BrandIcons';
import { ScreenSkeletonLoader, useBriefSkeleton } from '../components/Animations';
import { RootStackParamList } from '../navigation/types';

const FAQ_ITEMS = [
  'Identity Verification (KYC)',
  'How to Withdraw Crypto from Cwallet: Step-by-Step Guide',
  "Why Hasn't My Deposit Arrived?",
  'How to Deposit Crypto to Cwallet: A Step-by-Step Guide',
];

const AGENT_AVATARS = [
  { id: 'a1', bg: '#BFDBFE', emoji: '🐰' },
  { id: 'a2', bg: '#FDE68A', emoji: '👩' },
  { id: 'a3', bg: '#FECACA', emoji: '🐱' },
];

export const SupportAgentStack: React.FC<{ size?: number }> = ({ size = 28 }) => (
  <View style={styles.avatarStack}>
    {AGENT_AVATARS.map((a, idx) => (
      <View
        key={a.id}
        style={[
          styles.agentAvatar,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: a.bg,
            marginLeft: idx === 0 ? 0 : -Math.round(size * 0.28),
            zIndex: AGENT_AVATARS.length - idx,
          },
        ]}
      >
        <Text style={{ fontSize: Math.round(size * 0.52) }}>{a.emoji}</Text>
      </View>
    ))}
  </View>
);

const WatermarkTilePattern: React.FC = () => (
  <View style={styles.watermarkLayer} pointerEvents="none">
    {[0, 1, 2, 3, 4].map((row) => (
      <View
        key={row}
        style={[
          styles.watermarkRow,
          { marginLeft: row % 2 === 0 ? -12 : 18 },
        ]}
      >
        {[0, 1, 2, 3, 4, 5].map((col) => (
          <View key={col} style={styles.watermarkItem}>
            <CcWalletBadge size={26} />
          </View>
        ))}
      </View>
    ))}
  </View>
);

export const SupportHelpScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { currentAccount, triggerHaptic, showToast } = useAppState();
  const [query, setQuery] = useState('');
  const loading = useBriefSkeleton(330, 'support-center');

  const scrollY = useRef(new Animated.Value(0)).current;

  const stickyTitleOpacity = scrollY.interpolate({
    inputRange: [42, 86],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const filteredFaqs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return FAQ_ITEMS;
    return FAQ_ITEMS.filter((item) => item.toLowerCase().includes(q));
  }, [query]);

  const handleOpenChat = (agentName?: string) => {
    triggerHaptic();
    navigation.navigate('SupportChat', agentName ? { agentName } : undefined);
  };

  const handleExternal = (title: string) => {
    triggerHaptic();
    showToast(`Opening ${title}...`);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.root} edges={['top']}>
        <View style={styles.skeletonCloseRow}>
          <View />
          <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={10}>
            <Ionicons name="close" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>
        <ScreenSkeletonLoader variant="support" />
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.root}>
      {/* Lime-green top glow + diagonal 'cc' wallet watermark pattern (02:04.0) */}
      <LinearGradient
        colors={['#C6F36A', '#E6FAC1', '#FFFFFF']}
        locations={[0, 0.38, 0.68]}
        style={styles.topGlow}
      >
        <WatermarkTilePattern />
      </LinearGradient>

      <SafeAreaView edges={['top']} style={styles.safeArea}>
        {/* Sticky Header Bar with Scroll-In Greeting (02:13.5–02:16.0) */}
        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            <CcWalletBadge size={28} />
            <Animated.Text
              numberOfLines={1}
              style={[styles.stickyGreetingText, { opacity: stickyTitleOpacity }]}
            >
              Hi {currentAccount.email}
            </Animated.Text>
          </View>

          <View style={styles.headerRight}>
            <SupportAgentStack size={30} />
            <TouchableOpacity
              onPress={() => {
                triggerHaptic();
                navigation.goBack();
              }}
              hitSlop={10}
              style={styles.closeBtn}
            >
              <Ionicons name="close" size={22} color={COLORS.textPrimary} />
            </TouchableOpacity>
          </View>
        </View>

        <Animated.ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          scrollEventThrottle={16}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: scrollY } } }],
            { useNativeDriver: true }
          )}
        >
          {/* Greeting */}
          <View style={styles.greetingBlock}>
            <Text style={styles.greetingTitle}>Hi {currentAccount.email}</Text>
            <Text style={styles.greetingSub}>How can we help?</Text>
          </View>

          {/* Messages / Help Card */}
          <View style={styles.card}>
            <TouchableOpacity style={styles.row} onPress={() => handleOpenChat()} activeOpacity={0.7}>
              <Text style={styles.rowText}>Messages</Text>
              <Ionicons name="chatbox-ellipses" size={18} color={COLORS.textPrimary} />
            </TouchableOpacity>
            <View style={styles.divider} />
            <TouchableOpacity
              style={styles.row}
              onPress={() => handleExternal('Help Center')}
              activeOpacity={0.7}
            >
              <Text style={styles.rowText}>Help</Text>
              <Ionicons name="help-circle" size={19} color={COLORS.textPrimary} />
            </TouchableOpacity>
          </View>

          {/* Recent Message Card — Alina (02:04.5) */}
          <TouchableOpacity
            style={[styles.card, styles.recentCard]}
            activeOpacity={0.75}
            onPress={() => handleOpenChat('Alina')}
          >
            <Text style={styles.recentCardHeading}>Recent message</Text>
            <View style={styles.recentBodyRow}>
              <View style={styles.alinaAvatar}>
                <Text style={{ fontSize: 18 }}>👩</Text>
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <View style={styles.alinaTopRow}>
                  <Text style={styles.alinaName}>Alina</Text>
                  <Text style={styles.alinaTime}>7h</Text>
                </View>
                <Text style={styles.alinaPreview} numberOfLines={1}>
                  Alina: Could you please describe ...
                </Text>
              </View>
            </View>
          </TouchableOpacity>

          {/* Send Us a Message Card */}
          <TouchableOpacity
            style={[styles.card, styles.sendCard]}
            onPress={() => handleOpenChat()}
            activeOpacity={0.75}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.sendTitle}>Send us a message</Text>
              <Text style={styles.sendSub}>We'll be back online in 3 hours</Text>
            </View>
            <Ionicons name="send" size={17} color={COLORS.textPrimary} />
          </TouchableOpacity>

          {/* Standalone Help Center Card (02:04.5) */}
          <View style={styles.card}>
            <TouchableOpacity
              style={styles.row}
              onPress={() => handleExternal('Help Center')}
              activeOpacity={0.7}
            >
              <Text style={styles.rowText}>Help Center</Text>
              <Ionicons name="open-outline" size={17} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>

          {/* Telegram & News Channel Card (02:04.5) */}
          <View style={styles.card}>
            {['Telegram Official Group', 'News Channel'].map((item, idx) => (
              <React.Fragment key={item}>
                {idx > 0 && <View style={styles.divider} />}
                <TouchableOpacity
                  style={styles.row}
                  onPress={() => handleExternal(item)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.rowText}>{item}</Text>
                  <Ionicons name="open-outline" size={17} color={COLORS.textSecondary} />
                </TouchableOpacity>
              </React.Fragment>
            ))}
          </View>

          {/* Search for Help & FAQ Card (02:15.5) */}
          <View style={[styles.card, styles.searchCard]}>
            <View style={styles.searchBar}>
              <TextInput
                style={styles.searchInput}
                placeholder="Search for help"
                placeholderTextColor={COLORS.textPrimary}
                value={query}
                onChangeText={setQuery}
              />
              <Ionicons name="search" size={18} color={COLORS.textPrimary} />
            </View>

            <View style={styles.faqList}>
              {filteredFaqs.length === 0 ? (
                <Text style={styles.emptyText}>No matching help articles found.</Text>
              ) : (
                filteredFaqs.map((faq, idx) => (
                  <TouchableOpacity
                    key={faq}
                    style={[styles.faqRow, idx === 0 && { paddingTop: 12 }]}
                    onPress={() => {
                      triggerHaptic();
                      navigation.navigate('SupportChat', { initialPrompt: faq });
                    }}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.faqText}>{faq}</Text>
                    <Ionicons name="chevron-forward" size={16} color={COLORS.textSecondary} />
                  </TouchableOpacity>
                ))
              )}
            </View>
          </View>
        </Animated.ScrollView>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FFFFFF' },
  skeletonCloseRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 12,
  },
  topGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 360,
    overflow: 'hidden',
  },
  watermarkLayer: {
    ...StyleSheet.absoluteFill,
    opacity: 0.06,
    transform: [{ rotate: '-14deg' }],
    paddingTop: 10,
    gap: 24,
  },
  watermarkRow: {
    flexDirection: 'row',
    gap: 36,
  },
  watermarkItem: {
    padding: 4,
  },
  safeArea: { flex: 1 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 12,
  },
  headerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingRight: 10,
  },
  stickyGreetingText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#111111',
    flexShrink: 1,
  },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatarStack: { flexDirection: 'row', alignItems: 'center' },
  agentAvatar: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
    gap: 12,
  },
  greetingBlock: {
    marginTop: 18,
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  greetingTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#4D5E2A',
    letterSpacing: -0.4,
  },
  greetingSub: {
    fontSize: 27,
    fontWeight: '800',
    color: '#111111',
    letterSpacing: -0.4,
    marginTop: 2,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: '#ECEEF1',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 15,
  },
  rowText: {
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.textPrimary,
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginHorizontal: 16,
  },
  recentCard: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  recentCardHeading: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 12,
  },
  recentBodyRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  alinaAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FDE68A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  alinaTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  alinaName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  alinaTime: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  alinaPreview: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  sendCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  sendTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  sendSub: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 3,
  },
  searchCard: {
    padding: 12,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: RADII.sm,
    paddingHorizontal: 12,
    height: 42,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  faqList: {
    paddingHorizontal: 4,
    paddingTop: 4,
  },
  faqRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
    gap: 12,
  },
  faqText: {
    flex: 1,
    fontSize: 14,
    color: '#1F2937',
    lineHeight: 19,
  },
  emptyText: {
    paddingVertical: 14,
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});
