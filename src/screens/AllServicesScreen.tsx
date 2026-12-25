import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, RADII } from '../theme/tokens';
import { RootStackParamList } from '../navigation/types';
import { useAppState } from '../context/AppStateContext';
import { ServiceDuotoneIcon } from '../components/BrandIcons';

const SECTIONS = [
  {
    title: 'On homepage',
    rightLabel: '7/7',
    useDuotone: true,
    items: [
      { id: 'card', label: 'Card', icon: 'card-outline' as const },
      { id: 'savings', label: 'Savings', icon: 'cash-outline' as const },
      { id: 'referral', label: 'Referral', icon: 'person-add-outline' as const },
      { id: 'luckybox', label: 'Luckybox', icon: 'cube-outline' as const },
      { id: 'rewards', label: 'Rewards Mall', icon: 'trophy-outline' as const },
      { id: 'topup', label: 'Top-up', icon: 'phone-portrait-outline' as const },
      { id: 'giftcard', label: 'Gift card', icon: 'gift-outline' as const },
    ],
  },
  {
    title: 'Money',
    items: [
      { id: 'pay', label: 'Pay', icon: 'arrow-up-circle-outline' as const },
      { id: 'receive', label: 'Receive', icon: 'download-outline' as const },
      { id: 'request', label: 'Request', icon: 'receipt-outline' as const },
      { id: 'swap', label: 'Swap', icon: 'swap-horizontal' as const },
      { id: 'buysell', label: 'Buy/sell', icon: 'business-outline' as const },
      { id: 'card', label: 'Card', icon: 'card-outline' as const },
      { id: 'bulk', label: 'Bulk payment', icon: 'layers-outline' as const },
    ],
  },
  {
    title: 'Spend',
    items: [
      { id: 'topup', label: 'Top-up', icon: 'phone-portrait-outline' as const },
      { id: 'giftcard', label: 'Gift card', icon: 'gift-outline' as const },
      { id: 'tipbox', label: 'Tip box', icon: 'heart-outline' as const },
      { id: 'luckybox', label: 'Luckybox', icon: 'cube-outline' as const },
      { id: 'airdrop', label: 'Airdrop', icon: 'airplane-outline' as const },
    ],
  },
  {
    title: 'Earn',
    items: [
      { id: 'savings', label: 'Savings', icon: 'cash-outline' as const },
      { id: 'launchpool', label: 'Launchpool', icon: 'rocket-outline' as const },
      { id: 'loan', label: 'Loan', icon: 'wallet-outline' as const },
      { id: 'autobuy', label: 'Auto-buy', icon: 'repeat-outline' as const },
      { id: 'activities', label: 'Activities', icon: 'sparkles-outline' as const },
      { id: 'rewards', label: 'Rewards Mall', icon: 'trophy-outline' as const },
    ],
  },
  {
    title: 'Trade',
    items: [
      { id: 'perps', label: 'Perps', icon: 'pulse-outline' as const },
      { id: 'memes', label: 'Memes', icon: 'happy-outline' as const },
      { id: 'stocks', label: 'Stocks', icon: 'stats-chart-outline' as const },
    ],
  },
  {
    title: 'More',
    items: [
      { id: 'referral', label: 'Referral', icon: 'person-add-outline' as const },
      { id: 'bot', label: 'Bot', icon: 'hardware-chip-outline' as const },
      { id: 'help', label: 'Help Center', icon: 'help-circle-outline' as const },
      { id: 'learn', label: 'Learn', icon: 'book-outline' as const },
      { id: 'community', label: 'Community', icon: 'chatbubbles-outline' as const },
      { id: 'addressbook', label: 'Address book', icon: 'bookmark-outline' as const },
      { id: 'blog', label: 'Blog', icon: 'newspaper-outline' as const },
    ],
  },
];

