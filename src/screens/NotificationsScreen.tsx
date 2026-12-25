import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS } from '../theme/tokens';
import { useAppState } from '../context/AppStateContext';
import { ScreenSkeletonLoader, useBriefSkeleton } from '../components/Animations';
import { RootStackParamList } from '../navigation/types';

export const NotificationsScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { unreadNotificationsCount, clearAllUnreadNotifications, triggerHaptic } = useAppState();
  const loading = useBriefSkeleton(340, 'notifications-hub');

  const categories = [
    {
      id: 'Announcement',
      title: 'Announcement',
      preview: 'Attention | Zilliqa (ZIL) Network ...',
      date: '07-24',
      color: '#0284C7',
      icon: 'megaphone-outline' as const,
      badge: 0,
      onPress: () => navigation.navigate('AnnouncementNotifications'),
    },
    {
      id: 'Campaign',
      title: 'Campaign',
      preview: '🐙 $QUID Launchpool is Official...',
      date: '08-07',
      color: '#22C55E',
      icon: 'rocket-outline' as const,
      badge: 0,
      onPress: () => navigation.navigate('CampaignNotifications'),
    },
    {
      id: 'Trade',
      title: 'Trade',
      preview: '',
      date: '',
      color: '#EC4899',
      icon: 'trending-up-outline' as const,
      badge: 0,
      onPress: () => navigation.navigate('TradeNotifications'),
    },
    {
      id: 'Transactions',
      title: 'Transactions',
      preview: 'Send',
      date: '12-22',
      color: '#14B8A6',
      icon: 'swap-horizontal-outline' as const,
      badge: unreadNotificationsCount,
      onPress: () => navigation.navigate('Transactions', { initialFilter: 'Transfer' }),
    },
    {
      id: 'New Listings',
      title: 'New Listings',
      preview: '🚀 Cwallet Weekly Listing Roun...',
      date: '08-07',
      color: '#F97316',
      icon: 'sparkles-outline' as const,
      badge: 0,
      onPress: () => navigation.navigate('NewListingsNotifications'),
    },
    {
      id: 'Account',
      title: 'Account',
      preview: 'Login from new IP',
      date: '12-01',
      color: '#65A30D',
      icon: 'person-outline' as const,
      badge: 0,
      onPress: () => navigation.navigate('AccountNotifications'),
    },
    {
      id: 'Settings',
      title: 'Settings',
      preview: '',
      date: '',
      color: '#71717A',
      icon: 'settings-outline' as const,
      badge: 0,
      onPress: () => navigation.navigate('PushNotifications'),
    },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {unreadNotificationsCount > 0
            ? `Notifications (${unreadNotificationsCount})`
            : 'Notifications'}
        </Text>
        <TouchableOpacity onPress={clearAllUnreadNotifications} hitSlop={8}>
          <MaterialCommunityIcons name="broom" size={21} color={COLORS.textPrimary} />
        </TouchableOpacity>
      </View>

      {loading ? (
        <ScreenSkeletonLoader variant="notifications" />
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={styles.row}
              activeOpacity={0.72}
              onPress={() => {
                triggerHaptic();
                cat.onPress();
              }}
            >
              <View style={[styles.iconBox, { backgroundColor: cat.color }]}>
                <Ionicons name={cat.icon} size={22} color="#FFFFFF" />
              </View>
              <View style={styles.body}>
                <View style={styles.topRow}>
                  <Text style={styles.title}>{cat.title}</Text>
                  {cat.badge > 0 ? (
                    <View style={styles.limeBadge}>
                      <Text style={styles.limeBadgeText}>{cat.badge}</Text>
                    </View>
                  ) : (
                    !!cat.date && <Text style={styles.date}>{cat.date}</Text>
                  )}
                </View>
                {(!!cat.preview || cat.badge > 0) && (
                  <View style={styles.bottomRow}>
                    <Text style={styles.preview} numberOfLines={1}>
                      {cat.preview}
                    </Text>
                    {cat.badge > 0 && !!cat.date && <Text style={styles.date}>{cat.date}</Text>}
                  </View>
                )}
              </View>
            </TouchableOpacity>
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
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, paddingVertical: 12 },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, marginLeft: 13 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 3,
  },
  title: { fontSize: 15.5, fontWeight: '700', color: COLORS.textPrimary },
  date: { fontSize: 12, color: COLORS.textMuted },
  preview: { flex: 1, fontSize: 12.5, color: COLORS.textSecondary, paddingRight: 10 },
  limeBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#7ED321',
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  limeBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
});
