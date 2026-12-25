import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS, RADII } from '../theme/tokens';
import { COIN_RECEIVE_NETWORKS, NetworkOption } from '../data/mockData';
import { useAppState } from '../context/AppStateContext';
import { TokenBadge } from '../components/BrandIcons';
import { AnimatedBottomSheet, SweepingArcSpinner, TopErrorBanner } from '../components/Animations';
import { RootStackParamList } from '../navigation/types';

const SEND_TOKENS = [
  { symbol: 'USDT', name: 'Tether USD', color: '#26A17B', unitUsd: 1.0 },
  { symbol: 'BTC', name: 'Bitcoin', color: '#F7931A', unitUsd: 45240.3 },
  { symbol: 'ETH', name: 'Ethereum', color: '#627EEA', unitUsd: 1465.68 },
  { symbol: 'USDC', name: 'USD Coin', color: '#2775CA', unitUsd: 1.0 },
  { symbol: 'SOL', name: 'Solana', color: '#141414', unitUsd: 57.27 },
];

const OPERATORS = ['+', '−', '×', '÷'] as const;
const NUM_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['.', '0', '⌫'],
];

function evaluateExpression(expr: string): number {
  if (!expr) return 0;
  const sanitized = expr
    .replace(/−/g, '-')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/[+\-*/.]$/, '');
  if (!sanitized) return 0;
  try {
    // Safe simple left-to-right / precedence arithmetic parser without eval
    const tokens = sanitized.match(/(\d+\.?\d*|\.\d+|[+\-*/])/g);
    if (!tokens || tokens.length === 0) return 0;
    const nums: number[] = [];
    const ops: string[] = [];
    const prec = (op: string) => (op === '*' || op === '/' ? 2 : 1);
    const apply = () => {
      const b = nums.pop() ?? 0;
      const a = nums.pop() ?? 0;
      const op = ops.pop();
      if (op === '+') nums.push(a + b);
      else if (op === '-') nums.push(a - b);
      else if (op === '*') nums.push(a * b);
      else if (op === '/') nums.push(b === 0 ? 0 : a / b);
    };
    for (const t of tokens) {
      if (/^[+\-*/]$/.test(t)) {
        while (ops.length > 0 && prec(ops[ops.length - 1]) >= prec(t)) apply();
        ops.push(t);
      } else {
        nums.push(parseFloat(t) || 0);
      }
    }
    while (ops.length > 0) apply();
    const res = nums[0] ?? 0;
    return Number.isFinite(res) && res >= 0 ? res : 0;
  } catch {
    return 0;
  }
}

