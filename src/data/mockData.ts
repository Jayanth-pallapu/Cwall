export interface MarketToken {
  symbol: string;
  name: string;
  price: string;
  change24h: string;
  isPositive: boolean;
  color: string;
  badgeText: string;
}

export interface PortfolioAsset {
  symbol: string;
  name: string;
  unitPrice: string;
  balance: string;
  usdValue: string;
  change24h: string;
  isPositive: boolean;
  color: string;
}

export interface NetworkOption {
  id: string;
  name: string;
  short: string;
  color: string;
  address: string;
  minDeposit?: string;
  feeUsdt?: string;
}

export interface AddressBookEntry {
  id: string;
  label: string;
  type: 'Standard' | 'Whitelist';
  asset: string;
  network: string;
  address: string;
  color: string;
}

export interface RecentRecipientItem {
  id: string;
  address: string;
  displayTitle: string;
  subtitle: string;
  network: string;
  networkIcon: string;
  date: string;
  isInternal: boolean;
}

export interface TransactionItem {
  id: string;
  category: 'Transfer' | 'Buy/Sell' | 'CozyCard' | 'Finances';
  direction: 'Receive' | 'Send';
  title: string;
  subtitle: string;
  date: string;
  time?: string;
}

export interface CurrencyOption {
  code: string;
  name: string;
  symbol: string;
  badgeColor: string;
  rateFromUsd: number;
}

export interface LanguageOption {
  code: string;
  nativeName: string;
  englishName: string;
}

export interface MiniAppCatalogItem {
  id: string;
  name: string;
  desc: string;
  bg: string;
  fg: string;
  label: string;
}

export const WATCHLIST_DATA: Record<'Swap' | 'Perps' | 'Memes' | 'Stocks', MarketToken[]> = {
  Swap: [
    { symbol: 'WLD', name: 'Worldcoin', price: '$0.2453', change24h: '+4.34%', isPositive: true, color: '#111111', badgeText: 'W' },
    { symbol: 'PENDLE', name: 'Pendle', price: '$0.926', change24h: '+3.12%', isPositive: true, color: '#1E3A8A', badgeText: 'P' },
    { symbol: 'ALGO', name: 'Algorand', price: '$0.103', change24h: '+2.59%', isPositive: true, color: '#111111', badgeText: 'A' },
    { symbol: 'BCH', name: 'Bitcoin Cash', price: '$177.20', change24h: '+1.90%', isPositive: true, color: '#10B981', badgeText: 'B' },
    { symbol: 'ASTER', name: 'Aster', price: '$0.3948', change24h: '+1.54%', isPositive: true, color: '#F59E0B', badgeText: 'A' },
  ],
  Perps: [
    { symbol: 'BTC', name: 'Bitcoin', price: '$45,240.30', change24h: '+0.40%', isPositive: true, color: '#F7931A', badgeText: '₿' },
    { symbol: 'SOL', name: 'Solana', price: '$57.27', change24h: '-0.62%', isPositive: false, color: '#141414', badgeText: 'S' },
    { symbol: 'HYPE', name: 'Hyperliquid', price: '$65.46', change24h: '-0.94%', isPositive: false, color: '#064E3B', badgeText: 'H' },
    { symbol: 'ETH', name: 'Ethereum', price: '$1,465.68', change24h: '-1.57%', isPositive: false, color: '#627EEA', badgeText: 'Ξ' },
    { symbol: 'XAU', name: 'XAU', price: '$3,582.63', change24h: '-1.60%', isPositive: false, color: '#D97706', badgeText: 'Au' },
  ],
  Memes: [
    { symbol: 'PUMPFUN', name: 'PumpFun', price: '$0.003017', change24h: '+10.74%', isPositive: true, color: '#10B981', badgeText: 'P' },
    { symbol: 'neet', name: 'NotInEmploym...', price: '$0.03013', change24h: '+18.15%', isPositive: true, color: '#374151', badgeText: 'N' },
    { symbol: 'GRIFFAIN', name: 'test griffain.com', price: '$0.01029', change24h: '+11.77%', isPositive: true, color: '#111111', badgeText: 'G' },
    { symbol: 'jellyjelly', name: 'jelly-my-jelly', price: '$0.02437', change24h: '+8.96%', isPositive: true, color: '#8B5CF6', badgeText: 'J' },
    { symbol: 'CARDS', name: 'Collector Crypt', price: '$0.1459', change24h: '-0.45%', isPositive: false, color: '#DC2626', badgeText: 'C' },
  ],
  Stocks: [
    { symbol: 'SPYx', name: 'SP500 xStock', price: '$746.60', change24h: '+0.67%', isPositive: true, color: '#DC2626', badgeText: 'S' },
    { symbol: 'MSFTx', name: 'Microsoft xSto...', price: '$465.51', change24h: '+0.97%', isPositive: true, color: '#0EA5E9', badgeText: 'M' },
    { symbol: 'METAx', name: 'Meta xStock', price: '$729.45', change24h: '+0.32%', isPositive: true, color: '#2563EB', badgeText: '∞' },
    { symbol: 'QQQx', name: 'Nasdaq xStock', price: '$673.42', change24h: '-0.73%', isPositive: false, color: '#B91C1C', badgeText: 'Q' },
    { symbol: 'GOOGLx', name: 'Alphabet xStock', price: '$288.10', change24h: '-1.70%', isPositive: false, color: '#3B82F6', badgeText: 'G' },
  ],
};

