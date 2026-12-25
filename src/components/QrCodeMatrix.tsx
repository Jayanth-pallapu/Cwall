import React, { useMemo } from 'react';
import {
  Modal,
  Pressable,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADII } from '../theme/tokens';
import { CwalletRoundedBadge, TokenBadge, XLogoIcon } from './BrandIcons';

interface QrCodeMatrixProps {
  value: string;
  size?: number;
  centerOverlay?: React.ReactNode;
}

function hashSeed(input: string, index: number): number {
  let h = 2166136261 ^ index;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function isFinderModule(r: number, c: number, startR: number, startC: number): boolean | null {
  const dr = r - startR;
  const dc = c - startC;
  if (dr < -1 || dr > 7 || dc < -1 || dc > 7) return null;
  if (dr === -1 || dr === 7 || dc === -1 || dc === 7) return false; // separator
  if (dr === 0 || dr === 6 || dc === 0 || dc === 6) return true; // outer ring
  if (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4) return true; // inner 3x3
  return false;
}

export const QrCodeMatrix: React.FC<QrCodeMatrixProps> = ({
  value,
  size = 196,
  centerOverlay,
}) => {
  const gridCount = 27;

  const matrix = useMemo(() => {
    const rows: boolean[][] = [];
    for (let r = 0; r < gridCount; r++) {
      const row: boolean[] = [];
      for (let c = 0; c < gridCount; c++) {
        // Center cutout for logo overlay (rows 10..16, cols 10..16)
        if (centerOverlay && r >= 10 && r <= 16 && c >= 10 && c <= 16) {
          row.push(false);
          continue;
        }

        const f1 = isFinderModule(r, c, 0, 0);
        if (f1 !== null) {
          row.push(f1);
          continue;
        }
        const f2 = isFinderModule(r, c, 0, gridCount - 7);
        if (f2 !== null) {
          row.push(f2);
          continue;
        }
        const f3 = isFinderModule(r, c, gridCount - 7, 0);
        if (f3 !== null) {
          row.push(f3);
          continue;
        }

        // Alignment pattern at bottom-right (18..22, 18..22)
        if (r >= 18 && r <= 22 && c >= 18 && c <= 22) {
          const ar = r - 18;
          const ac = c - 18;
          const on = ar === 0 || ar === 4 || ac === 0 || ac === 4 || (ar === 2 && ac === 2);
          row.push(on);
          continue;
        }

        // Timing patterns
        if (r === 6) {
          row.push(c % 2 === 0);
          continue;
        }
        if (c === 6) {
          row.push(r % 2 === 0);
          continue;
        }

        const h = hashSeed(value || 'cwallet', r * gridCount + c);
        row.push((h & 7) < 4);
      }
      rows.push(row);
    }
    return rows;
  }, [centerOverlay, value]);

  const cell = size / gridCount;

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <Rect x={0} y={0} width={size} height={size} fill="#FFFFFF" />
        {matrix.map((row, r) =>
          row.map((filled, c) =>
            filled ? (
              <Rect
                key={`${r}-${c}`}
                x={c * cell}
                y={r * cell}
                width={cell * 0.94}
                height={cell * 0.94}
                rx={cell * 0.16}
                fill="#111111"
              />
            ) : null
          )
        )}
      </Svg>
      {centerOverlay && <View style={styles.centerOverlayWrap}>{centerOverlay}</View>}
    </View>
  );
};

export const ChecksumAddressText: React.FC<{ address: string }> = ({ address }) => {
  if (!address || address.length <= 10) {
    return <Text style={styles.addrBold}>{address}</Text>;
  }
  const head = address.slice(0, 4);
  const mid = address.slice(4, -4);
  const tail = address.slice(-4);
  return (
    <Text style={styles.addrBase}>
      <Text style={styles.addrBold}>{head}</Text>
      {mid}
      <Text style={styles.addrBold}>{tail}</Text>
    </Text>
  );
};

