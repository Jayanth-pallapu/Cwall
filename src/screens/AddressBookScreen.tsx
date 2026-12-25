import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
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
import { useAppState } from '../context/AppStateContext';
import { TokenBadge } from '../components/BrandIcons';
import { AnimatedBottomSheet } from '../components/Animations';
import { RootStackParamList } from '../navigation/types';

export const AddressBookScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { addressBook, addAddressBookEntry, removeAddressBookEntry, triggerHaptic } = useAppState();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'All' | 'Standard' | 'Whitelist'>('All');
  const [addSheet, setAddSheet] = useState(false);

  const [newLabel, setNewLabel] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newType, setNewType] = useState<'Standard' | 'Whitelist'>('Standard');
  const [newNetwork, setNewNetwork] = useState('BEP20');

  const filtered = addressBook.filter((a) => {
    if (typeFilter !== 'All' && a.type !== typeFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      a.label.toLowerCase().includes(q) ||
      a.network.toLowerCase().includes(q) ||
      a.address.toLowerCase().includes(q)
    );
  });

  const handleSaveAddress = () => {
    if (!newLabel.trim() || !newAddress.trim()) return;
    addAddressBookEntry({
      label: newLabel.trim(),
      type: newType,
      asset: 'USDT',
      network: newNetwork,
      address: newAddress.trim(),
      color: '#26A17B',
    });
    setNewLabel('');
    setNewAddress('');
    setAddSheet(false);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={{ alignItems: 'center' }}>
          <Text style={styles.headerTitle}>Address book</Text>
          <Text style={styles.headerSub}>{addressBook.length} saved addresses</Text>
        </View>
        <TouchableOpacity
          onPress={() => {
            triggerHaptic();
            setAddSheet(true);
          }}
          hitSlop={8}
        >
          <Ionicons name="add" size={25} color={COLORS.textPrimary} />
        </TouchableOpacity>
      </View>

      {addressBook.length > 0 && (
        <>
          <View style={styles.searchBar}>
            <Ionicons name="search" size={16} color={COLORS.textMuted} />
            <TextInput
              style={styles.searchInput}
              placeholder="Label, network, or address"
              placeholderTextColor={COLORS.textMuted}
              value={search}
              onChangeText={setSearch}
            />
          </View>

          <View style={styles.filterRow}>
            <TouchableOpacity
              style={styles.filterChip}
              onPress={() => {
                triggerHaptic();
                setTypeFilter((prev) =>
                  prev === 'All' ? 'Standard' : prev === 'Standard' ? 'Whitelist' : 'All'
                );
              }}
            >
              <Text style={styles.filterText}>
                {typeFilter === 'All' ? 'Type' : typeFilter}
              </Text>
              <Ionicons name="chevron-down" size={14} color={COLORS.textSecondary} />
            </TouchableOpacity>
            <View style={styles.filterChip}>
              <Text style={styles.filterText}>Network</Text>
              <Ionicons name="chevron-down" size={14} color={COLORS.textSecondary} />
            </View>
          </View>
        </>
      )}

      {filtered.length === 0 ? (
        /* Exact Video Empty State (02:30.0) */
        <View style={styles.emptyWrap}>
          <Ionicons name="book-outline" size={44} color={COLORS.textMuted} />
          <Text style={styles.emptyTitle}>No saved payees</Text>
          <Text style={styles.emptySub}>
            Save addresses or Cwallet users for quick, repeat transfers.
          </Text>
          <TouchableOpacity
            style={styles.addAddressCta}
            onPress={() => {
              triggerHaptic();
              setAddSheet(true);
            }}
          >
            <Text style={styles.addAddressCtaText}>Add address</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 18 }}>
          <Text style={styles.sectionTitle}>Common addresses</Text>
          <View style={styles.listCard}>
            {filtered.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.row}
                activeOpacity={0.75}
                onPress={() =>
                  navigation.navigate('SendToken', {
                    recipient: item.address,
                    recipientLabel: item.label,
                    symbol: item.asset,
                  })
                }
              >
                <TokenBadge symbol={item.asset} color={item.color} size={34} />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Text style={styles.label}>{item.label}</Text>
                    <Text style={styles.typeTag}>{item.type}</Text>
                  </View>
                  <Text style={styles.addrSub}>
                    {item.asset} · {item.network} · {item.address.slice(0, 10)}...{item.address.slice(-4)}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => removeAddressBookEntry(item.id)}
                  hitSlop={10}
                >
                  <Ionicons name="trash-outline" size={16} color={COLORS.textMuted} />
                </TouchableOpacity>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      )}

      {/* Add Address Bottom Sheet */}
      <AnimatedBottomSheet visible={addSheet} onClose={() => setAddSheet(false)} maxHeightPct={0.62}>
        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>Add address</Text>
          <TouchableOpacity onPress={() => setAddSheet(false)}>
            <Ionicons name="close" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>

        <View style={styles.typeToggleRow}>
          {(['Standard', 'Whitelist'] as const).map((t) => (
            <TouchableOpacity
              key={t}
              style={[styles.typeOption, newType === t && styles.typeOptionActive]}
              onPress={() => setNewType(t)}
            >
              <Text style={[styles.typeOptionText, newType === t && { color: '#FFFFFF' }]}>
                {t}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.netChipsRow}>
          {['BEP20', 'TRC20', 'ERC20', 'ARB'].map((net) => (
            <TouchableOpacity
              key={net}
              style={[
                styles.netChip,
                newNetwork === net && { backgroundColor: COLORS.accentLimeSoft },
              ]}
              onPress={() => setNewNetwork(net)}
            >
              <Text style={styles.netChipText}>{net}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.inputBox}>
          <TextInput
            style={styles.input}
            placeholder="Label (e.g. Personal Wallet)"
            placeholderTextColor={COLORS.textMuted}
            value={newLabel}
            onChangeText={setNewLabel}
          />
        </View>

        <View style={styles.inputBox}>
          <TextInput
            style={styles.input}
            placeholder="Wallet address or Cwallet ID"
            placeholderTextColor={COLORS.textMuted}
            value={newAddress}
            onChangeText={setNewAddress}
          />
        </View>

        <TouchableOpacity
          style={[
            styles.saveBtn,
            (!newLabel.trim() || !newAddress.trim()) && { backgroundColor: COLORS.bgTertiary },
          ]}
          disabled={!newLabel.trim() || !newAddress.trim()}
          onPress={handleSaveAddress}
        >
          <Text
            style={[
              styles.saveBtnText,
              (!newLabel.trim() || !newAddress.trim()) && { color: COLORS.textMuted },
            ]}
          >
            Save address
          </Text>
        </TouchableOpacity>
      </AnimatedBottomSheet>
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
    paddingVertical: 10,
  },
  headerTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  headerSub: { fontSize: 11, color: COLORS.textMuted },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgSecondary,
    borderRadius: RADII.pill,
    marginHorizontal: 18,
    paddingHorizontal: 14,
    height: 40,
    gap: 8,
    marginTop: 6,
  },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.textPrimary },
  filterRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 18, marginTop: 12 },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgSecondary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    gap: 4,
  },
  filterText: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginTop: 18, marginBottom: 10 },
  listCard: { backgroundColor: COLORS.bgSecondary, borderRadius: RADII.lg, padding: 12 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  label: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  typeTag: { fontSize: 11, color: COLORS.textMuted },
  addrSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 34,
    paddingBottom: 48,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginTop: 14,
  },
  emptySub: {
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 6,
  },
  addAddressCta: {
    marginTop: 20,
    backgroundColor: COLORS.bgDarkCard,
    paddingHorizontal: 24,
    paddingVertical: 11,
    borderRadius: RADII.pill,
  },
  addAddressCtaText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sheetTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  typeToggleRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  typeOption: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.bgSecondary,
    alignItems: 'center',
  },
  typeOptionActive: {
    backgroundColor: COLORS.bgDarkCard,
  },
  typeOptionText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  netChipsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  netChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.bgSecondary,
  },
  netChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  inputBox: {
    backgroundColor: COLORS.bgSecondary,
    borderRadius: RADII.md,
    paddingHorizontal: 14,
    height: 46,
    justifyContent: 'center',
    marginBottom: 12,
  },
  input: { fontSize: 14, color: COLORS.textPrimary },
  saveBtn: {
    height: 48,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.bgDarkCard,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  saveBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
});
