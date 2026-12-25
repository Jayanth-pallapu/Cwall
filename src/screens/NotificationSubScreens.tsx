import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, RADII } from '../theme/tokens';
import {
  ACCOUNT_SECURITY_LOGS,
  ANNOUNCEMENT_ITEMS,
  CAMPAIGN_ITEMS,
  NEW_LISTINGS_ITEMS,
} from '../data/mockData';
import { useAppState } from '../context/AppStateContext';
import { CatInBoxIllustration } from '../components/BrandIcons';
import {
  AnimatedBottomSheet,
  ScreenSkeletonLoader,
  useBriefSkeleton,
} from '../components/Animations';
import { RootStackParamList } from '../navigation/types';

/** 1. Announcement Notifications Screen (01:26.0–01:28.0) */
export const AnnouncementNotificationsScreen: React.FC = () => {
  const navigation = useNavigation();
  const { showToast, triggerHaptic } = useAppState();
  const loading = useBriefSkeleton(330, 'announcements');
  const [selectedItem, setSelectedItem] = useState<(typeof ANNOUNCEMENT_ITEMS)[0] | null>(null);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Announcement</Text>
        <TouchableOpacity onPress={() => showToast('Announcements marked as read')} hitSlop={8}>
          <MaterialCommunityIcons name="broom" size={21} color={COLORS.textPrimary} />
        </TouchableOpacity>
      </View>

      {loading ? (
        <ScreenSkeletonLoader variant="announcements" />
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollPad}>
          {ANNOUNCEMENT_ITEMS.map((item, idx) => (
            <React.Fragment key={item.id}>
              {idx > 0 && <View style={styles.divider} />}
              <TouchableOpacity
                style={styles.announceRow}
                activeOpacity={0.75}
                onPress={() => {
                  triggerHaptic();
                  setSelectedItem(item);
                }}
              >
                <Text style={styles.announceTitle} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={styles.announceSummary} numberOfLines={2}>
                  {item.summary}
                </Text>
                <Text style={styles.announceDate}>{item.date}</Text>
              </TouchableOpacity>
            </React.Fragment>
          ))}
        </ScrollView>
      )}

      <AnimatedBottomSheet visible={!!selectedItem} onClose={() => setSelectedItem(null)} maxHeightPct={0.55}>
        {selectedItem && (
          <View>
            <View style={styles.sheetHeader}>
              <Text style={[styles.sheetTitle, { flex: 1, paddingRight: 10 }]}>
                {selectedItem.title}
              </Text>
              <TouchableOpacity onPress={() => setSelectedItem(null)}>
                <Ionicons name="close" size={22} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.announceDate}>{selectedItem.date}</Text>
            <Text style={[styles.announceSummary, { marginTop: 12, lineHeight: 21 }]}>
              {selectedItem.summary}
            </Text>
          </View>
        )}
      </AnimatedBottomSheet>
    </SafeAreaView>
  );
};

