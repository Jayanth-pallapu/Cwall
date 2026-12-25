import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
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
import { ORDERBOOK_ASKS, ORDERBOOK_BIDS } from '../data/mockData';
import { useAppState } from '../context/AppStateContext';
import { formatChange24h, formatUnitPrice } from '../services/markets';
import { TabCandlestickIcon, TokenBadge, WireframeEmptySphere } from '../components/BrandIcons';
import { AnimatedBottomSheet, CountdownRing } from '../components/Animations';
import { RootStackParamList } from '../navigation/types';

type TradeTab = 'Perps' | 'Swap' | 'Stocks' | 'Memes';
const TRADE_TABS: TradeTab[] = ['Perps', 'Swap', 'Stocks', 'Memes'];

const SWAP_ASSETS = [
  { symbol: 'USDT', color: '#26A17B', rateUsd: 1 },
  { symbol: 'BTC', color: '#F7931A', rateUsd: 48685.49 },
  { symbol: 'ETH', color: '#627EEA', rateUsd: 1465.68 },
  { symbol: 'SOL', color: '#141414', rateUsd: 57.27 },
  { symbol: 'USDC', color: '#2775CA', rateUsd: 1 },
];

export const TradeScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {
    tradeSubTab,
    setTradeSubTab,
    portfolioAssets,
    marketPrices,
    watchlistByTab,
    triggerHaptic,
    executeSwap,
    executePerpsOrder,
    perpsPositions,
    showToast,
  } = useAppState();

  const screenWidth = Dimensions.get('window').width;
  const pagerRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const scrollX = useRef(new Animated.Value(TRADE_TABS.indexOf(tradeSubTab) * screenWidth)).current;

  // Measure tab positions for interpolated sliding lime underline (01:21.6, 01:22.3)
  const [tabLayouts, setTabLayouts] = useState<Record<number, { x: number; width: number }>>({});

  // Sync external tradeSubTab changes (e.g. from Wallet -> Swap or Balance -> Perps)
  useEffect(() => {
    const idx = TRADE_TABS.indexOf(tradeSubTab);
    if (idx >= 0) {
      pagerRef.current?.scrollTo({ x: idx * screenWidth, animated: true });
    }
  }, [screenWidth, tradeSubTab]);

  // Swap state
  const [swapMode, setSwapMode] = useState<'Market' | 'Bulk'>('Market');
  const [paySymbol, setPaySymbol] = useState('USDT');
  const [recvSymbol, setRecvSymbol] = useState('BTC');
  const [swapAmount, setSwapAmount] = useState('');
  const [quoteSec, setQuoteSec] = useState(29);
  const flipAnim = useRef(new Animated.Value(0)).current;
  const [assetPickerSide, setAssetPickerSide] = useState<'pay' | 'recv' | null>(null);

  // Perps state
  const [perpsPair, setPerpsPair] = useState({ symbol: 'BTCUSDT', base: 'BTC', color: '#F7931A' });
  const [marginMode, setMarginMode] = useState<'Cross' | 'Isolated'>('Cross');
  const [leverage, setLeverage] = useState(1);
  const [orderType, setOrderType] = useState<'Market' | 'Limit'>('Market');
  const [perpsAmount, setPerpsAmount] = useState('');
  const [sliderStep, setSliderStep] = useState(0);
  const [tpSl, setTpSl] = useState(false);
  const [reduceOnly, setReduceOnly] = useState(false);
  const [perpsBottomTab, setPerpsBottomTab] = useState<'Orders' | 'Positions' | 'Balance'>('Positions');
  const [countdownSec, setCountdownSec] = useState(3 * 3600 + 21 * 60 + 41);
  const [leverageSheet, setLeverageSheet] = useState(false);

  // Stocks & Memes state
  const [stockItem, setStockItem] = useState({
    symbol: 'SPYx',
    price: '$746.60',
    delta: '+0.67%',
    isPos: true,
    color: '#DC2626',
  });
  const [memeItem, setMemeItem] = useState({
    symbol: 'PUMPFUN',
    price: '$0.003017',
    delta: '+10.74%',
    isPos: true,
    color: '#10B981',
  });
  const [spotSide, setSpotSide] = useState<'Buy' | 'Sell'>('Buy');
  const [spotAmount, setSpotAmount] = useState('');
  const [spotBottomTab, setSpotBottomTab] = useState<'Orders' | 'Positions'>('Positions');

  // Market Search Bottom Sheet
  const [searchSheet, setSearchSheet] = useState(false);
  const [marketQuery, setMarketQuery] = useState('');

  useEffect(() => {
    const id = setInterval(() => {
      setQuoteSec((prev) => (prev <= 1 ? 30 : prev - 1));
      setCountdownSec((prev) => (prev <= 1 ? 8 * 3600 : prev - 1));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const fundingTimeFormatted = useMemo(() => {
    const hh = String(Math.floor(countdownSec / 3600)).padStart(2, '0');
    const mm = String(Math.floor((countdownSec % 3600) / 60)).padStart(2, '0');
    const ss = String(countdownSec % 60).padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
  }, [countdownSec]);

  const payMeta = useMemo(() => {
    const base = SWAP_ASSETS.find((a) => a.symbol === paySymbol) ?? SWAP_ASSETS[0];
    return { ...base, rateUsd: marketPrices[base.symbol]?.price ?? base.rateUsd };
  }, [paySymbol, marketPrices]);
  const recvMeta = useMemo(() => {
    const base = SWAP_ASSETS.find((a) => a.symbol === recvSymbol) ?? SWAP_ASSETS[1];
    return { ...base, rateUsd: marketPrices[base.symbol]?.price ?? base.rateUsd };
  }, [recvSymbol, marketPrices]);

  const perpsQuote = marketPrices[perpsPair.base] ?? { price: 45224.6, change24h: 0.37 };
  const perpsMidPrice = perpsQuote.price;
  const perpsChange = formatChange24h(perpsQuote.change24h);
  const perpsAsks = useMemo(
    () =>
      ORDERBOOK_ASKS.map((row, idx) => {
        const step = perpsMidPrice >= 1000 ? 0.1 * (ORDERBOOK_ASKS.length - idx) : perpsMidPrice * 0.0005 * (ORDERBOOK_ASKS.length - idx);
        const p = perpsMidPrice + step;
        return {
          ...row,
          price: p.toLocaleString('en-US', {
            minimumFractionDigits: p >= 1000 ? 1 : p >= 1 ? 2 : 4,
            maximumFractionDigits: p >= 1000 ? 1 : p >= 1 ? 2 : 4,
          }),
        };
      }),
    [perpsMidPrice]
  );
  const perpsBids = useMemo(
    () =>
      ORDERBOOK_BIDS.map((row, idx) => {
        const step = perpsMidPrice >= 1000 ? 0.1 * (idx + 1) : perpsMidPrice * 0.0005 * (idx + 1);
        const p = Math.max(0, perpsMidPrice - step);
        return {
          ...row,
          price: p.toLocaleString('en-US', {
            minimumFractionDigits: p >= 1000 ? 1 : p >= 1 ? 2 : 4,
            maximumFractionDigits: p >= 1000 ? 1 : p >= 1 ? 2 : 4,
          }),
        };
      }),
    [perpsMidPrice]
  );

  const getAvailableForSymbol = (sym: string): number => {
    const found = portfolioAssets.find((a) => a.symbol.toUpperCase() === sym.toUpperCase());
    if (!found) return 0;
    return parseFloat(found.balance.replace(/[^0-9.-]/g, '')) || 0;
  };

  const payAvail = getAvailableForSymbol(payMeta.symbol);
  const usdtAvail = getAvailableForSymbol('USDT');
  const usdcAvail = getAvailableForSymbol('USDC');

  const handleFlipSwap = () => {
    triggerHaptic();
    Animated.sequence([
      Animated.timing(flipAnim, { toValue: 1, duration: 220, useNativeDriver: true }),
      Animated.timing(flipAnim, { toValue: 0, duration: 0, useNativeDriver: true }),
    ]).start();
    setPaySymbol(recvSymbol);
    setRecvSymbol(paySymbol);
  };

  const flipRotate = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  const handleTabPress = (tab: TradeTab, index: number) => {
    triggerHaptic();
    setTradeSubTab(tab);
    pagerRef.current?.scrollTo({ x: index * screenWidth, animated: true });
  };

  const onMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / screenWidth);
    const nextTab = TRADE_TABS[idx];
    if (nextTab && nextTab !== tradeSubTab) {
      triggerHaptic();
      setTradeSubTab(nextTab);
    }
  };

  const allReady =
    tabLayouts[0] && tabLayouts[1] && tabLayouts[2] && tabLayouts[3];

  const underlineTranslateX = allReady
    ? scrollX.interpolate({
        inputRange: TRADE_TABS.map((_, i) => i * screenWidth),
        outputRange: TRADE_TABS.map((_, i) => tabLayouts[i].x),
        extrapolate: 'clamp',
      })
    : 0;

  const underlineWidth = allReady
    ? scrollX.interpolate({
        inputRange: TRADE_TABS.map((_, i) => i * screenWidth),
        outputRange: TRADE_TABS.map((_, i) => tabLayouts[i].width),
        extrapolate: 'clamp',
      })
    : 40;

  const renderPerps = () => (
    <ScrollView
      style={{ width: screenWidth }}
      contentContainerStyle={styles.bodyPad}
      showsVerticalScrollIndicator={false}
    >
      {/* Pair Header */}
      <View style={styles.pairHeader}>
        <TouchableOpacity
          style={styles.pairLeft}
          onPress={() => {
            triggerHaptic();
            setSearchSheet(true);
          }}
        >
          <TokenBadge symbol={perpsPair.base} color={perpsPair.color} size={26} />
          <Text style={styles.pairTitle}>{perpsPair.symbol}</Text>
          <Ionicons name="chevron-down" size={16} color={COLORS.textSecondary} />
        </TouchableOpacity>
        <View style={styles.pairIcons}>
          <TouchableOpacity onPress={() => navigation.navigate('TokenDetail', { symbol: perpsPair.base })}>
            <Ionicons name="analytics-outline" size={18} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('TokenDetail', { symbol: perpsPair.base })}>
            <TabCandlestickIcon focused={false} color={COLORS.textPrimary} size={18} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setLeverageSheet(true)}>
            <Ionicons name="ellipsis-horizontal" size={18} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Funding & Live Countdown */}
      <View style={styles.fundingRow}>
        <Text style={styles.fundingLabel}>Funding / Countdown</Text>
        <Text style={styles.fundingVal}>0.0100% / {fundingTimeFormatted}</Text>
      </View>

      {/* Split Orderbook + Ticket */}
      <View style={styles.perpsSplit}>
        {/* Left Orderbook */}
        <View style={styles.orderbookCol}>
          <View style={styles.obHeader}>
            <Text style={styles.obColTitle}>Price{'\n'}(USDT)</Text>
            <Text style={[styles.obColTitle, { textAlign: 'right' }]}>Amount{'\n'}(USDT)</Text>
          </View>
          {perpsAsks.map((row, idx) => (
            <View key={`ask-${idx}`} style={styles.obRow}>
              <View style={[styles.obDepthAsk, { width: `${row.depth * 100}%` }]} />
              <Text style={styles.obAskPrice}>{row.price}</Text>
              <Text style={styles.obAmount}>{row.amount}</Text>
            </View>
          ))}
          <View style={styles.midPriceBox}>
            <Text style={styles.midPrice}>
              {perpsMidPrice.toLocaleString('en-US', {
                minimumFractionDigits: perpsMidPrice >= 1000 ? 1 : perpsMidPrice >= 1 ? 2 : 4,
                maximumFractionDigits: perpsMidPrice >= 1000 ? 1 : perpsMidPrice >= 1 ? 2 : 4,
              })}
            </Text>
            <Text style={styles.midDelta}>
              {formatUnitPrice(perpsMidPrice).replace('$', '')}{' '}
              <Text style={{ color: perpsChange.isPositive ? COLORS.profitDark : COLORS.loss }}>
                {perpsChange.text}
              </Text>
            </Text>
          </View>
          {perpsBids.map((row, idx) => (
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
            <TouchableOpacity style={styles.levPill} onPress={() => setLeverageSheet(true)}>
              <Text style={styles.levText}>{marginMode} ⌄</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.levPill} onPress={() => setLeverageSheet(true)}>
              <Text style={styles.levText}>{leverage}x ⌄</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.marketLimitTrack}>
            {(['Market', 'Limit'] as const).map((t) => (
              <TouchableOpacity
                key={t}
                style={[styles.mlBtn, orderType === t && styles.mlBtnActive]}
                onPress={() => {
                  triggerHaptic();
                  setOrderType(t);
                }}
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

          {/* Interactive 5-node slider bar */}
          <View style={styles.sliderTrack}>
            <View style={styles.sliderLine} />
            {[0, 1, 2, 3, 4].map((dot) => (
              <TouchableOpacity
                key={dot}
                hitSlop={8}
                onPress={() => {
                  triggerHaptic();
                  setSliderStep(dot);
                  if (dot === 0) setPerpsAmount('');
                  else setPerpsAmount(((usdtAvail * (dot * 25)) / 100).toFixed(2));
                }}
                style={[styles.sliderDot, dot <= sliderStep && styles.sliderDotActive]}
              />
            ))}
          </View>

          <View style={styles.availRow}>
            <Text style={styles.availLabel}>Available</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Receive')}>
              <Text style={styles.availVal}>
                {usdtAvail.toLocaleString('en-US', { maximumFractionDigits: 2 })} USDT ⊕
              </Text>
            </TouchableOpacity>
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
              await executePerpsOrder(perpsPair.symbol, 'long', amt, leverage);
              showToast(`Opened ${perpsPair.symbol} Long (${amt} USDT)`);
              setPerpsAmount('');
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
              await executePerpsOrder(perpsPair.symbol, 'short', amt, leverage);
              showToast(`Opened ${perpsPair.symbol} Short (${amt} USDT)`);
              setPerpsAmount('');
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
            <TouchableOpacity
              key={b}
              style={styles.bottomTabBtn}
              onPress={() => setPerpsBottomTab(b)}
            >
              <Text style={[styles.bottomTabText, perpsBottomTab === b && styles.bottomTabTextActive]}>
                {b}
              </Text>
              {perpsBottomTab === b && <View style={styles.bottomBlackUnderline} />}
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('Transactions', { initialFilter: 'Finances' })}>
          <MaterialCommunityIcons name="history" size={18} color={COLORS.textSecondary} />
        </TouchableOpacity>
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

  const renderSwap = () => {
    const numeric = parseFloat(swapAmount || '0');
    const rate = payMeta.rateUsd / recvMeta.rateUsd;
    const estRecv = numeric > 0 ? (numeric * rate).toFixed(rate < 0.01 ? 8 : 4) : '0.00';

    return (
      <ScrollView
        style={{ width: screenWidth }}
        contentContainerStyle={styles.bodyPad}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.swapModeTrack}>
          {(['Market', 'Bulk'] as const).map((m) => (
            <TouchableOpacity
              key={m}
              style={[styles.swapModeBtn, swapMode === m && styles.swapModeBtnActive]}
              onPress={() => {
                triggerHaptic();
                setSwapMode(m);
              }}
            >
              <Text style={[styles.smallPillText, swapMode === m && styles.smallPillTextActive]}>
                {m}
              </Text>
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
            <TouchableOpacity
              style={styles.assetSelectorPill}
              onPress={() => {
                triggerHaptic();
                setAssetPickerSide('pay');
              }}
            >
              <TokenBadge symbol={payMeta.symbol} color={payMeta.color} size={20} />
              <Text style={styles.assetSelectorText}>{payMeta.symbol}</Text>
              <Ionicons name="chevron-down" size={14} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
          <View style={styles.balanceHintRow}>
            <View />
            <TouchableOpacity
              style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
              onPress={() => navigation.navigate('Receive')}
            >
              <Text style={styles.balanceHintText}>
                {payAvail.toLocaleString('en-US', { maximumFractionDigits: 4 })} {payMeta.symbol}
              </Text>
              <Ionicons name="add-circle-outline" size={14} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
          <View style={styles.pctRow}>
            {['10%', '25%', '50%', 'Max'].map((pct) => (
              <TouchableOpacity
                key={pct}
                style={styles.pctChip}
                onPress={() => {
                  triggerHaptic();
                  const mult = pct === 'Max' ? 1 : parseInt(pct, 10) / 100;
                  setSwapAmount((payAvail * mult).toFixed(2));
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
            <Text
              style={[
                styles.swapNumberInput,
                { color: numeric > 0 ? COLORS.textPrimary : COLORS.textMuted },
              ]}
            >
              {estRecv}
            </Text>
            <TouchableOpacity
              style={styles.assetSelectorPill}
              onPress={() => {
                triggerHaptic();
                setAssetPickerSide('recv');
              }}
            >
              <TokenBadge symbol={recvMeta.symbol} color={recvMeta.color} size={20} />
              <Text style={styles.assetSelectorText}>{recvMeta.symbol}</Text>
              <Ionicons name="chevron-down" size={14} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.rateRow}>
          <View style={styles.rateLeft}>
            <Text style={styles.rateText}>
              1 {payMeta.symbol} ≈ {rate < 0.01 ? rate.toFixed(8) : rate.toFixed(4)} {recvMeta.symbol}
            </Text>
            <CountdownRing secondsLeft={quoteSec} />
            <Text style={styles.rateTimer}>{quoteSec}s</Text>
          </View>
          <TouchableOpacity onPress={() => showToast('Auto slippage 0.5% · Zero platform fee')}>
            <Ionicons name="receipt-outline" size={16} color={COLORS.textSecondary} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.mainCta, numeric > 0 && { backgroundColor: COLORS.bgDarkCard }]}
          disabled={numeric <= 0}
          onPress={async () => {
            const recv = await executeSwap(payMeta.symbol, recvMeta.symbol, numeric);
            Alert.alert(
              'Swap Succeeded',
              `Swapped ${swapAmount} ${payMeta.symbol} → ${recv.toFixed(6)} ${recvMeta.symbol}`
            );
            setSwapAmount('');
          }}
        >
          <Text style={[styles.mainCtaText, numeric > 0 && { color: COLORS.textWhite }]}>
            {numeric > 0 ? 'Confirm Swap' : 'Enter amount'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    );
  };

  const renderSpotVariant = (isStocks: boolean) => {
    const rawItem = isStocks ? stockItem : memeItem;
    const liveSpotQuote = marketPrices[rawItem.symbol];
    const liveSpotChange = liveSpotQuote ? formatChange24h(liveSpotQuote.change24h) : null;
    const item = liveSpotQuote
      ? {
          ...rawItem,
          price: formatUnitPrice(liveSpotQuote.price),
          delta: liveSpotChange!.text,
          isPos: liveSpotChange!.isPositive,
        }
      : rawItem;
    const paySymbolSpot = isStocks ? 'USDC' : 'USDT';
    const payColor = isStocks ? '#2775CA' : '#26A17B';
    const avail = isStocks ? usdcAvail : usdtAvail;
    const numeric = parseFloat(spotAmount || '0');
    const unitNum = liveSpotQuote?.price || parseFloat(item.price.replace(/[^0-9.]/g, '')) || 1;
    const estTokens = numeric > 0 ? (numeric / unitNum).toFixed(4) : '0';

    return (
      <ScrollView
        style={{ width: screenWidth }}
        contentContainerStyle={styles.bodyPad}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.pairHeader}>
          <TouchableOpacity
            style={styles.pairLeft}
            onPress={() => {
              triggerHaptic();
              setSearchSheet(true);
            }}
          >
            <TokenBadge symbol={item.symbol} color={item.color} size={32} />
            <View style={{ marginLeft: 8 }}>
              <Text style={styles.pairTitle}>{item.symbol} ⌄</Text>
              <Text style={{ fontSize: 12, fontWeight: '700', color: COLORS.textPrimary }}>
                {item.price}{' '}
                <Text style={{ color: item.isPos ? COLORS.profitDark : COLORS.lossDark }}>
                  {item.delta}
                </Text>
              </Text>
            </View>
          </TouchableOpacity>
          <View style={styles.pairIcons}>
            <TouchableOpacity onPress={() => navigation.navigate('TokenDetail', { symbol: item.symbol })}>
              <Ionicons name="analytics-outline" size={18} color={COLORS.textPrimary} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate('TokenDetail', { symbol: item.symbol })}>
              <TabCandlestickIcon focused={false} color={COLORS.textPrimary} size={18} />
            </TouchableOpacity>
            <Ionicons name="ellipsis-horizontal" size={18} color={COLORS.textPrimary} />
          </View>
        </View>

        <View style={styles.buySellTrack}>
          {(['Buy', 'Sell'] as const).map((s) => (
            <TouchableOpacity
              key={s}
              style={[styles.buySellBtn, spotSide === s && styles.buySellBtnActive]}
              onPress={() => {
                triggerHaptic();
                setSpotSide(s);
              }}
            >
              <Text style={[styles.buySellText, spotSide === s && styles.buySellTextActive]}>
                {s}
              </Text>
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
              <TokenBadge symbol={paySymbolSpot} color={payColor} size={20} />
              <Text style={styles.assetSelectorText}>{paySymbolSpot} ⌄</Text>
            </View>
          </View>
          <View style={styles.balanceHintRow}>
            <Text style={styles.balanceHintText}>≈ ${numeric.toFixed(2)}</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Receive')}>
              <Text style={styles.balanceHintText}>
                {avail.toLocaleString('en-US', { maximumFractionDigits: 2 })} ⊕
              </Text>
            </TouchableOpacity>
          </View>
          <View style={styles.pctRow}>
            {['10%', '25%', '50%', 'Max'].map((pct) => (
              <TouchableOpacity
                key={pct}
                style={styles.pctChip}
                onPress={() => {
                  triggerHaptic();
                  const mult = pct === 'Max' ? 1 : parseInt(pct, 10) / 100;
                  setSpotAmount(avail > 0 ? (avail * mult).toFixed(2) : '');
                }}
              >
                <Text style={styles.pctText}>{pct}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.estReceiveRow}>
          <Text style={{ fontSize: 13, color: COLORS.textSecondary }}>Est. receive</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <TokenBadge symbol={item.symbol} color={item.color} size={18} />
            <Text style={{ fontSize: 13, fontWeight: '700', color: COLORS.textPrimary }}>
              {estTokens} {item.symbol}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.mainCta, numeric > 0 && { backgroundColor: COLORS.bgDarkCard }]}
          disabled={numeric <= 0}
          onPress={() => {
            showToast(`${spotSide} order placed for ${estTokens} ${item.symbol}`);
            setSpotAmount('');
          }}
        >
          <Text style={[styles.mainCtaText, numeric > 0 && { color: COLORS.textWhite }]}>
            {numeric > 0 ? `${spotSide} ${item.symbol}` : 'Enter amount'}
          </Text>
        </TouchableOpacity>

        <View style={styles.bottomTabsRow}>
          <View style={{ flexDirection: 'row', gap: 18 }}>
            {(['Orders', 'Positions'] as const).map((b) => (
              <TouchableOpacity
                key={b}
                style={styles.bottomTabBtn}
                onPress={() => setSpotBottomTab(b)}
              >
                <Text style={[styles.bottomTabText, spotBottomTab === b && styles.bottomTabTextActive]}>
                  {b}
                </Text>
                {spotBottomTab === b && <View style={styles.bottomBlackUnderline} />}
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('Transactions', { initialFilter: 'Finances' })}>
            <MaterialCommunityIcons name="history" size={18} color={COLORS.textSecondary} />
          </TouchableOpacity>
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

  const searchPool = [
    ...watchlistByTab.Perps.map((t) => ({ ...t, cat: 'Perps' as TradeTab })),
    ...watchlistByTab.Stocks.map((t) => ({ ...t, cat: 'Stocks' as TradeTab })),
    ...watchlistByTab.Memes.map((t) => ({ ...t, cat: 'Memes' as TradeTab })),
  ].filter(
    (t) =>
      !marketQuery.trim() ||
      t.symbol.toLowerCase().includes(marketQuery.toLowerCase()) ||
      t.name.toLowerCase().includes(marketQuery.toLowerCase())
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Top Sub-Tabs with Sliding Interpolated Lime Underline */}
      <View style={styles.topTabBar}>
        <View style={styles.topTabsLeft}>
          {TRADE_TABS.map((tab, idx) => {
            const active = tradeSubTab === tab;
            return (
              <TouchableOpacity
                key={tab}
                style={styles.topTabItem}
                onLayout={(e) => {
                  const { x, width } = e.nativeEvent.layout;
                  setTabLayouts((prev) => ({ ...prev, [idx]: { x, width } }));
                }}
                onPress={() => handleTabPress(tab, idx)}
              >
                <Text style={[styles.topTabText, active && styles.topTabTextActive]}>{tab}</Text>
              </TouchableOpacity>
            );
          })}
          {allReady && (
            <Animated.View
              style={[
                styles.slidingLimeUnderline,
                {
                  width: underlineWidth,
                  transform: [{ translateX: underlineTranslateX }],
                },
              ]}
            />
          )}
        </View>
        <TouchableOpacity
          onPress={() => {
            triggerHaptic();
            setSearchSheet(true);
          }}
          hitSlop={8}
        >
          <Ionicons name="search" size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
      </View>

      {/* Horizontal Swipeable Pager (01:21.667, 01:22.333) */}
      <Animated.ScrollView
        ref={pagerRef as any}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={16}
        onMomentumScrollEnd={onMomentumEnd}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: false }
        )}
      >
        {renderPerps()}
        {renderSwap()}
        {renderSpotVariant(true)}
        {renderSpotVariant(false)}
      </Animated.ScrollView>

      {/* Swap Asset Picker Sheet */}
      <AnimatedBottomSheet visible={!!assetPickerSide} onClose={() => setAssetPickerSide(null)}>
        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>Select token</Text>
          <TouchableOpacity onPress={() => setAssetPickerSide(null)}>
            <Ionicons name="close" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>
        {SWAP_ASSETS.map((a) => (
          <TouchableOpacity
            key={a.symbol}
            style={styles.sheetRow}
            onPress={() => {
              triggerHaptic();
              if (assetPickerSide === 'pay') setPaySymbol(a.symbol);
              else setRecvSymbol(a.symbol);
              setAssetPickerSide(null);
            }}
          >
            <TokenBadge symbol={a.symbol} color={a.color} size={32} />
            <Text style={styles.sheetSym}>{a.symbol}</Text>
            <Text style={styles.sheetBal}>
              {getAvailableForSymbol(a.symbol).toLocaleString('en-US', { maximumFractionDigits: 4 })}
            </Text>
          </TouchableOpacity>
        ))}
      </AnimatedBottomSheet>

      {/* Market Search & Pair Picker Sheet */}
      <AnimatedBottomSheet visible={searchSheet} onClose={() => setSearchSheet(false)}>
        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>Markets</Text>
          <TouchableOpacity onPress={() => setSearchSheet(false)}>
            <Ionicons name="close" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>
        <View style={styles.sheetSearchBar}>
          <Ionicons name="search" size={16} color={COLORS.textMuted} />
          <TextInput
            style={styles.sheetSearchInput}
            placeholder="Search token, stock, or perps pair"
            placeholderTextColor={COLORS.textMuted}
            value={marketQuery}
            onChangeText={setMarketQuery}
          />
        </View>
        <ScrollView style={{ maxHeight: 340 }} showsVerticalScrollIndicator={false}>
          {searchPool.map((item) => (
            <TouchableOpacity
              key={`${item.cat}-${item.symbol}`}
              style={styles.sheetRow}
              onPress={() => {
                triggerHaptic();
                if (item.cat === 'Perps') {
                  setPerpsPair({ symbol: `${item.symbol}USDT`, base: item.symbol, color: item.color });
                  handleTabPress('Perps', 0);
                } else if (item.cat === 'Stocks') {
                  setStockItem({
                    symbol: item.symbol,
                    price: item.price,
                    delta: item.change24h,
                    isPos: item.isPositive,
                    color: item.color,
                  });
                  handleTabPress('Stocks', 2);
                } else {
                  setMemeItem({
                    symbol: item.symbol,
                    price: item.price,
                    delta: item.change24h,
                    isPos: item.isPositive,
                    color: item.color,
                  });
                  handleTabPress('Memes', 3);
                }
                setSearchSheet(false);
              }}
            >
              <TokenBadge symbol={item.symbol} color={item.color} size={32} />
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.sheetSym}>{item.symbol}</Text>
                <Text style={{ fontSize: 11, color: COLORS.textMuted }}>{item.cat}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.sheetSym}>{item.price}</Text>
                <Text style={{ fontSize: 11, color: item.isPositive ? COLORS.profitDark : COLORS.lossDark }}>
                  {item.change24h}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </AnimatedBottomSheet>

      {/* Margin & Leverage Picker Sheet */}
      <AnimatedBottomSheet visible={leverageSheet} onClose={() => setLeverageSheet(false)} maxHeightPct={0.48}>
        <View style={styles.sheetHeader}>
          <Text style={styles.sheetTitle}>Margin & Leverage</Text>
          <TouchableOpacity onPress={() => setLeverageSheet(false)}>
            <Ionicons name="close" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 16 }}>
          {(['Cross', 'Isolated'] as const).map((m) => (
            <TouchableOpacity
              key={m}
              style={[
                styles.levChoiceBtn,
                marginMode === m && { backgroundColor: COLORS.bgDarkCard },
              ]}
              onPress={() => {
                triggerHaptic();
                setMarginMode(m);
              }}
            >
              <Text style={{ fontWeight: '700', color: marginMode === m ? '#FFF' : COLORS.textPrimary }}>
                {m}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
          {[1, 5, 10, 25, 50].map((lv) => (
            <TouchableOpacity
              key={lv}
              style={[
                styles.levChoiceBtn,
                leverage === lv && { backgroundColor: COLORS.accentLimeSoft },
              ]}
              onPress={() => {
                triggerHaptic();
                setLeverage(lv);
                setLeverageSheet(false);
              }}
            >
              <Text style={{ fontWeight: '700', color: COLORS.textPrimary }}>{lv}x</Text>
            </TouchableOpacity>
          ))}
        </View>
      </AnimatedBottomSheet>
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
  topTabsLeft: { flexDirection: 'row', gap: 20, position: 'relative' },
  topTabItem: { paddingBottom: 10 },
  topTabText: { fontSize: 16, fontWeight: '600', color: COLORS.textMuted },
  topTabTextActive: { color: COLORS.textPrimary, fontWeight: '700' },
  slidingLimeUnderline: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    height: 2.5,
    backgroundColor: COLORS.accentLimeBrand,
    borderRadius: 2,
  },
  bodyPad: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 28 },
  swapModeTrack: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    backgroundColor: '#EFEFF1',
    borderRadius: RADII.pill,
    padding: 3,
    marginBottom: 14,
  },
  swapModeBtn: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: RADII.pill,
  },
  swapModeBtnActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  smallPillText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  smallPillTextActive: { color: COLORS.textPrimary, fontWeight: '700' },
  swapCard: {
    backgroundColor: COLORS.bgSecondary,
    borderRadius: RADII.lg,
    padding: 16,
    borderWidth: 1.3,
    borderColor: 'transparent',
  },
  swapCardFocused: { borderColor: '#6B8E23' },
  cardTopLabel: { fontSize: 12, color: COLORS.textSecondary },
  swapInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  swapNumberInput: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.textPrimary,
    flex: 1,
    fontVariant: ['tabular-nums'],
  },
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
  balanceHintRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  balanceHintText: { fontSize: 12, color: COLORS.textSecondary },
  pctRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  pctChip: {
    backgroundColor: COLORS.bgPrimary,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: RADII.pill,
  },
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
  rateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
  },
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

  pairHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  pairLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pairTitle: { fontSize: 17, fontWeight: '800', color: COLORS.textPrimary },
  pairIcons: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  fundingRow: { marginBottom: 10 },
  fundingLabel: { fontSize: 11, color: COLORS.textMuted, textDecorationLine: 'underline' },
  fundingVal: { fontSize: 11, color: COLORS.textSecondary, fontWeight: '600', marginTop: 2, fontVariant: ['tabular-nums'] },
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
  obDepthAsk: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(239,68,68,0.12)',
  },
  obDepthBid: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(34,197,94,0.14)',
  },
  obAskPrice: { fontSize: 11, color: COLORS.lossDark, fontWeight: '600', fontVariant: ['tabular-nums'] },
  obBidPrice: { fontSize: 11, color: COLORS.profitDark, fontWeight: '600', fontVariant: ['tabular-nums'] },
  obAmount: { fontSize: 11, color: COLORS.textPrimary, fontVariant: ['tabular-nums'] },
  midPriceBox: { paddingVertical: 6 },
  midPrice: { fontSize: 15, fontWeight: '800', color: COLORS.profitDark },
  midDelta: { fontSize: 10, color: COLORS.textSecondary },
  obFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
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
  levPill: {
    flex: 1,
    backgroundColor: COLORS.bgSecondary,
    borderRadius: 6,
    paddingVertical: 5,
    alignItems: 'center',
  },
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
  sliderTrack: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 12,
    position: 'relative',
  },
  sliderLine: { position: 'absolute', left: 0, right: 0, height: 2, backgroundColor: COLORS.bgTertiary },
  sliderDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.bgTertiary },
  sliderDotActive: {
    backgroundColor: COLORS.bgPrimary,
    borderWidth: 2,
    borderColor: COLORS.textPrimary,
    width: 11,
    height: 11,
    borderRadius: 6,
  },
  availRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  availLabel: { fontSize: 11, color: COLORS.textMuted },
  availVal: { fontSize: 11, fontWeight: '600', color: COLORS.textPrimary },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 },
  checkLabel: { fontSize: 11, color: COLORS.textSecondary },
  marginMeta: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  marginMetaLabel: { fontSize: 10, color: COLORS.textMuted },
  marginMetaVal: { fontSize: 10, color: COLORS.textSecondary },
  longBtn: {
    backgroundColor: COLORS.profitDark,
    height: 36,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shortBtn: {
    backgroundColor: COLORS.lossDark,
    height: 36,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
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
  },
  bottomTabBtn: {
    paddingBottom: 9,
    position: 'relative',
  },
  bottomTabText: { fontSize: 14, fontWeight: '600', color: COLORS.textMuted },
  bottomTabTextActive: { color: COLORS.textPrimary, fontWeight: '700' },
  bottomBlackUnderline: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: COLORS.textPrimary,
  },
  emptyPanel: { alignItems: 'center', paddingVertical: 32 },
  emptyTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, marginTop: 8 },
  emptySub: { fontSize: 12, color: COLORS.textMuted, marginTop: 4 },

  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sheetTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  sheetSearchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgSecondary,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    height: 40,
    gap: 8,
    marginBottom: 10,
  },
  sheetSearchInput: { flex: 1, fontSize: 14, color: COLORS.textPrimary },
  sheetRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 11 },
  sheetSym: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginLeft: 10 },
  sheetBal: { marginLeft: 'auto', fontSize: 13, color: COLORS.textSecondary, fontWeight: '600' },
  levChoiceBtn: {
    flex: 1,
    paddingVertical: 10,
    backgroundColor: COLORS.bgSecondary,
    borderRadius: RADII.md,
    alignItems: 'center',
  },
});
