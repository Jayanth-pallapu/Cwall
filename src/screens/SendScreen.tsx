import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { COLORS, RADII } from '../theme/tokens';
import { useAppState } from '../context/AppStateContext';

type SendTab = 'Recent' | 'Address book' | 'Friends' | 'Whitelist';

export const SendScreen: React.FC = () => {
  const navigation = useNavigation();
  const { addressBook, triggerHaptic, executeSend } = useAppState();
  const [query, setQuery] = useState('');
  const [amount, setAmount] = useState('');
  const [sending, setSending] = useState(false);
  const [tab, setTab] = useState<SendTab>('Recent');

  const handleSend = async () => {
    const num = parseFloat(amount);
    if (!query.trim() || !num || num <= 0) {
      Alert.alert('Invalid Transfer', 'Enter a recipient address/UID and a positive USDT amount.');
      return;
    }
    setSending(true);
    try {
      await executeSend(query.trim(), 'USDT', num);
      Alert.alert('Transfer Succeeded', `Sent ${num} USDT to ${query.trim()}`);
      setAmount('');
    } catch (e: unknown) {
      Alert.alert('Transfer Failed', e instanceof Error ? e.message : 'Unable to complete transfer');
    } finally {
      setSending(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Send</Text>
        <View style={{ width: 22 }} />
      </View>

      <View style={styles.searchPill}>
        <TextInput
          style={styles.searchInput}
          placeholder="Address, UID, email, phone or f..."
          placeholderTextColor={COLORS.textMuted}
          value={query}
          onChangeText={setQuery}
        />
        <TouchableOpacity onPress={() => Alert.alert('Contacts', 'Select from your device or Cwallet contacts')}>
          <Ionicons name="person-circle-outline" size={20} color={COLORS.textSecondary} style={{ marginRight: 10 }} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => Alert.alert('QR Scanner', 'Camera QR scanner ready')}>
          <MaterialCommunityIcons name="line-scan" size={20} color={COLORS.textSecondary} />
        </TouchableOpacity>
      </View>

      <View style={[styles.searchPill, { marginTop: 10 }]}>
        <TextInput
          style={styles.searchInput}
          placeholder="Amount (USDT)"
          placeholderTextColor={COLORS.textMuted}
          keyboardType="decimal-pad"
          value={amount}
          onChangeText={setAmount}
        />
        <TouchableOpacity
          style={{
            backgroundColor: COLORS.bgDarkCard,
            paddingHorizontal: 14,
            paddingVertical: 7,
            borderRadius: RADII.pill,
          }}
          disabled={sending}
          onPress={handleSend}
        >
          <Text style={{ color: '#FFF', fontSize: 12, fontWeight: '700' }}>
            {sending ? 'Sending...' : 'Send'}
          </Text>
        </TouchableOpacity>
      </View>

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

      <Text style={styles.sectionTitle}>
        {tab === 'Recent' ? 'Recent recipients' : tab}
      </Text>

      <View style={styles.card}>
        {tab === 'Address book' ? (
          addressBook.map((entry) => (
            <TouchableOpacity
              key={entry.id}
              style={styles.entryRow}
              onPress={() => setQuery(entry.address)}
            >
              <View style={[styles.avatar, { backgroundColor: entry.color }]}>
                <Text style={styles.avatarText}>{entry.asset.slice(0, 1)}</Text>
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.entryLabel}>{entry.label}</Text>
                <Text style={styles.entrySub}>{entry.asset} · {entry.network} · {entry.address.slice(0, 10)}...</Text>
              </View>
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>No {tab.toLowerCase()} recipients yet</Text>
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
    borderWidth: 1,
    borderColor: COLORS.borderMedium,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    height: 46,
    marginTop: 6,
  },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.textPrimary },
  tabsRow: { flexDirection: 'row', gap: 18, marginTop: 18 },
  tabText: { fontSize: 14, color: COLORS.textMuted, fontWeight: '500' },
  tabTextActive: { color: COLORS.textPrimary, fontWeight: '700' },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, marginTop: 18, marginBottom: 10 },
  card: {
    flex: 1,
    backgroundColor: COLORS.bgTertiary,
    borderRadius: RADII.lg,
    marginBottom: 24,
    padding: 16,
  },
  entryRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  avatar: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#FFF', fontWeight: '700' },
  entryLabel: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  entrySub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  emptyBox: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { fontSize: 13, color: COLORS.textMuted },
});
