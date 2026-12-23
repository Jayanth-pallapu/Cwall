import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { COLORS, RADII } from '../theme/tokens';
import { useAppState } from '../context/AppStateContext';
import { TokenBadge } from '../components/BrandIcons';

export const AddressBookScreen: React.FC = () => {
  const navigation = useNavigation();
  const { addressBook } = useAppState();
  const [search, setSearch] = useState('');

  const filtered = addressBook.filter(
    (a) =>
      a.label.toLowerCase().includes(search.toLowerCase()) ||
      a.network.toLowerCase().includes(search.toLowerCase()) ||
      a.address.toLowerCase().includes(search.toLowerCase())
  );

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
        <Ionicons name="add" size={24} color={COLORS.textPrimary} />
      </View>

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
        <View style={styles.filterChip}>
          <Text style={styles.filterText}>Type</Text>
          <Ionicons name="chevron-down" size={14} color={COLORS.textSecondary} />
        </View>
        <View style={styles.filterChip}>
          <Text style={styles.filterText}>Network</Text>
          <Ionicons name="chevron-down" size={14} color={COLORS.textSecondary} />
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 18 }}>
        <Text style={styles.sectionTitle}>Common addresses</Text>
        <View style={styles.listCard}>
          {filtered.map((item) => (
            <View key={item.id} style={styles.row}>
              <TokenBadge symbol={item.asset} color={item.color} size={34} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text style={styles.label}>{item.label}</Text>
                  <Text style={styles.typeTag}>{item.type}</Text>
                </View>
                <Text style={styles.addrSub}>
                  {item.asset} · {item.network} · {item.address.slice(0, 12)}...
                </Text>
              </View>
              <Ionicons name="ellipsis-horizontal" size={16} color={COLORS.textMuted} />
            </View>
          ))}
        </View>
      </ScrollView>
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
});
