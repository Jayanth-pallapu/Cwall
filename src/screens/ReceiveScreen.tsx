import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  LayoutChangeEvent,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, RADII } from '../theme/tokens';
import { COIN_RECEIVE_NETWORKS } from '../data/mockData';
import { CwalletRoundedBadge, TokenBadge } from '../components/BrandIcons';
import { AnimatedBottomSheet } from '../components/Animations';
import { QrCodeMatrix, SharePosterModal } from '../components/QrCodeMatrix';
import { useAppState } from '../context/AppStateContext';
import { RootStackParamList } from '../navigation/types';

const QUICK_COINS = [
  { symbol: 'USDT', name: 'Tether USD', color: '#26A17B' },
  { symbol: 'BTC', name: 'Bitcoin', color: '#F7931A' },
  { symbol: 'ETH', name: 'Ethereum', color: '#627EEA' },
  { symbol: 'USDC', name: 'USD Coin', color: '#2775CA' },
  { symbol: 'SOL', name: 'Solana', color: '#141414' },
];

const ALL_COINS = [
  ...QUICK_COINS,
  { symbol: 'BNB', name: 'BNB', color: '#F3BA2F' },
  { symbol: 'TRX', name: 'TRON', color: '#EF0027' },
  { symbol: 'DOGE', name: 'Dogecoin', color: '#C2A633' },
  { symbol: 'WLD', name: 'Worldcoin', color: '#111111' },
  { symbol: 'PENDLE', name: 'Pendle', color: '#1E3A8A' },
];

