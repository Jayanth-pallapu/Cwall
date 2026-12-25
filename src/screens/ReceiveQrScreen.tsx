import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { COLORS, RADII } from '../theme/tokens';
import { COIN_RECEIVE_NETWORKS } from '../data/mockData';
import { TokenBadge } from '../components/BrandIcons';
import { AnimatedBottomSheet } from '../components/Animations';
import { ChecksumAddressText, QrCodeMatrix, SharePosterModal } from '../components/QrCodeMatrix';
import { useAppState } from '../context/AppStateContext';
import { RootStackParamList } from '../navigation/types';

const COIN_COLORS: Record<string, string> = {
  USDT: '#26A17B',
  BTC: '#F7931A',
  ETH: '#627EEA',
  USDC: '#2775CA',
  SOL: '#141414',
  BNB: '#F3BA2F',
  TRX: '#EF0027',
};

export const ReceiveQrScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RootStackParamList, 'ReceiveQr'>>();
  const { symbol, networkId } = route.params;
  const { triggerHaptic, showToast } = useAppState();

  const [sharePosterOpen, setSharePosterOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);

  const coinColor = COIN_COLORS[symbol.toUpperCase()] ?? '#26A17B';

  const network = useMemo(() => {
    const list = COIN_RECEIVE_NETWORKS[symbol.toUpperCase()] ?? COIN_RECEIVE_NETWORKS.USDT;
    return list.find((n) => n.id === networkId) ?? list[0];
  }, [networkId, symbol]);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Header (00:58.5, 01:08.0) */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Receive {symbol}</Text>
        <TouchableOpacity onPress={() => setInfoOpen(true)} hitSlop={8}>
          <Ionicons name="information-circle-outline" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
      </View>

      {/* Network Subtitle Pill */}
      <View style={styles.networkBadgeRow}>
        <TokenBadge symbol={network.short} color={network.color} size={18} />
        <Text style={styles.networkBadgeText}>{network.name}</Text>
      </View>

      {/* Main White QR & Checksum Address Card */}
      <View style={styles.qrCard}>
        <View style={styles.qrWrap}>
          <QrCodeMatrix
            value={network.address}
            size={206}
            centerOverlay={
              <View style={styles.tokenCenterRing}>
                <TokenBadge symbol={symbol} color={coinColor} size={38} />
              </View>
            }
          />
        </View>

        <View style={styles.cardDivider} />

        <View style={styles.addressBlock}>
          <Text style={styles.addressLabel}>Your {symbol} address</Text>
          <ChecksumAddressText address={network.address} />
        </View>
      </View>

      {/* Minimum Deposit Row */}
      <View style={styles.minDepositRow}>
        <Text style={styles.minDepositLabel}>Minimum deposit</Text>
        <Text style={styles.minDepositVal}>{network.minDeposit ?? `0.001 ${symbol}`}</Text>
      </View>

      <View style={{ flex: 1 }} />

      {/* Bottom Sticky Share + Copy Pill Buttons */}
      <View style={styles.bottomActions}>
        <TouchableOpacity
          style={styles.shareBtn}
          activeOpacity={0.8}
          onPress={() => {
            triggerHaptic();
            setSharePosterOpen(true);
          }}
        >
          <Ionicons name="share-outline" size={18} color={COLORS.textPrimary} />
          <Text style={styles.shareBtnText}>Share</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.copyBtn}
          activeOpacity={0.85}
          onPress={() => {
            triggerHaptic();
            showToast(`${symbol} address copied to clipboard`);
          }}
        >
          <Ionicons name="copy-outline" size={17} color="#FFFFFF" />
          <Text style={styles.copyBtnText}>Copy</Text>
        </TouchableOpacity>
      </View>

      <SharePosterModal
        visible={sharePosterOpen}
        onClose={() => setSharePosterOpen(false)}
        mode="onchain"
        qrValue={network.address}
        symbol={symbol}
        tokenColor={coinColor}
        networkName={network.name}
        onToast={showToast}
      />

      <AnimatedBottomSheet visible={infoOpen} onClose={() => setInfoOpen(false)} maxHeightPct={0.42}>
        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>Deposit notice</Text>
          <TouchableOpacity onPress={() => setInfoOpen(false)}>
            <Ionicons name="close" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>
        <Text style={styles.sheetBody}>
          • Send only {symbol} via {network.name} to this deposit address.{'\n\n'}
          • Deposits below {network.minDeposit ?? `0.001 ${symbol}`} will not be credited.
        </Text>
      </AnimatedBottomSheet>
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
  networkBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    marginTop: 6,
    marginBottom: 18,
  },
  networkBadgeText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  qrCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#ECEEF1',
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  qrWrap: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  tokenCenterRing: {
    backgroundColor: '#FFFFFF',
    padding: 3,
    borderRadius: 24,
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginVertical: 16,
  },
  addressBlock: {
    gap: 6,
  },
  addressLabel: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  minDepositRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 18,
    paddingHorizontal: 4,
  },
  minDepositLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  minDepositVal: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  bottomActions: {
    flexDirection: 'row',
    gap: 12,
    paddingBottom: 12,
  },
  shareBtn: {
    flex: 1,
    height: 50,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  shareBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  copyBtn: {
    flex: 1,
    height: 50,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.bgDarkCard,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  copyBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sheetTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  sheetBody: { fontSize: 13.5, lineHeight: 20, color: COLORS.textSecondary },
});