/** 2. Campaign | Reward Notifications Screen (01:28.5–01:33.5) */
export const CampaignNotificationsScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { showToast, triggerHaptic } = useAppState();
  const [subTab, setSubTab] = useState<'Campaign' | 'Reward'>('Campaign');
  const loading = useBriefSkeleton(330, subTab);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>

        {/* Centered Campaign | Reward Segmented Control */}
        <View style={styles.headerSegmentTrack}>
          {(['Campaign', 'Reward'] as const).map((tab) => {
            const active = subTab === tab;
            return (
              <TouchableOpacity
                key={tab}
                style={[styles.headerSegmentBtn, active && styles.headerSegmentBtnActive]}
                onPress={() => {
                  triggerHaptic();
                  setSubTab(tab);
                }}
              >
                <Text style={[styles.headerSegmentText, active && styles.headerSegmentTextActive]}>
                  {tab}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity onPress={() => showToast('Campaigns marked as read')} hitSlop={8}>
          <MaterialCommunityIcons name="broom" size={21} color={COLORS.textPrimary} />
        </TouchableOpacity>
      </View>

      {loading ? (
        <ScreenSkeletonLoader variant={subTab === 'Campaign' ? 'banners' : 'announcements'} />
      ) : subTab === 'Reward' ? (
        <View style={styles.emptyCenter}>
          <CatInBoxIllustration size={110} />
          <Text style={styles.emptyText}>There is no Reward</Text>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.cardsScroll}>
          {CAMPAIGN_ITEMS.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.richCard}
              activeOpacity={0.8}
              onPress={() => {
                triggerHaptic();
                navigation.navigate('MiniAppWebView', {
                  appId: item.id,
                  appName: 'Campaign Center',
                  iconBg: '#16A34A',
                  iconLabel: '🚀',
                });
              }}
            >
              <LinearGradient
                colors={[item.bannerColors[0], item.bannerColors[1]]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.bannerGraphic}
              >
                <View style={styles.bannerPill}>
                  <Text style={styles.bannerPillText}>{item.badge}</Text>
                </View>
                <Text style={styles.bannerHeadline}>{item.bannerHeadline}</Text>
                <Text style={styles.bannerSub}>{item.bannerSub}</Text>
              </LinearGradient>

              <View style={styles.richCardBody}>
                <Text style={styles.richCardTitle}>{item.title}</Text>
                <Text style={styles.richCardDesc} numberOfLines={2}>
                  {item.desc}
                </Text>
                <View style={styles.richCardFooter}>
                  <Text style={styles.announceDate}>{item.date}</Text>
                  <Text style={styles.viewDetailsLink}>View Details ›</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

/** 3. Trade Notifications Screen (01:35.0–01:37.0) */
export const TradeNotificationsScreen: React.FC = () => {
  const navigation = useNavigation();
  const { showToast } = useAppState();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Trade</Text>
        <TouchableOpacity onPress={() => showToast('Trade alerts marked as read')} hitSlop={8}>
          <MaterialCommunityIcons name="broom" size={21} color={COLORS.textPrimary} />
        </TouchableOpacity>
      </View>

      <View style={styles.emptyCenter}>
        <CatInBoxIllustration size={110} />
        <Text style={styles.emptyText}>There is no Trade</Text>
      </View>
    </SafeAreaView>
  );
};

/** 4. New Listings Notifications Screen (01:45.0–01:47.5) */
export const NewListingsNotificationsScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { showToast, triggerHaptic, setTradeSubTab } = useAppState();
  const loading = useBriefSkeleton(330, 'new-listings');

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>New Listings</Text>
        <TouchableOpacity onPress={() => showToast('New listings marked as read')} hitSlop={8}>
          <MaterialCommunityIcons name="broom" size={21} color={COLORS.textPrimary} />
        </TouchableOpacity>
      </View>

      {loading ? (
        <ScreenSkeletonLoader variant="banners" />
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.cardsScroll}>
          {NEW_LISTINGS_ITEMS.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.richCard}
              activeOpacity={0.8}
              onPress={() => {
                triggerHaptic();
                setTradeSubTab('Swap');
                navigation.navigate('MainTabs', { screen: 'Trade' });
              }}
            >
              <LinearGradient
                colors={['#111827', '#1F2937']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.bannerGraphic}
              >
                <View style={[styles.bannerPill, { backgroundColor: 'rgba(163,247,70,0.2)' }]}>
                  <Text style={[styles.bannerPillText, { color: '#A3F746' }]}>{item.tag}</Text>
                </View>
                <Text style={styles.bannerHeadline}>{item.tokens}</Text>
                <Text style={styles.bannerSub}>Zero-Fee Instant Swap & Spot Deposit</Text>
              </LinearGradient>

              <View style={styles.richCardBody}>
                <Text style={styles.richCardTitle}>{item.title}</Text>
                <Text style={styles.richCardDesc} numberOfLines={2}>
                  {item.desc}
                </Text>
                <View style={styles.richCardFooter}>
                  <Text style={styles.announceDate}>{item.date}</Text>
                  <Text style={styles.viewDetailsLink}>View Details ›</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

/** 5. Account Security Notifications Screen (01:49.0–01:50.5) */
export const AccountNotificationsScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { showToast, triggerHaptic } = useAppState();
  const loading = useBriefSkeleton(330, 'account-logs');

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Account</Text>
        <TouchableOpacity onPress={() => showToast('Account alerts marked as read')} hitSlop={8}>
          <MaterialCommunityIcons name="broom" size={21} color={COLORS.textPrimary} />
        </TouchableOpacity>
      </View>

      {loading ? (
        <ScreenSkeletonLoader variant="announcements" />
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.cardsScroll}>
          {ACCOUNT_SECURITY_LOGS.map((log) => (
            <View key={log.id} style={styles.accountCard}>
              <View style={styles.accountCardHead}>
                <Text style={styles.accountTitle}>{log.title}</Text>
                <Text style={styles.announceDate}>{log.date}</Text>
              </View>
              <Text style={styles.accountMsg}>{log.message}</Text>

              <View style={styles.metaBox}>
                <View style={styles.metaRow}>
                  <Text style={styles.metaKey}>Location:</Text>
                  <Text style={styles.metaVal}>{log.location}</Text>
                </View>
                <View style={styles.metaRow}>
                  <Text style={styles.metaKey}>Device:</Text>
                  <Text style={styles.metaVal}>{log.device}</Text>
                </View>
                <View style={styles.metaRow}>
                  <Text style={styles.metaKey}>Time:</Text>
                  <Text style={styles.metaVal}>{log.time}</Text>
                </View>
                <View style={styles.metaRow}>
                  <Text style={styles.metaKey}>IP:</Text>
                  <Text style={styles.metaVal}>{log.ip}</Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.moreFooterRow}
                onPress={() => {
                  triggerHaptic();
                  navigation.navigate('SecurityCenter');
                }}
              >
                <Text style={styles.moreFooterText}>More</Text>
                <Ionicons name="chevron-forward" size={15} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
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
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  headerTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  headerSegmentTrack: {
    flexDirection: 'row',
    backgroundColor: '#EFEFF1',
    borderRadius: RADII.pill,
    padding: 3,
  },
  headerSegmentBtn: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: RADII.pill,
  },
  headerSegmentBtnActive: {
    backgroundColor: COLORS.bgDarkCard,
  },
  headerSegmentText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  headerSegmentTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  scrollPad: { paddingHorizontal: 18, paddingBottom: 28 },
  divider: { height: 1, backgroundColor: '#F3F4F6' },
  announceRow: { paddingVertical: 15 },
  announceTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  announceSummary: {
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.textSecondary,
    marginTop: 5,
  },
  announceDate: { fontSize: 11.5, color: COLORS.textMuted, marginTop: 6 },
  emptyCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 48,
  },
  emptyText: {
    fontSize: 13.5,
    color: COLORS.textMuted,
    marginTop: 10,
  },
  cardsScroll: {
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 32,
    gap: 14,
  },
  richCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#ECEEF1',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  bannerGraphic: {
    height: 132,
    padding: 16,
    justifyContent: 'space-between',
  },
  bannerPill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  bannerPillText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  bannerHeadline: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  bannerSub: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 12,
    fontWeight: '500',
  },
  richCardBody: {
    padding: 15,
  },
  richCardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  richCardDesc: {
    fontSize: 12.5,
    lineHeight: 18,
    color: COLORS.textSecondary,
    marginTop: 5,
  },
  richCardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  viewDetailsLink: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 6,
  },
  accountCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#ECEEF1',
    padding: 16,
  },
  accountCardHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  accountTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  accountMsg: {
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.textSecondary,
    marginTop: 8,
  },
  metaBox: {
    backgroundColor: '#F7F8F9',
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
    gap: 6,
  },
  metaRow: {
    flexDirection: 'row',
  },
  metaKey: {
    width: 72,
    fontSize: 12,
    color: COLORS.textMuted,
  },
  metaVal: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  moreFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  moreFooterText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  sheetTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary },
});