export const SendTokenScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'SendToken'>>();
  const insets = useSafeAreaInsets();
  const { portfolioAssets, marketPrices, executeSend, triggerHaptic, showToast } = useAppState();

  const [selectedSymbol, setSelectedSymbol] = useState(route.params.symbol || 'USDT');
  const networksForCoin = useMemo(
    () => COIN_RECEIVE_NETWORKS[selectedSymbol] ?? COIN_RECEIVE_NETWORKS.USDT,
    [selectedSymbol]
  );

  const [selectedNetwork, setSelectedNetwork] = useState<NetworkOption>(() => {
    const bsc = networksForCoin.find((n) => n.id === 'bsc');
    return bsc ?? networksForCoin[0];
  });

  useEffect(() => {
    const bsc = networksForCoin.find((n) => n.id === 'bsc');
    setSelectedNetwork(bsc ?? networksForCoin[0]);
  }, [networksForCoin]);

  const [expr, setExpr] = useState('');
  const [keypadOpen, setKeypadOpen] = useState(true);
  const [gasUpdating, setGasUpdating] = useState(true);
  const [sending, setSending] = useState(false);

  const [tokenSheet, setTokenSheet] = useState(false);
  const [networkSheet, setNetworkSheet] = useState(false);
  const [infoSheet, setInfoSheet] = useState(false);
  const [errorBanner, setErrorBanner] = useState<{ title: string; message: string } | null>(null);
  const dismissErrorBanner = useCallback(() => setErrorBanner(null), []);

  // Blinking lime cursor matching 00:38–00:50
  const cursorOpacity = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(cursorOpacity, { toValue: 0, duration: 480, useNativeDriver: true }),
        Animated.timing(cursorOpacity, { toValue: 1, duration: 480, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [cursorOpacity]);

  // Gas fee "Updating..." spinner transition (00:32.2 -> 00:33.0)
  useEffect(() => {
    setGasUpdating(true);
    const id = setTimeout(() => setGasUpdating(false), 420);
    return () => clearTimeout(id);
  }, [selectedSymbol, selectedNetwork.id, expr]);

  const tokenMeta = useMemo(
    () => SEND_TOKENS.find((t) => t.symbol === selectedSymbol) ?? SEND_TOKENS[0],
    [selectedSymbol]
  );

  const availableBalance = useMemo(() => {
    const found = portfolioAssets.find(
      (a) => a.symbol.toUpperCase() === selectedSymbol.toUpperCase()
    );
    if (!found) return 0;
    return parseFloat(found.balance.replace(/[^0-9.-]/g, '')) || 0;
  }, [portfolioAssets, selectedSymbol]);

  const numericAmount = useMemo(() => evaluateExpression(expr), [expr]);
  const exceedsBalance = numericAmount > availableBalance && expr.length > 0;
  const unitUsd = marketPrices[selectedSymbol]?.price ?? tokenMeta.unitUsd;
  const usdEstimate = numericAmount * unitUsd;

  const handleKeyPress = (key: string) => {
    triggerHaptic();
    if (key === '⌫') {
      setExpr((prev) => prev.slice(0, -1));
      return;
    }
    const isOp = ['+', '−', '×', '÷'].includes(key);
    setExpr((prev) => {
      if (isOp) {
        if (!prev) return '';
        if (['+', '−', '×', '÷'].includes(prev.slice(-1))) {
          return prev.slice(0, -1) + key;
        }
        return prev + key;
      }
      if (key === '.') {
        const parts = prev.split(/[+−×÷]/);
        const lastPart = parts[parts.length - 1];
        if (lastPart.includes('.')) return prev;
        return prev ? prev + '.' : '0.';
      }
      if (prev === '0') return key;
      return prev + key;
    });
  };

  const handlePctChip = (pct: number) => {
    triggerHaptic();
    if (availableBalance <= 0) {
      setExpr('0');
      return;
    }
    const val = availableBalance * pct;
    const formatted = Number(val.toFixed(2)).toString();
    setExpr(formatted);
  };

  const handleSendNow = async () => {
    if (numericAmount <= 0 || exceedsBalance || sending) return;
    triggerHaptic();
    setErrorBanner(null);
    setSending(true);
    try {
      await executeSend(route.params.recipient, selectedSymbol, numericAmount);
      showToast(`Sent ${numericAmount} ${selectedSymbol} successfully`);
      navigation.popToTop();
    } catch (e: unknown) {
      console.warn('[Send] transfer failed:', e);
      setErrorBanner({
        title: 'Transaction failed',
        message: 'Please reach out to customer support for more information.',
      });
    } finally {
      setSending(false);
    }
  };

  const feeText = route.params.isInternal
    ? '0 USDT'
    : `${selectedNetwork.feeUsdt ?? '0.5'} USDT`;
  const feeUsdText = route.params.isInternal
    ? '$0.00'
    : `$${Number(selectedNetwork.feeUsdt ?? '0.5').toFixed(2)}`;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <TopErrorBanner
        visible={Boolean(errorBanner)}
        title={errorBanner?.title ?? ''}
        message={errorBanner?.message ?? ''}
        onDismiss={dismissErrorBanner}
        topOffset={Math.max(insets.top, 8) + 8}
      />
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="arrow-back" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <TokenBadge symbol={tokenMeta.symbol} color={tokenMeta.color} size={22} />
          <Text style={styles.headerTitle}>Send {tokenMeta.symbol}</Text>
        </View>
        <TouchableOpacity onPress={() => setInfoSheet(true)} hitSlop={8}>
          <Ionicons name="information-circle-outline" size={22} color={COLORS.textPrimary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Card 1: To Recipient */}
        <View style={styles.card}>
          <View style={styles.toRow}>
            <Text style={styles.cardFieldLabel}>To</Text>
            <Text style={styles.toAddressText}>{route.params.recipient}</Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('AddressBook')}
              hitSlop={8}
            >
              <Ionicons name="book-outline" size={18} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Card 2: Token & Network */}
        <View style={styles.card}>
          <TouchableOpacity
            style={styles.selectorRow}
            onPress={() => {
              triggerHaptic();
              setTokenSheet(true);
            }}
          >
            <Text style={styles.cardFieldLabel}>Token</Text>
            <View style={styles.selectorRight}>
              <TokenBadge symbol={tokenMeta.symbol} color={tokenMeta.color} size={20} />
              <Text style={styles.selectorPrimary}>{tokenMeta.symbol}</Text>
              <Text style={styles.selectorMuted}>{tokenMeta.name}</Text>
              <Ionicons name="chevron-down" size={15} color={COLORS.textSecondary} />
            </View>
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity
            style={styles.selectorRow}
            onPress={() => {
              if (route.params.isInternal) return;
              triggerHaptic();
              setNetworkSheet(true);
            }}
          >
            <Text style={styles.cardFieldLabel}>Network</Text>
            <View style={styles.selectorRight}>
              <TokenBadge
                symbol={route.params.isInternal ? 'USDT' : selectedNetwork.short}
                color={route.params.isInternal ? '#26A17B' : selectedNetwork.color}
                size={20}
              />
              <Text style={styles.selectorPrimary}>
                {route.params.isInternal ? 'Cwallet ID (Instant)' : selectedNetwork.name}
              </Text>
              {!route.params.isInternal && (
                <Ionicons name="chevron-down" size={15} color={COLORS.textSecondary} />
              )}
            </View>
          </TouchableOpacity>
        </View>

        {/* Card 3: Amount + 25% 50% MAX + Red Balance Check (00:38–00:50) */}
        <View style={styles.card}>
          <View style={styles.amountTopRow}>
            <Text style={styles.cardFieldLabel}>Amount</Text>
            <View style={styles.pctChipsRow}>
              <TouchableOpacity style={styles.pctChip} onPress={() => handlePctChip(0.25)}>
                <Text style={styles.pctChipText}>25%</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.pctChip} onPress={() => handlePctChip(0.5)}>
                <Text style={styles.pctChipText}>50%</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.pctChip} onPress={() => handlePctChip(1)}>
                <Text style={styles.pctChipText}>MAX</Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            activeOpacity={0.9}
            style={styles.amountDisplayRow}
            onPress={() => setKeypadOpen(true)}
          >
            <View style={styles.amountValueWrap}>
              <Text
                style={[
                  styles.amountBigText,
                  !expr && { color: COLORS.textMuted },
                  exceedsBalance && { color: COLORS.loss },
                ]}
                numberOfLines={1}
              >
                {expr || '0'}
              </Text>
              {keypadOpen && (
                <Animated.View style={[styles.limeCursor, { opacity: cursorOpacity }]} />
              )}
            </View>

            <View style={styles.amountRightControls}>
              {expr.length > 0 && (
                <TouchableOpacity
                  onPress={() => {
                    triggerHaptic();
                    setExpr('');
                  }}
                  hitSlop={8}
                >
                  <Ionicons name="close-circle" size={18} color="#9CA3AF" />
                </TouchableOpacity>
              )}
              <Text style={styles.amountUnitText}>{tokenMeta.symbol}</Text>
            </View>
          </TouchableOpacity>

          <Text style={[styles.usdEstText, exceedsBalance && { color: COLORS.loss }]}>
            ≈ ${usdEstimate.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </Text>

          <View style={[styles.divider, { marginVertical: 12 }]} />

          <View style={styles.availRow}>
            <Text style={styles.availLeft}>
              Available{' '}
              <Text style={styles.availBold}>
                {availableBalance.toLocaleString('en-US', { maximumFractionDigits: 6 })}{' '}
                {tokenMeta.symbol}
              </Text>
            </Text>
            <TouchableOpacity
              onPress={() => {
                triggerHaptic();
                navigation.navigate('Receive');
              }}
            >
              <Text style={styles.addFundsText}>Add funds ›</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Card 4: Gas Fee with "Updating..." Lime Spinner (00:32.2 -> 00:33.0) */}
        <View style={styles.card}>
          <View style={styles.gasRow}>
            <TouchableOpacity onPress={() => setInfoSheet(true)}>
              <Text style={styles.gasLabel}>Gas fee</Text>
            </TouchableOpacity>

            {gasUpdating ? (
              <View style={styles.gasUpdatingWrap}>
                <SweepingArcSpinner size={15} color="#7ED321" strokeWidth={2.4} />
                <Text style={styles.gasUpdatingText}>Updating...</Text>
              </View>
            ) : (
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.gasPrimary}>
                  {feeText} <Text style={styles.gasUsdMuted}>({feeUsdText})</Text>
                </Text>
                <Text style={styles.gasPointHint}>or {'<'} $0.01 in Cwallet Point</Text>
              </View>
            )}
          </View>
        </View>

        {/* Primary CTA Pill */}
        <TouchableOpacity
          style={[
            styles.ctaBtn,
            numericAmount > 0 && !exceedsBalance && styles.ctaBtnActive,
          ]}
          disabled={numericAmount <= 0 || exceedsBalance || sending}
          onPress={handleSendNow}
        >
          {numericAmount <= 0 ? (
            <Text style={styles.ctaTextDisabled}>Enter amount</Text>
          ) : (
            <View style={{ alignItems: 'center' }}>
              <Text
                style={[
                  styles.ctaTitle,
                  exceedsBalance && { color: '#9CA3AF' },
                ]}
              >
                {sending ? 'Sending...' : 'Send now'}
              </Text>
              <Text
                style={[
                  styles.ctaSubAmount,
                  exceedsBalance && { color: '#9CA3AF' },
                ]}
              >
                {numericAmount.toLocaleString('en-US', { maximumFractionDigits: 6 })}{' '}
                {tokenMeta.symbol}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </ScrollView>

      {/* Custom 4-Column Calculator Keypad (+ − × ÷ on left column, 00:38.0–00:50.5) */}
      {keypadOpen && (
        <View style={styles.keypadContainer}>
          <View style={styles.keypadInner}>
            {/* Left Operator Column */}
            <View style={styles.opColumn}>
              {OPERATORS.map((op) => (
                <TouchableOpacity
                  key={op}
                  style={styles.opKey}
                  activeOpacity={0.65}
                  onPress={() => handleKeyPress(op)}
                >
                  <Text style={styles.opKeyText}>{op}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Right 3x4 Number Grid */}
            <View style={styles.numGrid}>
              {NUM_ROWS.map((row, rIdx) => (
                <View key={rIdx} style={styles.numRow}>
                  {row.map((k) => (
                    <TouchableOpacity
                      key={k}
                      style={styles.numKey}
                      activeOpacity={0.65}
                      onPress={() => handleKeyPress(k)}
                    >
                      {k === '⌫' ? (
                        <Ionicons name="backspace-outline" size={22} color={COLORS.textPrimary} />
                      ) : (
                        <Text style={styles.numKeyText}>{k}</Text>
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              ))}
            </View>
          </View>
        </View>
      )}

      {/* Token Picker Sheet */}
      <AnimatedBottomSheet visible={tokenSheet} onClose={() => setTokenSheet(false)}>
        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>Select token</Text>
          <TouchableOpacity onPress={() => setTokenSheet(false)}>
            <Ionicons name="close" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>
        {SEND_TOKENS.map((t) => (
          <TouchableOpacity
            key={t.symbol}
            style={styles.sheetOptionRow}
            onPress={() => {
              triggerHaptic();
              setSelectedSymbol(t.symbol);
              setTokenSheet(false);
            }}
          >
            <TokenBadge symbol={t.symbol} color={t.color} size={32} />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.sheetOptTitle}>{t.symbol}</Text>
              <Text style={styles.sheetOptSub}>{t.name}</Text>
            </View>
            {selectedSymbol === t.symbol && (
              <Ionicons name="checkmark-circle" size={20} color="#65A30D" />
            )}
          </TouchableOpacity>
        ))}
      </AnimatedBottomSheet>

      {/* Network Picker Sheet */}
      <AnimatedBottomSheet visible={networkSheet} onClose={() => setNetworkSheet(false)}>
        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>Select network</Text>
          <TouchableOpacity onPress={() => setNetworkSheet(false)}>
            <Ionicons name="close" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>
        {networksForCoin.map((net) => (
          <TouchableOpacity
            key={net.id}
            style={styles.sheetOptionRow}
            onPress={() => {
              triggerHaptic();
              setSelectedNetwork(net);
              setNetworkSheet(false);
            }}
          >
            <TokenBadge symbol={net.short} color={net.color} size={32} />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.sheetOptTitle}>{net.name}</Text>
              <Text style={styles.sheetOptSub}>Fee: {net.feeUsdt ?? '0.5'} USDT</Text>
            </View>
            {selectedNetwork.id === net.id && (
              <Ionicons name="checkmark-circle" size={20} color="#65A30D" />
            )}
          </TouchableOpacity>
        ))}
      </AnimatedBottomSheet>

      {/* Send Rules Info Sheet */}
      <AnimatedBottomSheet visible={infoSheet} onClose={() => setInfoSheet(false)} maxHeightPct={0.45}>
        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>Transfer details</Text>
          <TouchableOpacity onPress={() => setInfoSheet(false)}>
            <Ionicons name="close" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>
        <Text style={styles.infoBodyText}>
          • Ensure the recipient network matches the selected withdrawal network to avoid asset loss.{'\n\n'}
          • Transfers to Cwallet IDs settle instantly with zero network gas fees.
        </Text>
      </AnimatedBottomSheet>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.bgPrimary },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  headerCenter: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 10,
  },
  card: {
    backgroundColor: '#F7F8F9',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  toRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cardFieldLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: '500',
    minWidth: 52,
  },
  toAddressText: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.textPrimary,
    lineHeight: 19,
  },
  selectorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  selectorRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  selectorPrimary: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  selectorMuted: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  divider: {
    height: 1,
    backgroundColor: '#ECEEF1',
    marginVertical: 9,
  },
  amountTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pctChipsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  pctChip: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 11,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  pctChipText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  amountDisplayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  amountValueWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  amountBigText: {
    fontSize: 33,
    fontWeight: '800',
    color: COLORS.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  limeCursor: {
    width: 2.4,
    height: 30,
    backgroundColor: '#84CC16',
    marginLeft: 2,
    borderRadius: 1.5,
  },
  amountRightControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  amountUnitText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  usdEstText: {
    fontSize: 12.5,
    color: COLORS.textMuted,
    marginTop: 3,
    fontVariant: ['tabular-nums'],
  },
  availRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  availLeft: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
  },
  availBold: {
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  addFundsText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#65A30D',
  },
  gasRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  gasLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
    borderBottomWidth: 1,
    borderStyle: 'dotted',
    borderBottomColor: COLORS.textMuted,
  },
  gasUpdatingWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  gasUpdatingText: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  gasPrimary: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  gasUsdMuted: {
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  gasPointHint: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  ctaBtn: {
    height: 50,
    borderRadius: RADII.pill,
    backgroundColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  ctaBtnActive: {
    backgroundColor: COLORS.bgDarkCard,
  },
  ctaTextDisabled: {
    fontSize: 15,
    fontWeight: '700',
    color: '#9CA3AF',
  },
  ctaTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  ctaSubAmount: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.78)',
  },
  keypadContainer: {
    backgroundColor: '#F2F3F5',
    paddingHorizontal: 8,
    paddingTop: 8,
    paddingBottom: 6,
  },
  keypadInner: {
    flexDirection: 'row',
    gap: 6,
  },
  opColumn: {
    width: 54,
    gap: 6,
  },
  opKey: {
    height: 46,
    borderRadius: 10,
    backgroundColor: '#E4E6EA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  opKeyText: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  numGrid: {
    flex: 1,
    gap: 6,
  },
  numRow: {
    flexDirection: 'row',
    gap: 6,
  },
  numKey: {
    flex: 1,
    height: 46,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 1,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  numKeyText: {
    fontSize: 21,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sheetTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  sheetOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  sheetOptTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  sheetOptSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  infoBodyText: {
    fontSize: 13.5,
    lineHeight: 20,
    color: COLORS.textSecondary,
  },
});
