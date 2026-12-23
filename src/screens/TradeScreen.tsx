import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, RADII } from '../theme/tokens';
import { ORDERBOOK_ASKS, ORDERBOOK_BIDS } from '../data/mockData';
import { useAppState } from '../context/AppStateContext';
import { TokenBadge, WireframeEmptySphere } from '../components/BrandIcons';
import { CountdownRing } from '../components/Animations';

type TradeTab = 'Perps' | 'Swap' | 'Stocks' | 'Memes';

export const TradeScreen: React.FC = () => {
  const { tradeSubTab, setTradeSubTab, triggerHaptic, executeSwap, executePerpsOrder, perpsPositions } = useAppState();

  // Swap state
  const [swapMode, setSwapMode] = useState<'Market' | 'Bulk'>('Market');
  const [payAsset, setPayAsset] = useState({ symbol: 'USDT', color: '#26A17B', balance: '0.98' });
  const [recvAsset, setRecvAsset] = useState({ symbol: 'SOL', color: '#141414', balance: '0.00' });
  const [swapAmount, setSwapAmount] = useState('');
  const [quoteSec, setQuoteSec] = useState(30);
  const flipAnim = useRef(new Animated.Value(0)).current;

  // Perps state
  const [orderType, setOrderType] = useState<'Market' | 'Limit'>('Market');
  const [perpsAmount, setPerpsAmount] = useState('');
  const [tpSl, setTpSl] = useState(false);
  const [reduceOnly, setReduceOnly] = useState(false);
  const [perpsBottomTab, setPerpsBottomTab] = useState<'Orders' | 'Positions' | 'Balance'>('Positions');

  // Stocks & Memes state
  const [spotSide, setSpotSide] = useState<'Buy' | 'Sell'>('Buy');
  const [spotAmount, setSpotAmount] = useState('');
  const [spotBottomTab, setSpotBottomTab] = useState<'Orders' | 'Positions'>('Positions');

  useEffect(() => {
    const id = setInterval(() => {
      setQuoteSec((prev) => (prev <= 1 ? 30 : prev - 1));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const handleFlipSwap = () => {
    triggerHaptic();
    Animated.sequence([
      Animated.timing(flipAnim, { toValue: 1, duration: 220, useNativeDriver: true }),
      Animated.timing(flipAnim, { toValue: 0, duration: 0, useNativeDriver: true }),
    ]).start();
    const tmp = payAsset;
    setPayAsset(recvAsset);
    setRecvAsset(tmp);
  };

  const flipRotate = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  const renderSwap = () => {
    const numeric = parseFloat(swapAmount || '0');
    const estRecv = numeric > 0 ? (numeric * 0.01737944).toFixed(6) : '0.00';

    return (
      <ScrollView contentContainerStyle={styles.bodyPad} showsVerticalScrollIndicator={false}>
        <View style={styles.pillRow}>
          {(['Market', 'Bulk'] as const).map((m) => (
            <TouchableOpacity
              key={m}
              style={[styles.smallPill, swapMode === m && styles.smallPillActive]}
              onPress={() => { triggerHaptic(); setSwapMode(m); }}
            >
              <Text style={[styles.smallPillText, swapMode === m && styles.smallPillTextActive]}>{m}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={[styles.swapCard, styles.swapCardFocused]}>
          <Text style={styles.cardTopLabel}>Pay</Text>
          <View style={styles.swapInputRow}>
            <TextInput
              style={styles.swapNumberInput}
              placeholder="0.00"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="decimal-pad"
              value={swapAmount}
              onChangeText={setSwapAmount}
            />
            <TouchableOpacity style={styles.assetSelectorPill}>
              <TokenBadge symbol={payAsset.symbol} color={payAsset.color} size={20} />
              <Text style={styles.assetSelectorText}>{payAsset.symbol}</Text>
              <Ionicons name="chevron-down" size={14} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
          <View style={styles.balanceHintRow}>
            <Text style={styles.balanceHintText}>{payAsset.balance} {payAsset.symbol}</Text>
            <Ionicons name="add-circle-outline" size={14} color={COLORS.textSecondary} />
          </View>
          <View style={styles.pctRow}>
            {['10%', '25%', '50%', 'Max'].map((pct) => (
              <TouchableOpacity
                key={pct}
                style={styles.pctChip}
                onPress={() => {
                  triggerHaptic();
                  const mult = pct === 'Max' ? 1 : parseInt(pct, 10) / 100;
                  setSwapAmount((parseFloat(payAsset.balance) * mult).toFixed(2));
                }}
              >
                <Text style={styles.pctText}>{pct}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.flipWrap}>
          <TouchableOpacity style={styles.flipBtn} onPress={handleFlipSwap}>
            <Animated.View style={{ transform: [{ rotate: flipRotate }] }}>
              <Ionicons name="swap-vertical" size={18} color={COLORS.textPrimary} />
            </Animated.View>
          </TouchableOpacity>
        </View>

        <View style={styles.swapCard}>
          <Text style={styles.cardTopLabel}>Receive</Text>
          <View style={styles.swapInputRow}>
            <Text style={[styles.swapNumberInput, { color: numeric > 0 ? COLORS.textPrimary : COLORS.textMuted }]}>
              {estRecv}
            </Text>
            <TouchableOpacity style={styles.assetSelectorPill}>
              <TokenBadge symbol={recvAsset.symbol} color={recvAsset.color} size={20} />
              <Text style={styles.assetSelectorText}>{recvAsset.symbol}</Text>
              <Ionicons name="chevron-down" size={14} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.rateRow}>
          <View style={styles.rateLeft}>
            <Text style={styles.rateText}>1 {payAsset.symbol} = 0.01737944 {recvAsset.symbol}</Text>
            <CountdownRing secondsLeft={quoteSec} />
            <Text style={styles.rateTimer}>{quoteSec}s</Text>
          </View>
          <Ionicons name="options-outline" size={16} color={COLORS.textSecondary} />
        </View>

        <TouchableOpacity
          style={[styles.mainCta, numeric > 0 && { backgroundColor: COLORS.bgDarkCard }]}
          disabled={numeric <= 0}
          onPress={async () => {
            try {
              const recv = await executeSwap(payAsset.symbol, recvAsset.symbol, numeric);
              Alert.alert('Swap Succeeded', `Swapped ${swapAmount} ${payAsset.symbol} → ${recv.toFixed(6)} ${recvAsset.symbol}`);
              setSwapAmount('');
            } catch (e: unknown) {
              Alert.alert('Swap Failed', e instanceof Error ? e.message : 'Unable to execute swap');
            }
          }}
        >
          <Text style={[styles.mainCtaText, numeric > 0 && { color: COLORS.textWhite }]}>
            {numeric > 0 ? 'Confirm Swap' : 'Enter amount'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    );
  };

  const renderPerps = () => (
    <ScrollView contentContainerStyle={styles.bodyPad} showsVerticalScrollIndicator={false}>
      {/* Pair Header */}
      <View style={styles.pairHeader}>
        <View style={styles.pairLeft}>
          <TokenBadge symbol="BTC" color="#F7931A" label="₿" size={26} />
          <Text style={styles.pairTitle}>BTCUSDT</Text>
          <Ionicons name="chevron-down" size={16} color={COLORS.textSecondary} />
        </View>
        <View style={styles.pairIcons}>
          <Ionicons name="analytics-outline" size={18} color={COLORS.textPrimary} />
          <MaterialCommunityIcons name="finance" size={18} color={COLORS.textPrimary} />
          <Ionicons name="ellipsis-horizontal" size={18} color={COLORS.textPrimary} />
        </View>
      </View>

      {/* Funding & Countdown */}
      <View style={styles.fundingRow}>
        <Text style={styles.fundingLabel}>Funding / Countdown</Text>
        <Text style={styles.fundingVal}>0.0100% / 03:01:48</Text>
      </View>

      {/* Split Orderbook + Ticket */}
      <View style={styles.perpsSplit}>
        {/* Left Orderbook */}
        <View style={styles.orderbookCol}>
          <View style={styles.obHeader}>
            <Text style={styles.obColTitle}>Price{'\n'}(USDT)</Text>
            <Text style={[styles.obColTitle, { textAlign: 'right' }]}>Amount{'\n'}(USDT)</Text>
          </View>
          {ORDERBOOK_ASKS.map((row, idx) => (
            <View key={`ask-${idx}`} style={styles.obRow}>
              <View style={[styles.obDepthAsk, { width: `${row.depth * 100}%` }]} />
              <Text style={styles.obAskPrice}>{row.price}</Text>
              <Text style={styles.obAmount}>{row.amount}</Text>
            </View>
          ))}
          <View style={styles.midPriceBox}>
            <Text style={styles.midPrice}>45,224.6</Text>
            <Text style={styles.midDelta}>45,229.5 <Text style={{ color: COLORS.profitDark }}>+0.37%</Text></Text>
          </View>
          {ORDERBOOK_BIDS.map((row, idx) => (
            <View key={`bid-${idx}`} style={styles.obRow}>
              <View style={[styles.obDepthBid, { width: `${row.depth * 100}%` }]} />
              <Text style={styles.obBidPrice}>{row.price}</Text>
              <Text style={styles.obAmount}>{row.amount}</Text>
            </View>
          ))}
          <View style={styles.obFooter}>
            <View style={styles.tickPill}>
              <Text style={styles.tickText}>0.1</Text>
              <Ionicons name="chevron-down" size={12} color={COLORS.textSecondary} />
            </View>
            <Ionicons name="grid-outline" size={14} color={COLORS.textSecondary} />
          </View>
        </View>

        {/* Right Order Ticket */}
        <View style={styles.ticketCol}>
          <View style={styles.levRow}>
            <View style={styles.levPill}><Text style={styles.levText}>Cross ⌄</Text></View>
            <View style={styles.levPill}><Text style={styles.levText}>1x ⌄</Text></View>
          </View>

          <View style={styles.marketLimitTrack}>
            {(['Market', 'Limit'] as const).map((t) => (
              <TouchableOpacity
                key={t}
                style={[styles.mlBtn, orderType === t && styles.mlBtnActive]}
                onPress={() => { triggerHaptic(); setOrderType(t); }}
              >
                <Text style={[styles.mlText, orderType === t && styles.mlTextActive]}>{t}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.ticketInputBox}>
            <TextInput
              style={styles.ticketInput}
              placeholder="Amount"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="decimal-pad"
              value={perpsAmount}
              onChangeText={setPerpsAmount}
            />
            <Text style={styles.ticketUnit}>USDT ⌄</Text>
          </View>

          {/* 5-node slider bar */}
          <View style={styles.sliderTrack}>
            <View style={styles.sliderLine} />
            {[0, 1, 2, 3, 4].map((dot) => (
              <View key={dot} style={[styles.sliderDot, dot === 0 && styles.sliderDotActive]} />
            ))}
          </View>

          <View style={styles.availRow}>
            <Text style={styles.availLabel}>Available</Text>
            <Text style={styles.availVal}>0.00 USDT ⊕</Text>
          </View>

          <TouchableOpacity style={styles.checkRow} onPress={() => setTpSl((p) => !p)}>
            <Ionicons name={tpSl ? 'checkbox' : 'square-outline'} size={16} color={COLORS.textSecondary} />
            <Text style={styles.checkLabel}>TP/SL</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.checkRow} onPress={() => setReduceOnly((p) => !p)}>
            <Ionicons name={reduceOnly ? 'checkbox' : 'square-outline'} size={16} color={COLORS.textSecondary} />
            <Text style={styles.checkLabel}>Reduce only</Text>
          </TouchableOpacity>

          <View style={styles.marginMeta}>
            <Text style={styles.marginMetaLabel}>Max to buy</Text>
            <Text style={styles.marginMetaVal}>- USDT</Text>
          </View>
          <TouchableOpacity
            style={styles.longBtn}
            onPress={async () => {
              const amt = parseFloat(perpsAmount || '0');
              if (amt <= 0) return Alert.alert('Perps Long', 'Enter USDT margin amount first');
              try {
                await executePerpsOrder('BTCUSDT', 'long', amt, 1);
                Alert.alert('Position Opened', `BTCUSDT Long (${amt} USDT)`);
                setPerpsAmount('');
              } catch (e: unknown) {
                Alert.alert('Order Failed', e instanceof Error ? e.message : 'Failed');
              }
            }}
          >
            <Text style={styles.sideBtnText}>Buy (long)</Text>
          </TouchableOpacity>

          <View style={[styles.marginMeta, { marginTop: 8 }]}>
            <Text style={styles.marginMetaLabel}>Max to sell</Text>
            <Text style={styles.marginMetaVal}>- USDT</Text>
          </View>
          <TouchableOpacity
            style={styles.shortBtn}
            onPress={async () => {
              const amt = parseFloat(perpsAmount || '0');
              if (amt <= 0) return Alert.alert('Perps Short', 'Enter USDT margin amount first');
              try {
                await executePerpsOrder('BTCUSDT', 'short', amt, 1);
                Alert.alert('Position Opened', `BTCUSDT Short (${amt} USDT)`);
                setPerpsAmount('');
              } catch (e: unknown) {
                Alert.alert('Order Failed', e instanceof Error ? e.message : 'Failed');
              }
            }}
          >
            <Text style={styles.sideBtnText}>Sell (short)</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Bottom Positions Panel */}
      <View style={styles.bottomTabsRow}>
        <View style={{ flexDirection: 'row', gap: 18 }}>
          {(['Orders', 'Positions', 'Balance'] as const).map((b) => (
            <TouchableOpacity key={b} onPress={() => setPerpsBottomTab(b)}>
              <Text style={[styles.bottomTabText, perpsBottomTab === b && styles.bottomTabTextActive]}>{b}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <MaterialCommunityIcons name="history" size={18} color={COLORS.textSecondary} />
      </View>
      {perpsPositions.length > 0 ? (
        <View style={{ paddingVertical: 12 }}>
          {perpsPositions.map((pos) => (
            <View
              key={pos.id}
              style={{
                backgroundColor: COLORS.bgSecondary,
                borderRadius: RADII.md,
                padding: 12,
                marginBottom: 8,
                flexDirection: 'row',
                justifyContent: 'space-between',
              }}
            >
              <Text style={{ fontWeight: '700', color: COLORS.textPrimary }}>
                {pos.symbol} · {String(pos.side).toUpperCase()} {pos.leverage}x
              </Text>
              <Text style={{ fontWeight: '600', color: COLORS.textSecondary }}>
                Margin: {Number(pos.margin_used).toFixed(2)} USDT
              </Text>
            </View>
          ))}
        </View>
      ) : (
        <View style={styles.emptyPanel}>
          <WireframeEmptySphere size={78} />
          <Text style={styles.emptyTitle}>No open positions</Text>
        </View>
      )}
    </ScrollView>
  );

  const renderSpotVariant = (isStocks: boolean) => {
    const symbol = isStocks ? 'NVDAx' : 'PUMPFUN';
    const price = isStocks ? '$134.68' : '$0.00256';
    const delta = isStocks ? '-6.46%' : '-5.12%';
    const paySymbol = isStocks ? 'USDC' : 'USDT';
    const payColor = isStocks ? '#2775CA' : '#26A17B';
    const badgeColor = isStocks ? '#76B900' : '#10B981';

    return (
      <ScrollView contentContainerStyle={styles.bodyPad} showsVerticalScrollIndicator={false}>
        <View style={styles.pairHeader}>
          <View style={styles.pairLeft}>
            <TokenBadge symbol={symbol} color={badgeColor} size={30} />
            <View style={{ marginLeft: 8 }}>
              <Text style={styles.pairTitle}>{symbol} ⌄</Text>
              <Text style={{ fontSize: 12, fontWeight: '600', color: COLORS.textPrimary }}>
                {price} <Text style={{ color: COLORS.lossDark }}>{delta}</Text>
              </Text>
            </View>
          </View>
          <View style={styles.pairIcons}>
            <Ionicons name="analytics-outline" size={18} color={COLORS.textPrimary} />
            <MaterialCommunityIcons name="finance" size={18} color={COLORS.textPrimary} />
            <Ionicons name="ellipsis-horizontal" size={18} color={COLORS.textPrimary} />
          </View>
        </View>

        <View style={styles.buySellTrack}>
          {(['Buy', 'Sell'] as const).map((s) => (
            <TouchableOpacity
              key={s}
              style={[styles.buySellBtn, spotSide === s && styles.buySellBtnActive]}
              onPress={() => { triggerHaptic(); setSpotSide(s); }}
            >
              <Text style={[styles.buySellText, spotSide === s && styles.buySellTextActive]}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.swapCard}>
          <Text style={styles.cardTopLabel}>You pay</Text>
          <View style={styles.swapInputRow}>
            <TextInput
              style={styles.swapNumberInput}
              placeholder="0"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="decimal-pad"
              value={spotAmount}
              onChangeText={setSpotAmount}
            />
            <View style={styles.assetSelectorPill}>
              <TokenBadge symbol={paySymbol} color={payColor} size={20} />
              <Text style={styles.assetSelectorText}>{paySymbol} ⌄</Text>
            </View>
          </View>
          <View style={styles.balanceHintRow}>
            <Text style={styles.balanceHintText}>≈ $0.00</Text>
            <Text style={styles.balanceHintText}>{isStocks ? '0 ⊕' : '0.98 ⊕'}</Text>
          </View>
          <View style={styles.pctRow}>
            {['10%', '25%', '50%', 'Max'].map((pct) => (
              <TouchableOpacity key={pct} style={styles.pctChip}>
                <Text style={styles.pctText}>{pct}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.estReceiveRow}>
          <Text style={{ fontSize: 13, color: COLORS.textSecondary }}>Est. receive</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <TokenBadge symbol={symbol} color={badgeColor} size={18} />
            <Text style={{ fontSize: 13, fontWeight: '700', color: COLORS.textPrimary }}>0 {symbol}</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.mainCta}>
          <Text style={styles.mainCtaText}>Enter amount</Text>
        </TouchableOpacity>

        <View style={styles.bottomTabsRow}>
          <View style={{ flexDirection: 'row', gap: 18 }}>
            {(['Orders', 'Positions'] as const).map((b) => (
              <TouchableOpacity key={b} onPress={() => setSpotBottomTab(b)}>
                <Text style={[styles.bottomTabText, spotBottomTab === b && styles.bottomTabTextActive]}>{b}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <MaterialCommunityIcons name="history" size={18} color={COLORS.textSecondary} />
        </View>

        <View style={styles.emptyPanel}>
          <WireframeEmptySphere size={78} />
          <Text style={styles.emptyTitle}>{isStocks ? 'No stocks yet' : 'No memes yet'}</Text>
          <Text style={styles.emptySub}>
            {isStocks ? 'Stocks you buy show up here.' : 'Memes you buy show up here.'}
          </Text>
        </View>
      </ScrollView>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Top Sub-Tabs */}
      <View style={styles.topTabBar}>
        <View style={styles.topTabsLeft}>
          {(['Perps', 'Swap', 'Stocks', 'Memes'] as TradeTab[]).map((tab) => {
            const active = tradeSubTab === tab;
            return (
              <TouchableOpacity
                key={tab}
                style={styles.topTabItem}
                onPress={() => {
                  triggerHaptic();
                  setTradeSubTab(tab);
                }}
              >
                <Text style={[styles.topTabText, active && styles.topTabTextActive]}>{tab}</Text>
                {active && <View style={styles.activeUnderline} />}
              </TouchableOpacity>
            );
          })}
        </View>
        <Ionicons name="search" size={20} color={COLORS.textPrimary} />
      </View>

      {tradeSubTab === 'Swap' && renderSwap()}
      {tradeSubTab === 'Perps' && renderPerps()}
      {tradeSubTab === 'Stocks' && renderSpotVariant(true)}
      {tradeSubTab === 'Memes' && renderSpotVariant(false)}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.bgPrimary },
  topTabBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  topTabsLeft: { flexDirection: 'row', gap: 20 },
  topTabItem: { paddingBottom: 10, position: 'relative' },
  topTabText: { fontSize: 16, fontWeight: '600', color: COLORS.textMuted },
  topTabTextActive: { color: COLORS.textPrimary, fontWeight: '700' },
  activeUnderline: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 2.5,
    backgroundColor: COLORS.accentLimeBrand,
    borderRadius: 2,
  },
  bodyPad: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 28 },
  pillRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  smallPill: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: RADII.pill, backgroundColor: COLORS.bgSecondary },
  smallPillActive: { backgroundColor: COLORS.bgTertiary },
  smallPillText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  smallPillTextActive: { color: COLORS.textPrimary },
  swapCard: {
    backgroundColor: COLORS.bgSecondary,
    borderRadius: RADII.lg,
    padding: 16,
    borderWidth: 1.2,
    borderColor: 'transparent',
  },
  swapCardFocused: { borderColor: COLORS.accentBorderFocus },
  cardTopLabel: { fontSize: 12, color: COLORS.textSecondary },
  swapInputRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  swapNumberInput: { fontSize: 28, fontWeight: '700', color: COLORS.textPrimary, flex: 1, fontVariant: ['tabular-nums'] },
  assetSelectorPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgPrimary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    gap: 6,
  },
  assetSelectorText: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },
  balanceHintRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  balanceHintText: { fontSize: 12, color: COLORS.textMuted },
  pctRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  pctChip: { backgroundColor: COLORS.bgPrimary, paddingHorizontal: 12, paddingVertical: 6, borderRadius: RADII.pill },
  pctText: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary },
  flipWrap: { alignItems: 'center', marginVertical: -12, zIndex: 5 },
  flipBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.bgPrimary,
    borderWidth: 1,
    borderColor: COLORS.borderMedium,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rateRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16 },
  rateLeft: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  rateText: { fontSize: 12, color: COLORS.textSecondary },
  rateTimer: { fontSize: 12, color: COLORS.textSecondary },
  mainCta: {
    backgroundColor: COLORS.bgTertiary,
    height: 48,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
  },
  mainCtaText: { fontSize: 15, fontWeight: '600', color: COLORS.textMuted },

  pairHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  pairLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pairTitle: { fontSize: 17, fontWeight: '800', color: COLORS.textPrimary },
  pairIcons: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  fundingRow: { marginBottom: 10 },
  fundingLabel: { fontSize: 11, color: COLORS.textMuted, textDecorationLine: 'underline' },
  fundingVal: { fontSize: 11, color: COLORS.textSecondary, fontWeight: '600', marginTop: 2 },
  perpsSplit: { flexDirection: 'row', gap: 10 },
  orderbookCol: { flex: 1 },
  obHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  obColTitle: { fontSize: 10, color: COLORS.textMuted },
  obRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 2.5,
    position: 'relative',
  },
  obDepthAsk: { position: 'absolute', right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(239,68,68,0.12)' },
  obDepthBid: { position: 'absolute', right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(34,197,94,0.14)' },
  obAskPrice: { fontSize: 11, color: COLORS.lossDark, fontWeight: '600', fontVariant: ['tabular-nums'] },
  obBidPrice: { fontSize: 11, color: COLORS.profitDark, fontWeight: '600', fontVariant: ['tabular-nums'] },
  obAmount: { fontSize: 11, color: COLORS.textPrimary, fontVariant: ['tabular-nums'] },
  midPriceBox: { paddingVertical: 6 },
  midPrice: { fontSize: 15, fontWeight: '800', color: COLORS.profitDark },
  midDelta: { fontSize: 10, color: COLORS.textSecondary },
  obFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 },
  tickPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgSecondary,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 6,
  },
  tickText: { fontSize: 11, color: COLORS.textPrimary },
  ticketCol: { flex: 1.15 },
  levRow: { flexDirection: 'row', gap: 6, marginBottom: 8 },
  levPill: { flex: 1, backgroundColor: COLORS.bgSecondary, borderRadius: 6, paddingVertical: 5, alignItems: 'center' },
  levText: { fontSize: 11, fontWeight: '600', color: COLORS.textPrimary },
  marketLimitTrack: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgSecondary,
    borderRadius: RADII.pill,
    padding: 2,
    marginBottom: 8,
  },
  mlBtn: { flex: 1, paddingVertical: 5, borderRadius: RADII.pill, alignItems: 'center' },
  mlBtnActive: { backgroundColor: COLORS.bgDarkCard },
  mlText: { fontSize: 11, fontWeight: '600', color: COLORS.textSecondary },
  mlTextActive: { color: COLORS.textWhite },
  ticketInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgSecondary,
    borderRadius: 8,
    paddingHorizontal: 10,
    height: 38,
  },
  ticketInput: { flex: 1, fontSize: 13, color: COLORS.textPrimary },
  ticketUnit: { fontSize: 11, fontWeight: '600', color: COLORS.textPrimary },
  sliderTrack: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 12, position: 'relative' },
  sliderLine: { position: 'absolute', left: 0, right: 0, height: 2, backgroundColor: COLORS.bgTertiary },
  sliderDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.bgTertiary },
  sliderDotActive: { backgroundColor: COLORS.bgPrimary, borderWidth: 2, borderColor: COLORS.textPrimary, width: 11, height: 11, borderRadius: 6 },
  availRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  availLabel: { fontSize: 11, color: COLORS.textMuted },
  availVal: { fontSize: 11, fontWeight: '600', color: COLORS.textPrimary },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 },
  checkLabel: { fontSize: 11, color: COLORS.textSecondary },
  marginMeta: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  marginMetaLabel: { fontSize: 10, color: COLORS.textMuted },
  marginMetaVal: { fontSize: 10, color: COLORS.textSecondary },
  longBtn: { backgroundColor: COLORS.profitDark, height: 36, borderRadius: RADII.pill, alignItems: 'center', justifyContent: 'center' },
  shortBtn: { backgroundColor: COLORS.lossDark, height: 36, borderRadius: RADII.pill, alignItems: 'center', justifyContent: 'center' },
  sideBtnText: { color: '#FFF', fontSize: 12, fontWeight: '700' },

  buySellTrack: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgSecondary,
    borderRadius: RADII.pill,
    padding: 3,
    marginBottom: 14,
  },
  buySellBtn: { flex: 1, paddingVertical: 8, borderRadius: RADII.pill, alignItems: 'center' },
  buySellBtnActive: { backgroundColor: COLORS.bgDarkCard },
  buySellText: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  buySellTextActive: { color: COLORS.textWhite },
  estReceiveRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
  },
  bottomTabsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 22,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
    paddingBottom: 8,
  },
  bottomTabText: { fontSize: 14, fontWeight: '600', color: COLORS.textMuted },
  bottomTabTextActive: { color: COLORS.textPrimary, fontWeight: '700' },
  emptyPanel: { alignItems: 'center', paddingVertical: 32 },
  emptyTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, marginTop: 8 },
  emptySub: { fontSize: 12, color: COLORS.textMuted, marginTop: 4 },
});
