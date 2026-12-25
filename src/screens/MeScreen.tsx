import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, RADII } from '../theme/tokens';
import { LANGUAGES, LOCAL_CURRENCIES } from '../data/mockData';
import { useAppState } from '../context/AppStateContext';
import { AnimatedBottomSheet, FloatingLoadingHud } from '../components/Animations';
import { RootStackParamList } from '../navigation/types';

export const MeScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {
    currentAccount,
    localCurrency,
    setLocalCurrency,
    language,
    setLanguage,
    appearance,
    setAppearance,
    hapticEnabled,
    setHapticEnabled,
    triggerHaptic,
    showToast,
  } = useAppState();

  const [supportHud, setSupportHud] = useState(false);
  const [currencySheet, setCurrencySheet] = useState(false);
  const [currencyQuery, setCurrencyQuery] = useState('');
  const [languageSheet, setLanguageSheet] = useState(false);
  const [appearanceSheet, setAppearanceSheet] = useState(false);
  const [emailSheet, setEmailSheet] = useState(false);
  const [emailUpdates, setEmailUpdates] = useState(true);
  const [emailCampaigns, setEmailCampaigns] = useState(true);
  const [aboutSheet, setAboutSheet] = useState(false);
  const [vipSheet, setVipSheet] = useState(false);

  const currentLangLabel = LANGUAGES.find((l) => l.code === language)?.nativeName ?? 'English';

  const handleOpenSupport = () => {
    triggerHaptic();
    setSupportHud(true);
    setTimeout(() => {
      setSupportHud(false);
      navigation.navigate('SupportHelp');
    }, 440);
  };

  const quickItems = [
    {
      id: 'security',
      label: 'Security\ncenter',
      icon: 'shield-checkmark-outline' as const,
      onPress: () => navigation.navigate('SecurityCenter'),
    },
    {
      id: 'appaccess',
      label: 'App\naccess',
      icon: 'cash-outline' as const,
      onPress: () => navigation.navigate('AppAccess'),
    },
    {
      id: 'addressbook',
      label: 'Address\nbook',
      icon: 'book-outline' as const,
      onPress: () => navigation.navigate('AddressBook'),
    },
    {
      id: 'statement',
      label: 'Account\nstatement',
      icon: 'document-text-outline' as const,
      onPress: () => navigation.navigate('AccountStatements'),
    },
    {
      id: 'bonus',
      label: 'My\nbonus',
      icon: 'gift-outline' as const,
      onPress: () =>
        navigation.navigate('MiniAppWebView', {
          appId: 'bonus',
          appName: 'Bonus Details',
          iconBg: '#181A1F',
          iconLabel: '🎁',
        }),
    },
  ];

  return (
    <View style={styles.root}>
      <FloatingLoadingHud visible={supportHud} />

      {/* Sticky Dark Olive Header */}
      <SafeAreaView edges={['top']} style={styles.darkTopSafe}>
        <View style={styles.topBar}>
          <Text style={styles.meTitle}>Me</Text>
          <View style={{ flexDirection: 'row', gap: 16 }}>
            <TouchableOpacity onPress={handleOpenSupport} hitSlop={8}>
              <Ionicons name="headset-outline" size={20} color="#FFFFFF" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                triggerHaptic();
                navigation.navigate('ProfileSettings');
              }}
              hitSlop={8}
            >
              <Ionicons name="settings-outline" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ backgroundColor: COLORS.bgPrimary }}>
        {/* Dark Hero Profile Block */}
        <View style={styles.darkHero}>
          <View style={styles.profileRow}>
            <TouchableOpacity
              style={styles.avatarCircle}
              activeOpacity={0.8}
              onPress={() => navigation.navigate('ProfileSettings')}
            >
              <Text style={{ fontSize: 28 }}>🦆</Text>
            </TouchableOpacity>

            <View style={{ flex: 1, marginLeft: 14 }}>
              <TouchableOpacity
                onPress={() => {
                  triggerHaptic();
                  showToast(`Copied UID: ${currentAccount.uid}`);
                }}
                hitSlop={6}
              >
                <Text style={styles.uidText}>UID: {currentAccount.uid} ❐</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => navigation.navigate('ProfileSettings')}>
                <Text style={styles.nicknameText}>{currentAccount.nickname}</Text>
              </TouchableOpacity>

              <View style={styles.verifiedRow}>
                <TouchableOpacity
                  style={styles.verifiedPill}
                  onPress={() => navigation.navigate('ProfileSettings')}
                >
                  <Ionicons name="person-circle-outline" size={12} color="#D1D5DB" />
                  <Text style={styles.verifiedText}>
                    {currentAccount.verified ? 'Verified' : 'Unverified'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.qrMiniPill}
                  onPress={() => {
                    triggerHaptic();
                    navigation.navigate('Receive', { initialMode: 'Cwallet ID' });
                  }}
                  hitSlop={8}
                >
                  <Ionicons name="qr-code-outline" size={13} color="#D1D5DB" />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          <TouchableOpacity
            style={styles.vipCard}
            activeOpacity={0.8}
            onPress={() => {
              triggerHaptic();
              setVipSheet(true);
            }}
          >
            <View style={styles.vipTop}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={styles.vipBrand}>Cwallet</Text>
                <View style={styles.unlockVipPill}>
                  <Text style={styles.unlockVipText}>Unlock VIP</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={16} color="#9CA3AF" />
            </View>
            <View style={styles.vipPerksRow}>
              <View style={styles.vipPerkItem}>
                <Ionicons name="pricetag-outline" size={12} color="rgba(255,255,255,0.65)" />
                <Text style={styles.vipPerk}>Fee discounts</Text>
              </View>
              <View style={styles.vipPerkItem}>
                <Ionicons name="gift-outline" size={12} color="rgba(255,255,255,0.65)" />
                <Text style={styles.vipPerk}>Rewards</Text>
              </View>
              <View style={styles.vipPerkItem}>
                <Ionicons name="headset-outline" size={12} color="rgba(255,255,255,0.65)" />
                <Text style={styles.vipPerk}>VIP support</Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* White Rounded Sheet */}
        <View style={styles.whiteSheet}>
          <View style={styles.quickRow}>
            {quickItems.map((q) => (
              <TouchableOpacity
                key={q.id}
                style={styles.quickCell}
                onPress={() => {
                  triggerHaptic();
                  q.onPress();
                }}
              >
                <View style={styles.quickCircle}>
                  <Ionicons name={q.icon} size={20} color={COLORS.textPrimary} />
                </View>
                <Text style={styles.quickLabel}>{q.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={styles.inviteCard}
            onPress={() => navigation.navigate('ReferralCenter')}
          >
            <Ionicons name="person-add-outline" size={18} color={COLORS.textPrimary} />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.inviteTitle}>Invite friends</Text>
              <Text style={styles.inviteSub}>Invite friends and earn rewards together</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={COLORS.textMuted} />
          </TouchableOpacity>

          <Text style={styles.prefHeading}>Preferences</Text>

          <View style={styles.prefGroup}>
            <TouchableOpacity style={styles.prefRow} onPress={() => setCurrencySheet(true)}>
              <Ionicons name="globe-outline" size={19} color={COLORS.textPrimary} />
              <Text style={styles.prefLabel}>Local currency</Text>
              <Text style={styles.prefVal}>{localCurrency}</Text>
              <Ionicons name="chevron-forward" size={16} color={COLORS.textMuted} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.prefRow} onPress={() => setLanguageSheet(true)}>
              <Ionicons name="language-outline" size={19} color={COLORS.textPrimary} />
              <Text style={styles.prefLabel}>Language</Text>
              <Text style={styles.prefVal}>{currentLangLabel}</Text>
              <Ionicons name="chevron-forward" size={16} color={COLORS.textMuted} />
            </TouchableOpacity>
          </View>

          <View style={[styles.prefGroup, { marginTop: 12 }]}>
            <TouchableOpacity
              style={styles.prefRow}
              onPress={() => {
                triggerHaptic();
                setAppearanceSheet(true);
              }}
            >
              <Ionicons name="contrast-outline" size={19} color={COLORS.textPrimary} />
              <Text style={styles.prefLabel}>Appearance</Text>
              <Text style={styles.prefVal}>{appearance}</Text>
              <Ionicons name="chevron-forward" size={16} color={COLORS.textMuted} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.prefRow}
              onPress={() => {
                triggerHaptic();
                navigation.navigate('PushNotifications');
              }}
            >
              <Ionicons name="notifications-outline" size={19} color={COLORS.textPrimary} />
              <Text style={styles.prefLabel}>Push notifications</Text>
              <Ionicons name="chevron-forward" size={16} color={COLORS.textMuted} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.prefRow}
              onPress={() => {
                triggerHaptic();
                setEmailSheet(true);
              }}
            >
              <Ionicons name="mail-outline" size={19} color={COLORS.textPrimary} />
              <Text style={styles.prefLabel}>Email preferences</Text>
              <Ionicons name="chevron-forward" size={16} color={COLORS.textMuted} />
            </TouchableOpacity>

            <View style={styles.prefRow}>
              <Ionicons name="pulse-outline" size={19} color={COLORS.textPrimary} />
              <Text style={styles.prefLabel}>Haptic feedback</Text>
              <Switch
                value={hapticEnabled}
                onValueChange={setHapticEnabled}
                trackColor={{ false: '#D1D5DB', true: '#111111' }}
                thumbColor="#FFFFFF"
              />
            </View>

            <TouchableOpacity
              style={styles.prefRow}
              onPress={() => {
                triggerHaptic();
                setAboutSheet(true);
              }}
            >
              <Ionicons name="information-circle-outline" size={19} color={COLORS.textPrimary} />
              <Text style={styles.prefLabel}>About Cwallet</Text>
              <Text style={styles.prefVal}>5.6.1</Text>
              <Ionicons name="chevron-forward" size={16} color={COLORS.textMuted} />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Local Currency Bottom Sheet */}
      <AnimatedBottomSheet visible={currencySheet} onClose={() => setCurrencySheet(false)}>
        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>Local currency</Text>
          <TouchableOpacity onPress={() => setCurrencySheet(false)}>
            <Ionicons name="close" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>
        <View style={styles.sheetSearch}>
          <Ionicons name="search" size={16} color={COLORS.textMuted} />
          <TextInput
            style={styles.sheetSearchInput}
            placeholder="Search currency"
            placeholderTextColor={COLORS.textMuted}
            value={currencyQuery}
            onChangeText={setCurrencyQuery}
          />
        </View>
        <ScrollView style={{ maxHeight: 420 }} showsVerticalScrollIndicator={false}>
          {LOCAL_CURRENCIES.filter(
            (c) =>
              c.name.toLowerCase().includes(currencyQuery.toLowerCase()) ||
              c.code.toLowerCase().includes(currencyQuery.toLowerCase())
          ).map((curr) => {
            const isCurrent = curr.code === localCurrency;
            return (
              <TouchableOpacity
                key={curr.code}
                style={styles.sheetRow}
                onPress={() => {
                  triggerHaptic();
                  setLocalCurrency(curr.code);
                  setCurrencySheet(false);
                }}
              >
                <View style={[styles.currBadge, { backgroundColor: curr.badgeColor }]}>
                  <Text style={styles.currBadgeText}>{curr.symbol.slice(0, 2)}</Text>
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Text style={styles.sheetRowTitle}>{curr.name}</Text>
                    {isCurrent && (
                      <View style={styles.currentPill}>
                        <Text style={styles.currentPillText}>Current</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.sheetRowSub}>
                    {curr.code} · {curr.symbol}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </AnimatedBottomSheet>

      {/* Language Bottom Sheet */}
      <AnimatedBottomSheet visible={languageSheet} onClose={() => setLanguageSheet(false)}>
        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>Language</Text>
          <TouchableOpacity onPress={() => setLanguageSheet(false)}>
            <Ionicons name="close" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>
        <ScrollView style={{ maxHeight: 380 }} showsVerticalScrollIndicator={false}>
          {LANGUAGES.map((lang) => {
            const isCurrent = lang.code === language;
            return (
              <TouchableOpacity
                key={lang.code}
                style={styles.sheetRow}
                onPress={() => {
                  triggerHaptic();
                  setLanguage(lang.code);
                  setLanguageSheet(false);
                }}
              >
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Text style={styles.sheetRowTitle}>{lang.nativeName}</Text>
                    {isCurrent && (
                      <View style={styles.currentPill}>
                        <Text style={styles.currentPillText}>Current</Text>
                      </View>
                    )}
                  </View>
                  {lang.nativeName !== lang.englishName && (
                    <Text style={styles.sheetRowSub}>{lang.englishName}</Text>
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </AnimatedBottomSheet>

      {/* Appearance Bottom Sheet */}
      <AnimatedBottomSheet visible={appearanceSheet} onClose={() => setAppearanceSheet(false)} maxHeightPct={0.42}>
        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>Appearance</Text>
          <TouchableOpacity onPress={() => setAppearanceSheet(false)}>
            <Ionicons name="close" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>
        {(['System', 'Light', 'Dark'] as const).map((mode) => {
          const isCurrent = appearance === mode;
          return (
            <TouchableOpacity
              key={mode}
              style={styles.sheetRow}
              onPress={() => {
                triggerHaptic();
                setAppearance(mode);
                setAppearanceSheet(false);
              }}
            >
              <Text style={[styles.sheetRowTitle, { flex: 1 }]}>{mode}</Text>
              {isCurrent && (
                <View style={styles.currentPill}>
                  <Text style={styles.currentPillText}>Current</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </AnimatedBottomSheet>

      {/* Email Preferences Sheet */}
      <AnimatedBottomSheet visible={emailSheet} onClose={() => setEmailSheet(false)} maxHeightPct={0.42}>
        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>Email preferences</Text>
          <TouchableOpacity onPress={() => setEmailSheet(false)}>
            <Ionicons name="close" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>
        <View style={styles.sheetRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.sheetRowTitle}>Product updates</Text>
            <Text style={styles.sheetRowSub}>New features and listing announcements</Text>
          </View>
          <Switch
            value={emailUpdates}
            onValueChange={setEmailUpdates}
            trackColor={{ false: '#D1D5DB', true: '#111111' }}
            thumbColor="#FFFFFF"
          />
        </View>
        <View style={styles.sheetRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.sheetRowTitle}>Campaigns & rewards</Text>
            <Text style={styles.sheetRowSub}>Launchpool and bonus promotions</Text>
          </View>
          <Switch
            value={emailCampaigns}
            onValueChange={setEmailCampaigns}
            trackColor={{ false: '#D1D5DB', true: '#111111' }}
            thumbColor="#FFFFFF"
          />
        </View>
      </AnimatedBottomSheet>

      {/* VIP Perks Sheet */}
      <AnimatedBottomSheet visible={vipSheet} onClose={() => setVipSheet(false)} maxHeightPct={0.45}>
        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>Cwallet VIP Program</Text>
          <TouchableOpacity onPress={() => setVipSheet(false)}>
            <Ionicons name="close" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>
        <Text style={styles.sheetRowSub}>
          Maintain assets or 30-day trading volume to unlock lower Perps fees, boosted Savings APR, and priority 1-on-1 VIP support.
        </Text>
        <TouchableOpacity
          style={styles.vipActionBtn}
          onPress={() => {
            setVipSheet(false);
            navigation.navigate('BalanceDetail');
          }}
        >
          <Text style={styles.vipActionText}>View Asset Progress</Text>
        </TouchableOpacity>
      </AnimatedBottomSheet>

      {/* About Cwallet Sheet */}
      <AnimatedBottomSheet visible={aboutSheet} onClose={() => setAboutSheet(false)} maxHeightPct={0.42}>
        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>About Cwallet</Text>
          <TouchableOpacity onPress={() => setAboutSheet(false)}>
            <Ionicons name="close" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>
        <View style={styles.sheetRow}>
          <Text style={[styles.sheetRowTitle, { flex: 1 }]}>Current version</Text>
          <Text style={styles.sheetRowSub}>5.6.1 (Up to date)</Text>
        </View>
        <TouchableOpacity
          style={styles.sheetRow}
          onPress={() => {
            setAboutSheet(false);
            showToast('Cwallet 5.6.1 is already the latest version');
          }}
        >
          <Text style={[styles.sheetRowTitle, { flex: 1 }]}>Check for updates</Text>
          <Ionicons name="chevron-forward" size={16} color={COLORS.textMuted} />
        </TouchableOpacity>
      </AnimatedBottomSheet>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bgHeroMe },
  darkTopSafe: { backgroundColor: COLORS.bgHeroMe },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  meTitle: { color: '#FFFFFF', fontSize: 22, fontWeight: '800' },
  darkHero: { backgroundColor: COLORS.bgHeroMe, paddingHorizontal: 18, paddingBottom: 22 },
  profileRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  avatarCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  uidText: { color: 'rgba(255,255,255,0.65)', fontSize: 12 },
  nicknameText: { color: '#FFFFFF', fontSize: 22, fontWeight: '800', marginTop: 2 },
  verifiedRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 5 },
  verifiedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: RADII.pill,
  },
  verifiedText: { color: '#D1D5DB', fontSize: 11, fontWeight: '500' },
  qrMiniPill: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vipCard: {
    marginTop: 18,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: RADII.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  vipTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  vipBrand: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  unlockVipPill: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 9,
    paddingVertical: 2.5,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  unlockVipText: { color: '#E5E7EB', fontSize: 11, fontWeight: '600' },
  vipPerksRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  vipPerkItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  vipPerk: { color: 'rgba(255,255,255,0.65)', fontSize: 11 },
  whiteSheet: {
    backgroundColor: COLORS.bgPrimary,
    borderTopLeftRadius: RADII.xl,
    borderTopRightRadius: RADII.xl,
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 32,
  },
  quickRow: { flexDirection: 'row', justifyContent: 'space-between' },
  quickCell: { width: '19%', alignItems: 'center' },
  quickCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.bgSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickLabel: { fontSize: 11, color: COLORS.textPrimary, textAlign: 'center', marginTop: 6 },
  inviteCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgSecondary,
    borderRadius: RADII.lg,
    padding: 14,
    marginTop: 18,
  },
  inviteTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  inviteSub: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  prefHeading: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary, marginTop: 22, marginBottom: 10 },
  prefGroup: { backgroundColor: COLORS.bgSecondary, borderRadius: RADII.lg, paddingHorizontal: 14 },
  prefRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
  prefLabel: { flex: 1, fontSize: 14, fontWeight: '500', color: COLORS.textPrimary, marginLeft: 12 },
  prefVal: { fontSize: 13, color: COLORS.textMuted, marginRight: 6 },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sheetTitle: { fontSize: 18, fontWeight: '700', color: COLORS.textPrimary },
  sheetSearch: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgSecondary,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    height: 40,
    gap: 8,
    marginBottom: 8,
  },
  sheetSearchInput: { flex: 1, fontSize: 14, color: COLORS.textPrimary },
  sheetRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  currBadge: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  currBadgeText: { color: '#FFF', fontSize: 11, fontWeight: '700' },
  sheetRowTitle: { fontSize: 15, fontWeight: '600', color: COLORS.textPrimary },
  sheetRowSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2, lineHeight: 17 },
  currentPill: {
    borderWidth: 1,
    borderColor: COLORS.accentLimeBrand,
    backgroundColor: '#F7FEE7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  currentPillText: { fontSize: 10, fontWeight: '700', color: COLORS.profitDark },
  vipActionBtn: {
    marginTop: 18,
    height: 48,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.bgDarkCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vipActionText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
});