export const ReceiveScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'Receive'>>();
  const { currentAccount, triggerHaptic, showToast } = useAppState();

  const [mode, setMode] = useState<'On-chain' | 'Cwallet ID'>(
    route.params?.initialMode ?? 'On-chain'
  );
  const [selectedCoin, setSelectedCoin] = useState('USDT');
  const [search, setSearch] = useState('');
  const [allCoinsSheet, setAllCoinsSheet] = useState(false);
  const [sharePosterOpen, setSharePosterOpen] = useState(false);

  const [segWidth, setSegWidth] = useState(0);
  const segAnim = useRef(new Animated.Value(mode === 'On-chain' ? 0 : 1)).current;

  useEffect(() => {
    Animated.spring(segAnim, {
      toValue: mode === 'On-chain' ? 0 : 1,
      damping: 20,
      stiffness: 240,
      useNativeDriver: true,
    }).start();
  }, [mode, segAnim]);

  const onSegLayout = (e: LayoutChangeEvent) => {
    setSegWidth(e.nativeEvent.layout.width);
  };

  const pillTranslateX = segAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, segWidth > 6 ? (segWidth - 6) / 2 : 0],
  });

  const networks = useMemo(() => {
    const base = COIN_RECEIVE_NETWORKS[selectedCoin] ?? COIN_RECEIVE_NETWORKS.USDT;
    if (!search.trim()) return base;
    const q = search.trim().toLowerCase();
    return base.filter(
      (n) =>
        n.name.toLowerCase().includes(q) ||
        n.short.toLowerCase().includes(q) ||
        selectedCoin.toLowerCase().includes(q)
    );
  }, [search, selectedCoin]);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Receive</Text>
        <View style={{ width: 22 }} />
      </View>

      {/* Animated Segmented Toggle: On-chain | Cwallet ID */}
      <View style={styles.segmentedTrack} onLayout={onSegLayout}>
        {segWidth > 0 && (
          <Animated.View
            style={[
              styles.slidingDarkPill,
              {
                width: (segWidth - 6) / 2,
                transform: [{ translateX: pillTranslateX }],
              },
            ]}
          />
        )}
        {(['On-chain', 'Cwallet ID'] as const).map((item) => {
          const active = mode === item;
          return (
            <TouchableOpacity
              key={item}
              style={styles.segmentBtn}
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
        /* Cwallet ID QR Card + Sticky Share QR Code CTA (01:10.0–01:14.0) */
        <View style={styles.cwalletIdBody}>
          <View style={styles.cwalletQrCard}>
            <View style={styles.cardUserRow}>
              <View style={styles.cardAvatar}>
                <Text style={{ fontSize: 18 }}>🦆</Text>
              </View>
              <Text style={styles.cardNickname}>{currentAccount.nickname}</Text>
            </View>

            <View style={{ marginVertical: 18 }}>
              <QrCodeMatrix
                value={`cwallet://pay?uid=${currentAccount.uid}`}
                size={204}
                centerOverlay={<CwalletRoundedBadge size={42} />}
              />
            </View>

            <Text style={styles.scanHintText}>Scan with Cwallet to pay me</Text>

            <TouchableOpacity
              style={styles.idCopyBox}
              activeOpacity={0.75}
              onPress={() => {
                triggerHaptic();
                showToast(`Copied Cwallet ID: ${currentAccount.uid}`);
              }}
            >
              <Text style={styles.idBoxLabel}>Cwallet ID</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={styles.idBoxVal}>{currentAccount.uid}</Text>
                <Ionicons name="copy-outline" size={15} color={COLORS.textSecondary} />
              </View>
            </TouchableOpacity>
          </View>

          <View style={{ flex: 1 }} />

          <TouchableOpacity
            style={styles.shareQrCta}
            activeOpacity={0.85}
            onPress={() => {
              triggerHaptic();
              setSharePosterOpen(true);
            }}
          >
            <Text style={styles.shareQrCtaText}>Share QR code</Text>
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
            <TouchableOpacity
              onPress={() => {
                triggerHaptic();
                setAllCoinsSheet(true);
              }}
            >
              <Text style={styles.allCoinsLink}>All coins ›</Text>
            </TouchableOpacity>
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
                  <Text
                    style={[
                      styles.coinLabel,
                      active && { fontWeight: '700', color: COLORS.textPrimary },
                    ]}
                  >
                    {coin.symbol}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.networkHeading}>Choose a network for {selectedCoin}</Text>
          <Text style={styles.networkSub}>Tap a network to see your address.</Text>

          {networks.map((net) => (
            <TouchableOpacity
              key={net.id}
              style={styles.networkRow}
              activeOpacity={0.75}
              onPress={() => {
                triggerHaptic();
                navigation.navigate('ReceiveQr', {
                  symbol: selectedCoin,
                  networkId: net.id,
                });
              }}
            >
              <View style={{ marginRight: 12 }}>
                <TokenBadge symbol={net.short} color={net.color} size={30} />
              </View>
              <Text style={styles.netName}>{net.name}</Text>
              <Ionicons name="chevron-forward" size={16} color={COLORS.textMuted} />
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* All Coins Bottom Sheet */}
      <AnimatedBottomSheet visible={allCoinsSheet} onClose={() => setAllCoinsSheet(false)}>
        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>All coins</Text>
          <TouchableOpacity onPress={() => setAllCoinsSheet(false)}>
            <Ionicons name="close" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>
        <ScrollView style={{ maxHeight: 380 }} showsVerticalScrollIndicator={false}>
          {ALL_COINS.map((c) => (
            <TouchableOpacity
              key={c.symbol}
              style={styles.sheetCoinRow}
              onPress={() => {
                triggerHaptic();
                setSelectedCoin(c.symbol);
                setAllCoinsSheet(false);
              }}
            >
              <TokenBadge symbol={c.symbol} color={c.color} size={32} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.sheetCoinSym}>{c.symbol}</Text>
                <Text style={styles.sheetCoinName}>{c.name}</Text>
              </View>
              {selectedCoin === c.symbol && (
                <Ionicons name="checkmark-circle" size={20} color="#65A30D" />
              )}
            </TouchableOpacity>
          ))}
        </ScrollView>
      </AnimatedBottomSheet>

      {/* Share Poster & Share Via Modal (01:12.0–01:13.5) */}
      <SharePosterModal
        visible={sharePosterOpen}
        onClose={() => setSharePosterOpen(false)}
        mode="cwalletId"
        qrValue={`cwallet://pay?uid=${currentAccount.uid}`}
        nickname={currentAccount.nickname}
        uid={currentAccount.uid}
        onToast={showToast}
      />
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
    position: 'relative',
  },
  slidingDarkPill: {
    position: 'absolute',
    top: 3,
    bottom: 3,
    left: 3,
    backgroundColor: COLORS.bgDarkCard,
    borderRadius: RADII.pill,
  },
  segmentBtn: { flex: 1, paddingVertical: 9, borderRadius: RADII.pill, alignItems: 'center', zIndex: 2 },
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
  allCoinsLink: { fontSize: 12, color: COLORS.textSecondary, fontWeight: '500' },
  quickRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  coinChip: { alignItems: 'center', width: 58 },
  coinRing: { padding: 3, borderRadius: 24, borderWidth: 2, borderColor: 'transparent' },
  coinRingActive: { borderColor: '#111111', backgroundColor: '#F3F4F6' },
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
  netName: { flex: 1, fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  cwalletIdBody: {
    flex: 1,
    paddingTop: 24,
    paddingBottom: 12,
  },
  cwalletQrCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#ECEEF1',
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  cardUserRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cardAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardNickname: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  scanHintText: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    marginBottom: 16,
  },
  idCopyBox: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F7F8F9',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  idBoxLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  idBoxVal: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  shareQrCta: {
    height: 50,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.bgDarkCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareQrCtaText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sheetTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  sheetCoinRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
  },
  sheetCoinSym: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  sheetCoinName: { fontSize: 12, color: COLORS.textMuted, marginTop: 1 },
});