export const AllServicesScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { setTradeSubTab, openOAuthPrompt, triggerHaptic, showToast } = useAppState();
  const [search, setSearch] = useState('');
  const [managing, setManaging] = useState(false);

  const handlePress = (id: string, label: string) => {
    triggerHaptic();
    if (managing) {
      showToast(`${label} pinned on homepage`);
      return;
    }
    switch (id) {
      case 'card':
        navigation.navigate('CozyCard');
        break;
      case 'referral':
        navigation.navigate('ReferralCenter');
        break;
      case 'luckybox':
        navigation.navigate('Luckybox');
        break;
      case 'pay':
      case 'bulk':
        navigation.navigate('Send');
        break;
      case 'receive':
      case 'request':
        navigation.navigate('Receive', id === 'request' ? { initialMode: 'Cwallet ID' } : undefined);
        break;
      case 'buysell':
        navigation.navigate('BuySell');
        break;
      case 'addressbook':
        navigation.navigate('AddressBook');
        break;
      case 'help':
        navigation.navigate('SupportHelp');
        break;
      case 'swap':
      case 'autobuy':
        setTradeSubTab('Swap');
        navigation.navigate('MainTabs', { screen: 'Trade' });
        break;
      case 'perps':
        setTradeSubTab('Perps');
        navigation.navigate('MainTabs', { screen: 'Trade' });
        break;
      case 'memes':
        setTradeSubTab('Memes');
        navigation.navigate('MainTabs', { screen: 'Trade' });
        break;
      case 'stocks':
        setTradeSubTab('Stocks');
        navigation.navigate('MainTabs', { screen: 'Trade' });
        break;
      case 'savings':
      case 'launchpool':
      case 'rewards':
        navigation.navigate('MiniAppWebView', {
          appId: id,
          appName: label,
          iconBg: '#16A34A',
          iconLabel: '✦',
        });
        break;
      case 'topup':
        openOAuthPrompt({
          appId: 'topup',
          appName: 'Top-up',
          publisher: 'CozyWallet',
          iconBg: '#16A34A',
          iconFg: '#FFFFFF',
          iconLabel: '⚡',
        });
        break;
      case 'giftcard':
        openOAuthPrompt({
          appId: 'giftcard',
          appName: 'Gift Card',
          publisher: 'CozyWallet',
          iconBg: '#2563EB',
          iconFg: '#FFFFFF',
          iconLabel: '🎁',
        });
        break;
      default:
        navigation.navigate('MiniAppWebView', {
          appId: id,
          appName: label,
          iconBg: '#111111',
          iconLabel: label.slice(0, 2).toUpperCase(),
        });
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>All services</Text>
        <TouchableOpacity
          style={[styles.managePill, managing && { backgroundColor: COLORS.bgDarkCard }]}
          onPress={() => {
            triggerHaptic();
            setManaging((m) => !m);
          }}
        >
          <Text style={[styles.manageText, managing && { color: '#FFFFFF' }]}>
            {managing ? 'Done' : 'Manage'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchBar}>
        <Ionicons name="search" size={16} color={COLORS.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search service"
          placeholderTextColor={COLORS.textMuted}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {SECTIONS.map((sec) => {
          const items = sec.items.filter((i) =>
            i.label.toLowerCase().includes(search.toLowerCase())
          );
          if (items.length === 0) return null;
          return (
            <View key={sec.title} style={styles.sectionBlock}>
              <View style={styles.sectionHead}>
                <Text style={styles.sectionTitle}>{sec.title}</Text>
                {sec.rightLabel && <Text style={styles.sectionCount}>{sec.rightLabel}</Text>}
              </View>
              <View style={styles.gridCard}>
                {items.map((item, idx) => (
                  <TouchableOpacity
                    key={`${sec.title}-${item.id}-${idx}`}
                    style={styles.gridCell}
                    onPress={() => handlePress(item.id, item.label)}
                  >
                    {sec.useDuotone ? (
                      <ServiceDuotoneIcon id={item.id} size={23} />
                    ) : (
                      <Ionicons name={item.icon} size={22} color={COLORS.textPrimary} />
                    )}
                    <Text style={styles.gridLabel} numberOfLines={1}>
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPrimary, paddingHorizontal: 18 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12 },
  headerTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  managePill: { backgroundColor: COLORS.bgSecondary, paddingHorizontal: 12, paddingVertical: 5, borderRadius: RADII.pill },
  manageText: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgSecondary,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    height: 40,
    gap: 8,
    marginBottom: 8,
  },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.textPrimary },
  scroll: { paddingBottom: 32 },
  sectionBlock: { marginTop: 16 },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  sectionCount: { fontSize: 12, color: COLORS.textMuted },
  gridCard: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: COLORS.bgSecondary,
    borderRadius: RADII.lg,
    paddingVertical: 10,
    paddingHorizontal: 6,
  },
  gridCell: { width: '25%', alignItems: 'center', paddingVertical: 10 },
  gridLabel: { fontSize: 11, color: COLORS.textPrimary, marginTop: 6, fontWeight: '500' },
});