export interface SharePosterModalProps {
  visible: boolean;
  onClose: () => void;
  mode: 'cwalletId' | 'onchain';
  qrValue: string;
  nickname?: string;
  uid?: string;
  symbol?: string;
  tokenColor?: string;
  networkName?: string;
  onToast?: (msg: string) => void;
}

export const SharePosterModal: React.FC<SharePosterModalProps> = ({
  visible,
  onClose,
  mode,
  qrValue,
  nickname = 'Grimreaper',
  uid = '37368829',
  symbol = 'USDT',
  tokenColor = '#26A17B',
  networkName = 'TRON (TRC20)',
  onToast,
}) => {
  const handleSystemShare = async () => {
    const message =
      mode === 'cwalletId'
        ? `Pay me on Cwallet (Zero fees) — Cwallet ID: ${uid}`
        : `My ${symbol} (${networkName}) Deposit Address: ${qrValue}`;
    try {
      await Share.share({ message });
    } catch {
      // ignore dismissed share
    }
  };

  const handleAction = (label: string) => {
    if (label === 'Save image') {
      onToast?.('QR poster saved to gallery');
      onClose();
      return;
    }
    if (label === 'Copy') {
      onToast?.(mode === 'cwalletId' ? `Copied Cwallet ID: ${uid}` : 'Address copied to clipboard');
      onClose();
      return;
    }
    handleSystemShare();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.modalRoot}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

        {/* Upper Floating Branded Poster Card (01:12.0–01:13.5) */}
        <View style={styles.posterOuterWrap} pointerEvents="box-none">
          <View style={styles.posterCard}>
            <Text style={styles.posterBrand}>Cwallet</Text>
            <Text style={styles.posterTagline}>Secure, fast and flexible crypto wallet.</Text>

            <View style={styles.posterQrBox}>
              {mode === 'cwalletId' ? (
                <View style={styles.posterUserRow}>
                  <View style={styles.posterAvatar}>
                    <Text style={{ fontSize: 14 }}>🦆</Text>
                  </View>
                  <Text style={styles.posterUserName}>{nickname}</Text>
                </View>
              ) : (
                <View style={styles.posterUserRow}>
                  <TokenBadge symbol={symbol} color={tokenColor} size={22} />
                  <Text style={styles.posterUserName}>
                    {symbol} · {networkName}
                  </Text>
                </View>
              )}

              <View style={{ marginVertical: 10 }}>
                <QrCodeMatrix
                  value={qrValue}
                  size={142}
                  centerOverlay={
                    mode === 'cwalletId' ? (
                      <CwalletRoundedBadge size={32} />
                    ) : (
                      <View style={styles.qrTokenRing}>
                        <TokenBadge symbol={symbol} color={tokenColor} size={28} />
                      </View>
                    )
                  }
                />
              </View>

              <Text style={styles.posterScanHint}>
                {mode === 'cwalletId' ? 'Scan with Cwallet to pay me' : `Send only ${symbol} on ${networkName}`}
              </Text>

              <View style={styles.posterIdPill}>
                <Text style={styles.posterIdLabel}>
                  {mode === 'cwalletId' ? 'Cwallet ID' : 'Address'}
                </Text>
                <Text style={styles.posterIdValue} numberOfLines={1}>
                  {mode === 'cwalletId'
                    ? uid
                    : `${qrValue.slice(0, 8)}...${qrValue.slice(-6)}`}
                </Text>
              </View>
            </View>

            <View style={styles.posterDownloadBar}>
              <CwalletRoundedBadge size={28} />
              <View style={{ flex: 1, marginLeft: 8 }}>
                <Text style={styles.downloadTitle}>Cwallet</Text>
                <Text style={styles.downloadSub}>Download Cwallet · Track and trade anywhere</Text>
              </View>
              <Svg width={24} height={24} viewBox="0 0 24 24">
                <Path
                  d="M3 3h7v7H3V3zm2 2v3h3V5H5zm9-2h7v7h-7V3zm2 2v3h3V5h-3zM3 14h7v7H3v-7zm2 2v3h3v-3H5zm9-2h3v3h-3v-3zm4 0h3v3h-3v-3zm-4 4h3v3h-3v-3zm4 0h3v3h-3v-3z"
                  fill="#111111"
                />
              </Svg>
            </View>
          </View>
        </View>

        {/* Bottom Share Via Sheet */}
        <View style={styles.shareSheet}>
          <View style={styles.sheetHandle} />
          <View style={styles.shareHeader}>
            <Text style={styles.shareTitle}>Share via</Text>
            <TouchableOpacity onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={22} color={COLORS.textPrimary} />
            </TouchableOpacity>
          </View>

          <View style={styles.targetsRow}>
            <TouchableOpacity style={styles.targetItem} onPress={() => handleAction('Save image')}>
              <View style={[styles.targetCircle, { backgroundColor: '#F3F4F6' }]}>
                <Ionicons name="download-outline" size={22} color={COLORS.textPrimary} />
              </View>
              <Text style={styles.targetLabel}>Save image</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.targetItem} onPress={() => handleAction('Copy')}>
              <View style={[styles.targetCircle, { backgroundColor: '#F3F4F6' }]}>
                <Ionicons name="copy-outline" size={20} color={COLORS.textPrimary} />
              </View>
              <Text style={styles.targetLabel}>Copy</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.targetItem} onPress={() => handleAction('Telegram')}>
              <View style={[styles.targetCircle, { backgroundColor: '#0EA5E9' }]}>
                <Ionicons name="paper-plane" size={20} color="#FFFFFF" />
              </View>
              <Text style={styles.targetLabel}>Telegram</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.targetItem} onPress={() => handleAction('X')}>
              <View style={[styles.targetCircle, { backgroundColor: '#111111' }]}>
                <XLogoIcon size={17} color="#FFFFFF" />
              </View>
              <Text style={styles.targetLabel}>X</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.targetItem} onPress={() => handleAction('More')}>
              <View style={[styles.targetCircle, { backgroundColor: '#F3F4F6' }]}>
                <Ionicons name="ellipsis-horizontal" size={20} color={COLORS.textPrimary} />
              </View>
              <Text style={styles.targetLabel}>More</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  centerOverlayWrap: {
    position: 'absolute',
    backgroundColor: '#FFFFFF',
    padding: 3,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrTokenRing: {
    backgroundColor: '#FFFFFF',
    padding: 2,
    borderRadius: 20,
  },
  addrBase: {
    fontSize: 13,
    lineHeight: 20,
    color: '#6B7280',
    fontVariant: ['tabular-nums'],
  },
  addrBold: {
    fontWeight: '800',
    color: '#111111',
  },
  modalRoot: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'space-between',
  },
  posterOuterWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingTop: 34,
  },
  posterCard: {
    width: '100%',
    maxWidth: 296,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  posterBrand: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: -0.5,
  },
  posterTagline: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
    marginBottom: 12,
  },
  posterQrBox: {
    borderWidth: 1,
    borderColor: '#ECEEF1',
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  posterUserRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  posterAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  posterUserName: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  posterScanHint: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginBottom: 10,
  },
  posterIdPill: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F7F8F9',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  posterIdLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  posterIdValue: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textPrimary,
    maxWidth: 150,
  },
  posterDownloadBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7F8F9',
    borderRadius: 12,
    padding: 10,
    marginTop: 12,
  },
  downloadTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  downloadSub: {
    fontSize: 9.5,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  shareSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: RADII.xl,
    borderTopRightRadius: RADII.xl,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 30,
  },
  sheetHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D1D5DB',
    alignSelf: 'center',
    marginBottom: 14,
  },
  shareHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  shareTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  targetsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  targetItem: {
    alignItems: 'center',
    width: 60,
  },
  targetCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  targetLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 6,
    fontWeight: '500',
    textAlign: 'center',
  },
});
