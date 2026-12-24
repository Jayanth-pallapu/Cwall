import React, { useMemo, useState } from 'react';
import {
  Alert,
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
import { CwalletLogoBadge } from '../components/BrandIcons';
import { RootStackParamList } from '../navigation/types';

const FAQ_ITEMS = [
  'Identity Verification (KYC)',
  'How to Withdraw Crypto',
  'My Withdrawal is Successful, but Not Received',
  'How to Deposit via TRC20 / ERC20 / BSC',
  'Security & Two-Factor Authentication (2FA)',
];

const AGENT_AVATARS = [
  { id: 'a1', bg: '#FDE68A', emoji: '👩' },
  { id: 'a2', bg: '#FBCFE8', emoji: '🧑‍💻' },
  { id: 'a3', bg: '#1F2937', emoji: '🎧' },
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
        <Text style={{ fontSize: Math.round(size * 0.5) }}>{a.emoji}</Text>
      </View>
    ))}
  </View>
);

export const SupportHelpScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { currentAccount, triggerHaptic } = useAppState();
  const [query, setQuery] = useState('');

  const filteredFaqs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return FAQ_ITEMS.slice(0, 3);
    return FAQ_ITEMS.filter((item) => item.toLowerCase().includes(q));
  }, [query]);

  const handleOpenChat = () => {
    triggerHaptic();
    navigation.navigate('SupportChat');
  };

  const handleExternal = (title: string) => {
    triggerHaptic();
    Alert.alert(title, `Opening ${title}...`);
  };

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={['#DFF99B', '#F0FDE0', '#FFFFFF']}
        locations={[0, 0.34, 0.62]}
        style={styles.topGlow}
      />

      <SafeAreaView edges={['top']} style={styles.safeArea}>
        {/* Header Bar */}
        <View style={styles.headerRow}>
          <CwalletLogoBadge size={34} />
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

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Greeting */}
          <View style={styles.greetingBlock}>
            <Text style={styles.greetingTitle}>Hi {currentAccount.email}</Text>
            <Text style={styles.greetingSub}>How can we help?</Text>
          </View>

          {/* Messages / Help Card */}
          <View style={styles.card}>
            <TouchableOpacity style={styles.row} onPress={handleOpenChat} activeOpacity={0.7}>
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

          {/* Send Us a Message Card */}
          <TouchableOpacity style={[styles.card, styles.sendCard]} onPress={handleOpenChat} activeOpacity={0.75}>
            <View style={{ flex: 1 }}>
              <Text style={styles.sendTitle}>Send us a message</Text>
              <Text style={styles.sendSub}>We typically reply in under 3 minutes</Text>
            </View>
            <Ionicons name="send" size={17} color={COLORS.textPrimary} />
          </TouchableOpacity>

          {/* Quick Links Card */}
          <View style={styles.card}>
            {[
              'Help Center',
              'Telegram Official Group',
              'News Channel',
            ].map((item, idx) => (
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

          {/* Search for Help & FAQ Card */}
          <View style={[styles.card, styles.searchCard]}>
            <View style={styles.searchBar}>
              <TextInput
                style={styles.searchInput}
                placeholder="Search for help"
                placeholderTextColor={COLORS.textSecondary}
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
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FFFFFF' },
  topGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 360,
  },
  safeArea: { flex: 1 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 14,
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
    fontSize: 27,
    fontWeight: '800',
    color: '#111111',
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
    fontWeight: '600',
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