export const PORTFOLIO_ASSETS: PortfolioAsset[] = [
  { symbol: 'USDT', name: 'Tether', unitPrice: '$1.00', balance: '50,042.48 USDT', usdValue: '$50,042.48', change24h: '+0.01%', isPositive: true, color: '#26A17B' },
];

export const RECEIVE_NETWORKS: NetworkOption[] = [
  { id: 'trc20', name: 'TRON (TRC20)', short: 'TRX', color: '#EF0027', address: 'TV9k8xP2qR7nLm5wZ3yB4vC6dF8hJ1kM9p', minDeposit: '0.001 USDT', feeUsdt: '1.0' },
  { id: 'op', name: 'Optimism', short: 'OP', color: '#FF0420', address: '0x212f8A9c4E3b1D7f6a09C8B2E4d5A6f7C8e9B012', minDeposit: '0.001 USDT', feeUsdt: '0.2' },
  { id: 'erc20', name: 'Ethereum (ERC20)', short: 'ETH', color: '#627EEA', address: '0x212f8A9c4E3b1D7f6a09C8B2E4d5A6f7C8e9B012', minDeposit: '0.001 USDT', feeUsdt: '2.5' },
  { id: 'arb', name: 'Arbitrum One', short: 'ARB', color: '#28A0F0', address: '0x212f8A9c4E3b1D7f6a09C8B2E4d5A6f7C8e9B012', minDeposit: '0.001 USDT', feeUsdt: '0.2' },
  { id: 'avax', name: 'AVAX-C', short: 'AVAX', color: '#E84142', address: '0x212f8A9c4E3b1D7f6a09C8B2E4d5A6f7C8e9B012', minDeposit: '0.001 USDT', feeUsdt: '0.5' },
  { id: 'opbnb', name: 'opBNB', short: 'OPBNB', color: '#181A20', address: '0x212f8A9c4E3b1D7f6a09C8B2E4d5A6f7C8e9B012', minDeposit: '0.001 USDT', feeUsdt: '0.1' },
  { id: 'bsc', name: 'BNB Smart Chain', short: 'BNB', color: '#F3BA2F', address: '0x212f8A9c4E3b1D7f6a09C8B2E4d5A6f7C8e9B012', minDeposit: '0.001 USDT', feeUsdt: '0.5' },
];

