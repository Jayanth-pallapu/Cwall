import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { COLORS, RADII } from '../theme/tokens';
import { RECEIVE_NETWORKS } from '../data/mockData';
import { TokenBadge } from '../components/BrandIcons';
import { useAppState } from '../context/AppStateContext';

const QUICK_COINS = [
  { symbol: 'USDT', color: '#26A17B' },
  { symbol: 'BTC', color: '#F7931A' },
  { symbol: 'ETH', color: '#627EEA' },
  { symbol: 'USDC', color: '#2775CA' },
  { symbol: 'SOL', color: '#141414' },
];

export const ReceiveScreen: React.FC = () => {
  const navigation = useNavigation();
  const { currentAccount, triggerHaptic, executeDeposit } = useAppState();
  const [mode, setMode] = useState<'On-chain' | 'Cwallet ID'>('On-chain');
  const [selectedCoin, setSelectedCoin] = useState('USDT');
  const [search, setSearch] = useState('');

  const handleSimulateDeposit = async () => {
    try {
      await executeDeposit(selectedCoin, 10);
      Alert.alert('Deposit Received', `+10 ${selectedCoin} credited to your account.`);
    } catch (e: unknown) {
      Alert.alert('Deposit Failed', e instanceof Error ? e.message : 'Error crediting deposit');
    }
  };

  const filteredNetworks = RECEIVE_NETWORKS.filter((n) =>
    n.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Receive</Text>
        <View style={{ width: 22 }} />
      </View>

      {/* Segmented Toggle */}
      <View style={styles.segmentedTrack}>
        {(['On-chain', 'Cwallet ID'] as const).map((item) => {
          const active = mode === item;
          return (
            <TouchableOpacity
              key={item}
              style={[styles.segmentBtn, active && styles.segmentBtnActive]}
              onPress={() => {
                triggerHaptic();
                setMode(item);
              }}
            >
              <Text style={[styles.segmentText, active && styles.segmentTextActive]}>{item}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {mode === 'Cwallet ID' ? (
        <View style={styles.uidCard}>
          <Text style={styles.uidTitle}>Your Cwallet ID</Text>
          <Text style={styles.uidValue}>{currentAccount.uid}</Text>
          <Text style={styles.uidSub}>Zero-fee instant transfers from any Cwallet user</Text>
          <TouchableOpacity
            style={styles.copyBtn}
            onPress={() => Alert.alert('Copied', `UID ${currentAccount.uid} copied`)}
          >
            <Text style={styles.copyBtnText}>Copy Cwallet ID</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.copyBtn, { backgroundColor: COLORS.accentLimeBrand, marginTop: 10 }]}
            onPress={handleSimulateDeposit}
          >
            <Text style={[styles.copyBtnText, { color: COLORS.textPrimary }]}>+10 {selectedCoin} Test Deposit</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
          <View style={styles.searchBar}>
            <Ionicons name="search" size={16} color={COLORS.textMuted} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search coins"
              placeholderTextColor={COLORS.textMuted}
              value={search}
              onChangeText={setSearch}
            />
          </View>

          <View style={styles.quickHeader}>
            <Text style={styles.quickTitle}>Quick access</Text>
            <Text style={styles.allCoinsLink}>All coins</Text>
          </View>

          <View style={styles.quickRow}>
            {QUICK_COINS.map((coin) => {
              const active = selectedCoin === coin.symbol;
              return (
                <TouchableOpacity
                  key={coin.symbol}
                  style={styles.coinChip}
                  onPress={() => {
                    triggerHaptic();
                    setSelectedCoin(coin.symbol);
                  }}
                >
                  <View style={[styles.coinRing, active && styles.coinRingActive]}>
                    <TokenBadge symbol={coin.symbol} color={coin.color} size={34} />
                  </View>
                  <Text style={[styles.coinLabel, active && { fontWeight: '700', color: COLORS.textPrimary }]}>
                    {coin.symbol}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.networkHeading}>Choose a network for {selectedCoin}</Text>
          <Text style={styles.networkSub}>Tap a network to see your address.</Text>

          {filteredNetworks.map((net) => (
            <TouchableOpacity
              key={net.id}
              style={styles.networkRow}
              onPress={() => Alert.alert(`${selectedCoin} · ${net.name}`, `Deposit Address:\n${net.address}`)}
            >
              <View style={[styles.netIcon, { backgroundColor: net.color }]}>
                <Text style={styles.netIconText}>{net.short.slice(0, 2)}</Text>
              </View>
              <Text style={styles.netName}>{net.name}</Text>
              <Ionicons name="chevron-forward" size={16} color={COLORS.textMuted} />
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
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
  segmentedTrack: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgSecondary,
    borderRadius: RADII.pill,
    padding: 3,
    marginTop: 4,
  },
  segmentBtn: { flex: 1, paddingVertical: 9, borderRadius: RADII.pill, alignItems: 'center' },
  segmentBtnActive: { backgroundColor: COLORS.bgDarkCard },
  segmentText: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  segmentTextActive: { color: COLORS.textWhite },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgSecondary,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    height: 40,
    marginTop: 14,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.textPrimary },
  quickHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  quickTitle: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },
  allCoinsLink: { fontSize: 12, color: COLORS.textSecondary },
  quickRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  coinChip: { alignItems: 'center', width: 58 },
  coinRing: { padding: 3, borderRadius: 24, borderWidth: 2, borderColor: 'transparent' },
  coinRingActive: { borderColor: COLORS.accentLimeBrand, backgroundColor: '#F7FEE7' },
  coinLabel: { fontSize: 11, color: COLORS.textSecondary, marginTop: 4 },
  networkHeading: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, marginTop: 22 },
  networkSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2, marginBottom: 10 },
  networkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgSecondary,
    borderRadius: RADII.md,
    padding: 14,
    marginBottom: 8,
  },
  netIcon: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  netIconText: { color: '#FFF', fontSize: 11, fontWeight: '700' },
  netName: { flex: 1, fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  uidCard: {
    marginTop: 28,
    backgroundColor: COLORS.bgSecondary,
    borderRadius: RADII.lg,
    padding: 24,
    alignItems: 'center',
  },
  uidTitle: { fontSize: 14, color: COLORS.textSecondary },
  uidValue: { fontSize: 30, fontWeight: '800', color: COLORS.textPrimary, marginTop: 8 },
  uidSub: { fontSize: 12, color: COLORS.textMuted, textAlign: 'center', marginTop: 8 },
  copyBtn: {
    marginTop: 18,
    backgroundColor: COLORS.bgDarkCard,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: RADII.pill,
  },
  copyBtnText: { color: COLORS.textWhite, fontWeight: '600', fontSize: 14 },
});
