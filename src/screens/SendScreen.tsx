import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, RADII } from '../theme/tokens';
import { useAppState } from '../context/AppStateContext';
import { TokenBadge } from '../components/BrandIcons';
import { ScreenSkeletonLoader, useBriefSkeleton } from '../components/Animations';
import { RootStackParamList } from '../navigation/types';

type SendTab = 'Recent' | 'Address book' | 'Friends' | 'Whitelist';

export const SendScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { addressBook, recentRecipients, triggerHaptic, showToast } = useAppState();
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<SendTab>('Recent');

  const tabLoading = useBriefSkeleton(310, tab);

  const whitelistEntries = useMemo(
    () => addressBook.filter((e) => e.type === 'Whitelist'),
    [addressBook]
  );

  const openSendForm = (
    recipient: string,
    opts?: { label?: string; network?: string; isInternal?: boolean; symbol?: string }
  ) => {
    triggerHaptic();
    navigation.navigate('SendToken', {
      recipient,
      recipientLabel: opts?.label,
      network: opts?.network,
      isInternal: opts?.isInternal,
      symbol: opts?.symbol ?? 'USDT',
    });
  };

  const handleSubmitQuery = () => {
    const clean = query.trim();
    if (!clean) return;
    openSendForm(clean, {
      isInternal: /^\d+$/.test(clean) || clean.includes('@'),
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Top Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Send</Text>
        <View style={{ width: 22 }} />
      </View>

      {/* Single Dark-Bordered Recipient Input Pill (00:30.5) */}
      <View style={styles.searchPill}>
        <TextInput
          style={styles.searchInput}
          placeholder="Address, UID, email, phone or f..."
          placeholderTextColor={COLORS.textMuted}
          value={query}
          onChangeText={setQuery}
          returnKeyType="go"
          onSubmitEditing={handleSubmitQuery}
        />
        {query.trim().length > 0 && (
          <TouchableOpacity style={styles.nextMiniPill} onPress={handleSubmitQuery}>
            <Text style={styles.nextMiniText}>Next</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          onPress={() => {
            triggerHaptic();
            navigation.navigate('AddressBook');
          }}
          hitSlop={6}
        >
          <Ionicons
            name="person-circle-outline"
            size={21}
            color={COLORS.textPrimary}
            style={{ marginRight: 12 }}
          />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => {
            triggerHaptic();
            showToast('QR scanner ready — tap a recipient or paste address');
          }}
          hitSlop={6}
        >
          <MaterialCommunityIcons name="line-scan" size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
      </View>

      {/* 4 Sub-Tabs (00:30.5, 00:52–00:56) */}
      <View style={styles.tabsRow}>
        {(['Recent', 'Address book', 'Friends', 'Whitelist'] as SendTab[]).map((item) => {
          const active = tab === item;
          return (
            <TouchableOpacity
              key={item}
              onPress={() => {
                triggerHaptic();
                setTab(item);
              }}
            >
              <Text style={[styles.tabText, active && styles.tabTextActive]}>{item}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {tab === 'Recent' && <Text style={styles.sectionTitle}>Recent recipients</Text>}

      {/* Whitelist Blue Info Banner (00:55.5) */}
      {tab === 'Whitelist' && (
        <TouchableOpacity
          style={styles.whitelistBanner}
          activeOpacity={0.8}
          onPress={() => navigation.navigate('SecurityCenter')}
        >
          <Ionicons name="information-circle" size={18} color="#2563EB" style={{ marginTop: 1 }} />
          <Text style={styles.whitelistBannerText}>
            Turn on Whitelist in Security Center to restrict withdrawals to approved addresses.
          </Text>
        </TouchableOpacity>
      )}

      {/* Content Card */}
      <View style={[styles.card, tab !== 'Recent' && { marginTop: 14 }]}>
        {tabLoading ? (
          <ScreenSkeletonLoader variant="recipients" />
        ) : tab === 'Recent' ? (
          <ScrollView showsVerticalScrollIndicator={false}>
            {recentRecipients.map((rec, idx) => (
              <React.Fragment key={rec.id}>
                {idx > 0 && <View style={styles.divider} />}
                <TouchableOpacity
                  style={styles.entryRow}
                  activeOpacity={0.7}
                  onPress={() =>
                    openSendForm(rec.address, {
                      network: rec.network,
                      isInternal: rec.isInternal,
                    })
                  }
                >
                  <TokenBadge
                    symbol={rec.networkIcon}
                    color={rec.isInternal ? '#26A17B' : '#F3BA2F'}
                    size={36}
                  />
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={styles.entryLabel}>{rec.displayTitle}</Text>
                    <Text style={styles.entrySub}>{rec.subtitle.replace(/\s*·\s*\d{2}-\d{2}$/, '')}</Text>
                  </View>
                </TouchableOpacity>
              </React.Fragment>
            ))}
          </ScrollView>
        ) : tab === 'Address book' ? (
          addressBook.length > 0 ? (
            <ScrollView showsVerticalScrollIndicator={false}>
              {addressBook.map((entry, idx) => (
                <React.Fragment key={entry.id}>
                  {idx > 0 && <View style={styles.divider} />}
                  <TouchableOpacity
                    style={styles.entryRow}
                    activeOpacity={0.7}
                    onPress={() =>
                      openSendForm(entry.address, {
                        label: entry.label,
                        network:
                          entry.network === 'BEP20'
                            ? 'BNB Smart Chain (BEP20)'
                            : entry.network,
                        symbol: entry.asset,
                      })
                    }
                  >
                    <TokenBadge symbol={entry.asset} color={entry.color} size={36} />
                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <Text style={styles.entryLabel}>{entry.label}</Text>
                      <Text style={styles.entrySub}>
                        {entry.asset} · {entry.network} · {entry.address.slice(0, 8)}...{entry.address.slice(-6)}
                      </Text>
                    </View>
                  </TouchableOpacity>
                </React.Fragment>
              ))}
            </ScrollView>
          ) : (
            <View style={styles.emptyBox}>
              <Ionicons name="book-outline" size={34} color={COLORS.textMuted} />
              <Text style={styles.emptyTitle}>No saved addresses</Text>
              <Text style={styles.emptySub}>Save addresses you trust for faster sending.</Text>
              <TouchableOpacity
                style={styles.openBookPill}
                onPress={() => navigation.navigate('AddressBook')}
              >
                <Text style={styles.openBookText}>Open address book</Text>
              </TouchableOpacity>
            </View>
          )
        ) : tab === 'Friends' ? (
          <View style={styles.emptyBox}>
            <Ionicons name="people-outline" size={36} color={COLORS.textMuted} />
            <Text style={styles.emptyTitle}>No friends yet</Text>
            <Text style={styles.emptySub}>
              Add friends in Chat to send crypto instantly with zero fees.
            </Text>
          </View>
        ) : whitelistEntries.length > 0 ? (
          <ScrollView showsVerticalScrollIndicator={false}>
            {whitelistEntries.map((entry) => (
              <TouchableOpacity
                key={entry.id}
                style={styles.entryRow}
                onPress={() => openSendForm(entry.address, { label: entry.label, symbol: entry.asset })}
              >
                <TokenBadge symbol={entry.asset} color={entry.color} size={36} />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.entryLabel}>{entry.label}</Text>
                  <Text style={styles.entrySub}>
                    {entry.asset} · {entry.network} · {entry.address.slice(0, 10)}...
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        ) : (
          <View style={styles.emptyBox}>
            <Ionicons name="shield-checkmark-outline" size={36} color={COLORS.textMuted} />
            <Text style={styles.emptyTitle}>No whitelisted addresses</Text>
            <Text style={styles.emptySub}>
              Add trusted addresses to your whitelist for extra protection.
            </Text>
            <TouchableOpacity
              style={styles.openBookPill}
              onPress={() => navigation.navigate('AddressBook')}
            >
              <Text style={styles.openBookText}>Open address book</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPrimary, paddingHorizontal: 18 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  headerTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  searchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.4,
    borderColor: '#111111',
    borderRadius: RADII.pill,
    paddingHorizontal: 16,
    height: 48,
    marginTop: 4,
  },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.textPrimary },
  nextMiniPill: {
    backgroundColor: COLORS.bgDarkCard,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    marginRight: 10,
  },
  nextMiniText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  tabsRow: { flexDirection: 'row', gap: 18, marginTop: 18 },
  tabText: { fontSize: 14, color: COLORS.textMuted, fontWeight: '500' },
  tabTextActive: { color: COLORS.textPrimary, fontWeight: '700' },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 18,
    marginBottom: 10,
  },
  whitelistBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    marginTop: 14,
  },
  whitelistBannerText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    color: '#1E40AF',
    fontWeight: '500',
  },
  card: {
    flex: 1,
    backgroundColor: '#F7F8F9',
    borderRadius: 18,
    marginBottom: 24,
    padding: 16,
  },
  entryRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 11 },
  divider: { height: 1, backgroundColor: '#ECEEF1' },
  entryLabel: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  entrySub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  emptyBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 12,
  },
  emptySub: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
  openBookPill: {
    marginTop: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: RADII.pill,
  },
  openBookText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
});