export const COIN_RECEIVE_NETWORKS: Record<string, NetworkOption[]> = {
  USDT: RECEIVE_NETWORKS,
  ETH: [
    { id: 'erc20', name: 'Ethereum (ERC20)', short: 'ETH', color: '#627EEA', address: '0x212f8A9c4E3b1D7f6a09C8B2E4d5A6f7C8e9B012', minDeposit: '0.0001 ETH', feeUsdt: '2.2' },
    { id: 'base', name: 'Base', short: 'BASE', color: '#0052FF', address: '0x212f8A9c4E3b1D7f6a09C8B2E4d5A6f7C8e9B012', minDeposit: '0.0001 ETH', feeUsdt: '0.15' },
    { id: 'arb', name: 'Arbitrum One', short: 'ARB', color: '#28A0F0', address: '0x212f8A9c4E3b1D7f6a09C8B2E4d5A6f7C8e9B012', minDeposit: '0.0001 ETH', feeUsdt: '0.15' },
    { id: 'op', name: 'Optimism', short: 'OP', color: '#FF0420', address: '0x212f8A9c4E3b1D7f6a09C8B2E4d5A6f7C8e9B012', minDeposit: '0.0001 ETH', feeUsdt: '0.15' },
    { id: 'opbnb', name: 'opBNB', short: 'OPBNB', color: '#181A20', address: '0x212f8A9c4E3b1D7f6a09C8B2E4d5A6f7C8e9B012', minDeposit: '0.0001 ETH', feeUsdt: '0.1' },
    { id: 'bsc', name: 'BNB Smart Chain', short: 'BNB', color: '#F3BA2F', address: '0x212f8A9c4E3b1D7f6a09C8B2E4d5A6f7C8e9B012', minDeposit: '0.0001 ETH', feeUsdt: '0.3' },
    { id: 'scroll', name: 'SCROLL', short: 'SCROLL', color: '#F59E0B', address: '0x212f8A9c4E3b1D7f6a09C8B2E4d5A6f7C8e9B012', minDeposit: '0.0001 ETH', feeUsdt: '0.25' },
    { id: 'linea', name: 'LINEA', short: 'LINEA', color: '#121212', address: '0x212f8A9c4E3b1D7f6a09C8B2E4d5A6f7C8e9B012', minDeposit: '0.0001 ETH', feeUsdt: '0.25' },
  ],
  BTC: [
    { id: 'btc', name: 'Bitcoin (BTC)', short: 'BTC', color: '#F7931A', address: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh', minDeposit: '0.00001 BTC', feeUsdt: '3.5' },
    { id: 'bsc', name: 'BNB Smart Chain', short: 'BNB', color: '#F3BA2F', address: '0x212f8A9c4E3b1D7f6a09C8B2E4d5A6f7C8e9B012', minDeposit: '0.00001 BTC', feeUsdt: '0.5' },
    { id: 'erc20', name: 'Ethereum (ERC20)', short: 'ETH', color: '#627EEA', address: '0x212f8A9c4E3b1D7f6a09C8B2E4d5A6f7C8e9B012', minDeposit: '0.00001 BTC', feeUsdt: '2.5' },
  ],
  USDC: [
    { id: 'erc20', name: 'Ethereum (ERC20)', short: 'ETH', color: '#627EEA', address: '0x212f8A9c4E3b1D7f6a09C8B2E4d5A6f7C8e9B012', minDeposit: '0.001 USDC', feeUsdt: '2.5' },
    { id: 'base', name: 'Base', short: 'BASE', color: '#0052FF', address: '0x212f8A9c4E3b1D7f6a09C8B2E4d5A6f7C8e9B012', minDeposit: '0.001 USDC', feeUsdt: '0.15' },
    { id: 'arb', name: 'Arbitrum One', short: 'ARB', color: '#28A0F0', address: '0x212f8A9c4E3b1D7f6a09C8B2E4d5A6f7C8e9B012', minDeposit: '0.001 USDC', feeUsdt: '0.15' },
    { id: 'sol', name: 'Solana (SOL)', short: 'SOL', color: '#141414', address: '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU', minDeposit: '0.001 USDC', feeUsdt: '0.1' },
    { id: 'bsc', name: 'BNB Smart Chain', short: 'BNB', color: '#F3BA2F', address: '0x212f8A9c4E3b1D7f6a09C8B2E4d5A6f7C8e9B012', minDeposit: '0.001 USDC', feeUsdt: '0.5' },
  ],
  SOL: [
    { id: 'sol', name: 'Solana (SOL)', short: 'SOL', color: '#141414', address: '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU', minDeposit: '0.001 SOL', feeUsdt: '0.05' },
    { id: 'bsc', name: 'BNB Smart Chain', short: 'BNB', color: '#F3BA2F', address: '0x212f8A9c4E3b1D7f6a09C8B2E4d5A6f7C8e9B012', minDeposit: '0.001 SOL', feeUsdt: '0.5' },
  ],
};

export const RECENT_RECIPIENTS: RecentRecipientItem[] = [
  {
    id: 'rr1',
    address: '0x70e3D4a8B91c2F5e7012D4a6F8c9E1b2C3d4A567',
    displayTitle: '0x70e3D4...d4A567',
    subtitle: 'BNB Smart Chain (BEP20) · 12-22',
    network: 'BNB Smart Chain (BEP20)',
    networkIcon: 'BNB',
    date: '12-22',
    isInternal: false,
  },
  {
    id: 'rr2',
    address: '0x212f8A9c4E3b1D7f6a09C8B2E4d5A6f7C8e9B012',
    displayTitle: '0x212f8A...e9B012',
    subtitle: 'BNB Smart Chain (BEP20) · 12-18',
    network: 'BNB Smart Chain (BEP20)',
    networkIcon: 'BNB',
    date: '12-18',
    isInternal: false,
  },
  {
    id: 'rr3',
    address: '49201854',
    displayTitle: 'mah***@gmail.com',
    subtitle: 'Cwallet ID: 49201854 · 12-10',
    network: 'Cwallet ID',
    networkIcon: 'USDT',
    date: '12-10',
    isInternal: true,
  },
];

export const TOKEN_CHART_SERIES: Record<
  '24H' | '1W' | '1M' | '1Y' | 'All',
  { high: string; low: string; change: string; points: number[] }
> = {
  '24H': {
    high: '$1.0006',
    low: '$0.9985',
    change: '+0.01%',
    points: [0.45, 0.52, 0.48, 0.42, 0.56, 0.61, 0.32, 0.44, 0.68, 0.74, 0.65, 0.88, 0.79, 0.83],
  },
  '1W': {
    high: '$1.0012',
    low: '$0.9981',
    change: '+0.04%',
    points: [0.38, 0.41, 0.55, 0.62, 0.49, 0.31, 0.46, 0.59, 0.78, 0.85, 0.72, 0.66, 0.81, 0.77],
  },
  '1M': {
    high: '$1.0024',
    low: '$0.9978',
    change: '+0.08%',
    points: [0.62, 0.58, 0.44, 0.35, 0.28, 0.47, 0.64, 0.71, 0.55, 0.69, 0.86, 0.74, 0.82, 0.88],
  },
  '1Y': {
    high: '$1.0058',
    low: '$0.9974',
    change: '+0.12%',
    points: [0.51, 0.39, 0.62, 0.84, 0.45, 0.52, 0.68, 0.34, 0.59, 0.73, 0.65, 0.79, 0.86, 0.81],
  },
  All: {
    high: '$1.0155',
    low: '$0.9977',
    change: '+0.15%',
    points: [0.48, 0.72, 0.36, 0.58, 0.92, 0.49, 0.54, 0.42, 0.61, 0.56, 0.68, 0.64, 0.72, 0.75],
  },
};

export const TOKEN_MARKET_STATS: Record<
  string,
  { marketCap: string; circulatingSupply: string; totalSupply: string; volume24h: string }
> = {
  USDT: {
    marketCap: '$184.22B',
    circulatingSupply: '184.29B USDT',
    totalSupply: '189.76B USDT',
    volume24h: '$60.15B',
  },
  BTC: {
    marketCap: '$896.40B',
    circulatingSupply: '19.81M BTC',
    totalSupply: '21.00M BTC',
    volume24h: '$28.45B',
  },
  ETH: {
    marketCap: '$176.80B',
    circulatingSupply: '120.44M ETH',
    totalSupply: '120.44M ETH',
    volume24h: '$14.12B',
  },
  SOL: {
    marketCap: '$29.40B',
    circulatingSupply: '512.8M SOL',
    totalSupply: '596.2M SOL',
    volume24h: '$3.85B',
  },
};

export const ORDERBOOK_ASKS = [
  { price: '45,225.0', amount: '361.8', depth: 0.15 },
  { price: '45,224.9', amount: '678.4', depth: 0.28 },
  { price: '45,224.8', amount: '90.4', depth: 0.08 },
  { price: '45,224.7', amount: '271.3', depth: 0.12 },
  { price: '45,224.5', amount: '11,170.5', depth: 0.72 },
  { price: '45,224.4', amount: '1,402.0', depth: 0.35 },
  { price: '45,224.3', amount: '213,594.4', depth: 0.95 },
];

export const ORDERBOOK_BIDS = [
  { price: '45,224.2', amount: '94,111.6', depth: 0.85 },
  { price: '45,224.1', amount: '27,179.7', depth: 0.55 },
  { price: '45,224.0', amount: '3,391.8', depth: 0.22 },
  { price: '45,223.7', amount: '316.6', depth: 0.10 },
  { price: '45,223.5', amount: '90.4', depth: 0.06 },
  { price: '45,223.4', amount: '98.4', depth: 0.07 },
  { price: '45,223.3', amount: '542.7', depth: 0.18 },
];

export const TRANSACTIONS_LIST: TransactionItem[] = [
  { id: 't22', category: 'Transfer', direction: 'Receive', title: 'Receive', subtitle: 'Receive 5,950.00 USDT Succeeded', date: '12-23', time: '21:05' },
  { id: 't21', category: 'CozyCard', direction: 'Send', title: 'Card Spend', subtitle: 'CozyCard payment 287.52 USDT Succeeded', date: '12-22', time: '18:40' },
  { id: 't20', category: 'Buy/Sell', direction: 'Send', title: 'Sell USDT', subtitle: 'Sell 1,500.00 USDT Succeeded', date: '12-21', time: '14:12' },
  { id: 't19', category: 'Transfer', direction: 'Receive', title: 'Receive', subtitle: 'Receive 5,640.75 USDT Succeeded', date: '12-19', time: '11:28' },
  { id: 't18', category: 'Transfer', direction: 'Send', title: 'Send', subtitle: 'Send 1,890.00 USDT Succeeded', date: '12-18', time: '09:54' },
  { id: 't17', category: 'Buy/Sell', direction: 'Receive', title: 'Buy USDT', subtitle: 'Buy 6,250.00 USDT Succeeded', date: '12-16', time: '16:03' },
  { id: 't16', category: 'CozyCard', direction: 'Send', title: 'Card Spend', subtitle: 'CozyCard payment 420.25 USDT Succeeded', date: '12-14', time: '20:15' },
  { id: 't15', category: 'Transfer', direction: 'Receive', title: 'Receive', subtitle: 'Receive 9,800.00 USDT Succeeded', date: '12-12', time: '13:47' },
  { id: 't14', category: 'Transfer', direction: 'Send', title: 'Send', subtitle: 'Send 2,150.50 USDT Succeeded', date: '12-10', time: '17:22' },
  { id: 't13', category: 'Buy/Sell', direction: 'Receive', title: 'Buy USDT', subtitle: 'Buy 8,400.00 USDT Succeeded', date: '12-08', time: '10:30' },
  { id: 't12', category: 'CozyCard', direction: 'Send', title: 'Card Top-up', subtitle: 'Card top-up 750.00 USDT Succeeded', date: '12-06', time: '15:11' },
  { id: 't11', category: 'Transfer', direction: 'Receive', title: 'Receive', subtitle: 'Receive 12,500.00 USDT Succeeded', date: '12-04', time: '08:19' },
  { id: 't10', category: 'Buy/Sell', direction: 'Send', title: 'Sell USDT', subtitle: 'Sell 1,200.00 USDT Succeeded', date: '11-26', time: '19:02' },
  { id: 't9', category: 'CozyCard', direction: 'Send', title: 'Card Spend', subtitle: 'CozyCard payment 350.00 USDT Succeeded', date: '11-20', time: '12:45' },
  { id: 't8', category: 'Transfer', direction: 'Send', title: 'Send', subtitle: 'Send 1,250.00 USDT Succeeded', date: '11-14', time: '14:36' },
  { id: 't7', category: 'Buy/Sell', direction: 'Receive', title: 'Buy USDT', subtitle: 'Buy 1,800.00 USDT Succeeded', date: '11-09', time: '11:05' },
  { id: 't6', category: 'Transfer', direction: 'Receive', title: 'Receive', subtitle: 'Receive 5,400.00 USDT Succeeded', date: '11-03', time: '16:50' },
  { id: 't5', category: 'Transfer', direction: 'Send', title: 'Send', subtitle: 'Send 800.00 USDT Succeeded', date: '09-28', time: '09:14' },
  { id: 't4', category: 'CozyCard', direction: 'Send', title: 'Card Top-up', subtitle: 'Card top-up 500.00 USDT Succeeded', date: '09-22', time: '21:33' },
  { id: 't3', category: 'Transfer', direction: 'Send', title: 'Send', subtitle: 'Send 1,650.00 USDT Succeeded', date: '09-16', time: '18:08' },
  { id: 't2', category: 'Buy/Sell', direction: 'Receive', title: 'Buy USDT', subtitle: 'Buy 2,850.00 USDT Succeeded', date: '09-10', time: '13:27' },
  { id: 't1', category: 'Transfer', direction: 'Receive', title: 'Receive', subtitle: 'Receive 4,200.00 USDT Succeeded', date: '09-05', time: '10:42' },
];

export const CHAT_THREADS = [
  { id: 'c1', email: 'j***@gmail.com', uid: '74129034', date: '7/24', color: '#E9D5FF' },
  { id: 'c2', email: 'a***@gmail.com', uid: '80929587', date: '7/17', color: '#1F2937' },
  { id: 'c3', email: 't***@gmail.com', uid: '61920411', date: '7/12', color: '#F3F4F6' },
  { id: 'c4', email: 'd***@gmail.com', uid: '50291844', date: '5/2', color: '#FDBA74' },
  { id: 'c5', email: 'h***@gmail.com', uid: '44910283', date: '2/16', color: '#86EFAC' },
];

export const POPULAR_APPS: MiniAppCatalogItem[] = [
  { id: '1001x', name: '1001x', desc: 'Boost your trade with up to 1000x leverage', bg: '#111111', fg: '#FFFFFF', label: '1001x' },
  { id: 'market_battle', name: 'Market Battle', desc: 'Make a quick call - will the price go up or down from now?', bg: '#1D4ED8', fg: '#FDE047', label: 'MB' },
  { id: 'predict', name: 'Predict', desc: 'Predict Everything in Real World', bg: '#7C3AED', fg: '#FFFFFF', label: 'P' },
  { id: 'spread_rush', name: 'Spread Rush', desc: 'Win when price breaks out of the range, up or down', bg: '#FACC15', fg: '#111111', label: '⚡' },
  { id: 'tap_grid', name: 'Tap Grid', desc: 'Tap to the beat. Predict the move. Earn more', bg: '#1E3A8A', fg: '#60A5FA', label: '▦' },
  { id: 'trend_trade', name: 'Trend Trade', desc: 'Predict whether the price will be higher or lower', bg: '#0EA5E9', fg: '#FFFFFF', label: '〰' },
];

export const EXPLORE_APPS: MiniAppCatalogItem[] = [
  { id: 'dappradar', name: 'DappRadar', desc: 'Track trending dapps with rankings and market data', bg: '#2563EB', fg: '#FFFFFF', label: 'DR' },
  { id: 'kaito', name: 'Kaito', desc: 'Join creator campaigns and earn', bg: '#111111', fg: '#4ADE80', label: 'K' },
  { id: 'layer3', name: 'Layer3', desc: 'Complete quests and explore new apps', bg: '#111111', fg: '#A3F746', label: 'L3' },
];

export const MARKET_INSIGHTS_APPS: MiniAppCatalogItem[] = [
  { id: 'coindesk', name: 'CoinDesk', desc: 'Crypto news and market coverage', bg: '#FACC15', fg: '#111111', label: 'CD' },
  { id: 'coingecko', name: 'CoinGecko', desc: 'Live prices, charts, and market cap rankings', bg: '#ECFCCB', fg: '#15803D', label: '🦎' },
  { id: 'coinmarketcap', name: 'CoinMarketCap', desc: 'Market cap rankings and token stats', bg: '#2563EB', fg: '#FFFFFF', label: 'M' },
];

export const PAY_WORLD_APPS: MiniAppCatalogItem[] = [
  { id: 'giftcard', name: 'Gift Card', desc: 'Shop global brands with crypto', bg: '#2563EB', fg: '#FFFFFF', label: '🎁' },
  { id: 'topup', name: 'Top-up', desc: 'Instant mobile recharge worldwide', bg: '#16A34A', fg: '#FFFFFF', label: '⚡' },
  { id: 'esim', name: 'eSIM', desc: 'Mobile data for international travel', bg: '#0EA5E9', fg: '#FFFFFF', label: 'SIM' },
];

export const ANNOUNCEMENT_ITEMS = [
  {
    id: 'an1',
    title: 'Attention | Zilliqa (ZIL) Network Upgrade and Maintenance',
    summary: 'Cwallet will support the Zilliqa (ZIL) network upgrade. Deposits and withdrawals on ZIL will be paused briefly during the upgrade window.',
    date: '07-24 14:43:39',
  },
  {
    id: 'an2',
    title: 'Attention | SUI Network Maintenance Completed',
    summary: 'Scheduled maintenance for the SUI network has concluded. All on-chain deposits and withdrawals have resumed normal operation.',
    date: '07-19 10:15:20',
  },
  {
    id: 'an3',
    title: 'Cwallet Perps Upgrade: Faster Order Matching & Zero Slippage Tier',
    summary: 'Experience improved perpetual liquidity across BTCUSDT, ETHUSDT, and SOLUSDT pairs with enhanced TP/SL execution.',
    date: '07-11 18:00:00',
  },
  {
    id: 'an4',
    title: 'Notice on Addition of Base & Scroll Networks for ETH Transfers',
    summary: 'Cwallet now supports instant low-fee ETH deposits and withdrawals over Base and Scroll Layer-2 networks.',
    date: '06-28 12:30:00',
  },
];

export const CAMPAIGN_ITEMS = [
  {
    id: 'cp1',
    badge: 'LAUNCHPOOL LIVE',
    bannerColors: ['#1E1B4B', '#4338CA'] as const,
    bannerHeadline: '$QUID LAUNCHPOOL',
    bannerSub: 'Stake USDT · Zero Lockup · Daily Rewards',
    title: '🐙 $QUID Launchpool is Officially LIVE!',
    desc: 'Stake USDT in Cwallet Launchpool to earn daily $QUID token distributions with flexible redemption.',
    date: '08-07 16:00',
  },
  {
    id: 'cp2',
    badge: 'LEARN & EARN',
    bannerColors: ['#14532D', '#15803D'] as const,
    bannerHeadline: 'LESSON 03 · EARN APR',
    bannerSub: 'Make Your Money Move — Up to 8.0% APR',
    title: '💰 Lesson 03 is Live: Make Your Money Move — Earn While You Hold',
    desc: 'Complete the 2-minute Cwallet Savings quiz and unlock bonus APR vouchers in Rewards Mall.',
    date: '08-05 12:00',
  },
  {
    id: 'cp3',
    badge: 'SWAP CHALLENGE',
    bannerColors: ['#111827', '#374151'] as const,
    bannerHeadline: 'LESSON 02 · ZERO FEE SWAP',
    bannerSub: 'Buy Smart, Swap Fast Across 60+ Chains',
    title: '⚡ Lesson 02 is Live: Buy Smart, Swap Fast',
    desc: 'Discover cross-chain instant swaps with zero platform fee and share the weekly USDT prize pool.',
    date: '07-29 12:00',
  },
];

export const NEW_LISTINGS_ITEMS = [
  {
    id: 'nl1',
    tag: 'CWALLET WEEKLY LISTING',
    tokens: 'WLD · PENDLE · HYPE · ASTER',
    title: '🚀 Cwallet Weekly Listing Roundup (August Edition)',
    desc: 'New tokens are now available for instant Deposit, Withdrawal, and Zero-Fee Spot Swap on Cwallet.',
    date: '08-07 15:20',
  },
  {
    id: 'nl2',
    tag: 'CWALLET NEW LISTINGS · XSTOCKS',
    tokens: 'SPYx · MSFTx · METAx · QQQx',
    title: '📈 Trade Tokenized US Equities 24/7 in Cwallet Trade',
    desc: 'Buy and sell SPYx, MSFTx, METAx, and QQQx directly with USDC starting from $1.',
    date: '07-31 14:00',
  },
  {
    id: 'nl3',
    tag: 'CWALLET MEME ZONE',
    tokens: 'PUMPFUN · GRIFFAIN · JELLY',
    title: '🔥 Trending Memes Listed in One-Tap Meme Trading',
    desc: 'Catch high-momentum meme tokens instantly using your Cwallet USDT balance.',
    date: '07-22 11:10',
  },
];

export const ACCOUNT_SECURITY_LOGS = [
  {
    id: 'ac1',
    title: 'Login from new IP',
    date: '12-01 09:42',
    message: 'Your Cwallet account was accessed from a new IP address. If this was not you, please update your password in Security Center immediately.',
    location: 'Singapore, SG',
    device: 'Cwallet Mobile App (Android)',
    time: '2026-12-01 09:42:18 (UTC)',
    ip: '198.51.100.42',
  },
  {
    id: 'ac2',
    title: 'Login from new IP',
    date: '10-02 18:15',
    message: 'Your Cwallet account was accessed from a recognized mobile device on a new network.',
    location: 'Tokyo, JP',
    device: 'Cwallet Mobile App (Android)',
    time: '2026-10-02 18:15:04 (UTC)',
    ip: '203.0.113.88',
  },
];

export const LOCAL_CURRENCIES: CurrencyOption[] = [
  { code: 'USD', name: 'US dollar', symbol: '$', badgeColor: '#2563EB', rateFromUsd: 1 },
  { code: 'EUR', name: 'Euro', symbol: '€', badgeColor: '#1D4ED8', rateFromUsd: 0.92 },
  { code: 'JPY', name: 'Japanese yen', symbol: '¥', badgeColor: '#DC2626', rateFromUsd: 155.2 },
  { code: 'GBP', name: 'British pound', symbol: '£', badgeColor: '#1E3A8A', rateFromUsd: 0.79 },
  { code: 'SGD', name: 'Singapore dollar', symbol: 'S$', badgeColor: '#EF4444', rateFromUsd: 1.34 },
  { code: 'HKD', name: 'Hong Kong dollar', symbol: 'HK$', badgeColor: '#DC2626', rateFromUsd: 7.78 },
  { code: 'CNY', name: 'Chinese yuan', symbol: '¥', badgeColor: '#B91C1C', rateFromUsd: 7.24 },
  { code: 'KRW', name: 'South Korean won', symbol: '₩', badgeColor: '#1E40AF', rateFromUsd: 1380 },
  { code: 'AUD', name: 'Australian dollar', symbol: 'A$', badgeColor: '#1E3A8A', rateFromUsd: 1.53 },
  { code: 'CAD', name: 'Canadian dollar', symbol: 'C$', badgeColor: '#DC2626', rateFromUsd: 1.39 },
  { code: 'IDR', name: 'Indonesian rupiah', symbol: 'Rp', badgeColor: '#DC2626', rateFromUsd: 15850 },
  { code: 'PHP', name: 'Philippine peso', symbol: '₱', badgeColor: '#1D4ED8', rateFromUsd: 58.2 },
  { code: 'VND', name: 'Vietnamese dong', symbol: '₫', badgeColor: '#DC2626', rateFromUsd: 25400 },
  { code: 'THB', name: 'Thai baht', symbol: '฿', badgeColor: '#1E3A8A', rateFromUsd: 34.5 },
  { code: 'BRL', name: 'Brazilian real', symbol: 'R$', badgeColor: '#16A34A', rateFromUsd: 5.8 },
  { code: 'AED', name: 'United Arab Emirates Dirham', symbol: 'AED', badgeColor: '#15803D', rateFromUsd: 3.67 },
  { code: 'ARS', name: 'Argentine Peso', symbol: '$', badgeColor: '#38BDF8', rateFromUsd: 990 },
  { code: 'BDT', name: 'Bangladeshi Taka', symbol: '৳', badgeColor: '#15803D', rateFromUsd: 119.5 },
];

export const LANGUAGES: LanguageOption[] = [
  { code: 'en', nativeName: 'English', englishName: 'English' },
  { code: 'zh-CN', nativeName: '简体中文', englishName: 'Simplified Chinese' },
  { code: 'zh-TW', nativeName: '繁體中文', englishName: 'Traditional Chinese' },
  { code: 'ja', nativeName: '日本語', englishName: 'Japanese' },
  { code: 'ko', nativeName: '한국인', englishName: 'Korean' },
  { code: 'es', nativeName: 'Español', englishName: 'Spanish' },
];

export const FIAT_PAY_CURRENCIES = [
  { code: 'IDR', name: 'Indonesian Rupiah', symbol: 'Rp', color: '#DC2626' },
  { code: 'BRL', name: 'Brazilian Real', symbol: 'R$', color: '#16A34A' },
  { code: 'PHP', name: 'Philippine Peso', symbol: '₱', color: '#1D4ED8' },
  { code: 'PEN', name: 'Peruvian Sol', symbol: 'S/', color: '#DC2626' },
  { code: 'MXN', name: 'Mexican Peso', symbol: '$', color: '#15803D' },
  { code: 'EGP', name: 'Egyptian Pound', symbol: '£', color: '#111111' },
  { code: 'TZS', name: 'Tanzanian Shillings', symbol: 'TSh', color: '#EAB308' },
  { code: 'COP', name: 'Colombian Peso', symbol: '$', color: '#EAB308' },
  { code: 'PKR', name: 'Pakistani Rupee', symbol: 'Rs', color: '#15803D' },
  { code: 'CLP', name: 'Chilean Peso', symbol: '$', color: '#1D4ED8' },
  { code: 'BDT', name: 'Bangladeshi Taka', symbol: '৳', color: '#15803D' },
];
