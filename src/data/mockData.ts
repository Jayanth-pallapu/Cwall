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

export interface TransactionItem {
  id: string;
  category: 'Transfer' | 'Buy/Sell' | 'CozyCard' | 'Finances';
  direction: 'Receive' | 'Send';
  title: string;
  subtitle: string;
  date: string;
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
    { symbol: 'neet', name: 'NotInEmploym...', price: '$0.03013', change24h: '+18.15%', isPositive: true, color: '#374151', badgeText: 'N' },
    { symbol: 'GRIFFAIN', name: 'test griffain.com', price: '$0.01029', change24h: '+11.77%', isPositive: true, color: '#111111', badgeText: 'G' },
    { symbol: 'jellyjelly', name: 'jelly-my-jelly', price: '$0.02437', change24h: '+8.96%', isPositive: true, color: '#8B5CF6', badgeText: 'J' },
    { symbol: 'CARDS', name: 'Collector Crypt', price: '$0.1459', change24h: '-0.45%', isPositive: false, color: '#DC2626', badgeText: 'C' },
    { symbol: 'MET', name: 'Meteora', price: '$0.1529', change24h: '-0.71%', isPositive: false, color: '#EA580C', badgeText: 'M' },
  ],
  Stocks: [
    { symbol: 'MSFTx', name: 'Microsoft xSto...', price: '$465.51', change24h: '+0.97%', isPositive: true, color: '#0EA5E9', badgeText: 'M' },
    { symbol: 'METAx', name: 'Meta xStock', price: '$729.45', change24h: '+0.32%', isPositive: true, color: '#2563EB', badgeText: '∞' },
    { symbol: 'SPYx', name: 'SP500 xStock', price: '$737.77', change24h: '-0.24%', isPositive: false, color: '#1F2937', badgeText: 'S' },
    { symbol: 'QQQx', name: 'Nasdaq xStock', price: '$673.42', change24h: '-0.73%', isPositive: false, color: '#B91C1C', badgeText: 'Q' },
    { symbol: 'GOOGLx', name: 'Alphabet xStock', price: '$288.10', change24h: '-1.70%', isPositive: false, color: '#3B82F6', badgeText: 'G' },
  ],
};

export const PORTFOLIO_ASSETS: PortfolioAsset[] = [
  { symbol: 'USDT', name: 'Tether', unitPrice: '$1.00', balance: '50,042.48 USDT', usdValue: '$50,042.48', change24h: '+0.01%', isPositive: true, color: '#26A17B' },
];

export const RECEIVE_NETWORKS: NetworkOption[] = [
  { id: 'trc20', name: 'TRON (TRC20)', short: 'TRX', color: '#EF0027', address: 'TV9k8xP2qR7nLm5wZ3yB4vC6dF8hJ1kM9p' },
  { id: 'op', name: 'Optimism', short: 'OP', color: '#FF0420', address: '0x212f8A9c4E3b1D7f6a09C8B2E4d5A6f7C8e9B012' },
  { id: 'erc20', name: 'Ethereum (ERC20)', short: 'ETH', color: '#627EEA', address: '0x212f8A9c4E3b1D7f6a09C8B2E4d5A6f7C8e9B012' },
  { id: 'arb', name: 'Arbitrum One', short: 'ARB', color: '#28A0F0', address: '0x212f8A9c4E3b1D7f6a09C8B2E4d5A6f7C8e9B012' },
  { id: 'avax', name: 'AVAX-C', short: 'AVAX', color: '#E84142', address: '0x212f8A9c4E3b1D7f6a09C8B2E4d5A6f7C8e9B012' },
  { id: 'opbnb', name: 'opBNB', short: 'BNB', color: '#F3BA2F', address: '0x212f8A9c4E3b1D7f6a09C8B2E4d5A6f7C8e9B012' },
  { id: 'bsc', name: 'BNB Smart Chain', short: 'BEP20', color: '#F3BA2F', address: '0x212f8A9c4E3b1D7f6a09C8B2E4d5A6f7C8e9B012' },
];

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
  // Past 20 days (Dec 2026) — Net: +41,542.48 USDT
  { id: 't22', category: 'Transfer', direction: 'Receive', title: 'Receive', subtitle: 'Receive 5,950.00 USDT Succeeded', date: '12-23' },
  { id: 't21', category: 'CozyCard', direction: 'Send', title: 'Card Spend', subtitle: 'CozyCard payment 287.52 USDT Succeeded', date: '12-22' },
  { id: 't20', category: 'Buy/Sell', direction: 'Send', title: 'Sell USDT', subtitle: 'Sell 1,500.00 USDT Succeeded', date: '12-21' },
  { id: 't19', category: 'Transfer', direction: 'Receive', title: 'Receive', subtitle: 'Receive 5,640.75 USDT Succeeded', date: '12-19' },
  { id: 't18', category: 'Transfer', direction: 'Send', title: 'Send', subtitle: 'Send 1,890.00 USDT Succeeded', date: '12-18' },
  { id: 't17', category: 'Buy/Sell', direction: 'Receive', title: 'Buy USDT', subtitle: 'Buy 6,250.00 USDT Succeeded', date: '12-16' },
  { id: 't16', category: 'CozyCard', direction: 'Send', title: 'Card Spend', subtitle: 'CozyCard payment 420.25 USDT Succeeded', date: '12-14' },
  { id: 't15', category: 'Transfer', direction: 'Receive', title: 'Receive', subtitle: 'Receive 9,800.00 USDT Succeeded', date: '12-12' },
  { id: 't14', category: 'Transfer', direction: 'Send', title: 'Send', subtitle: 'Send 2,150.50 USDT Succeeded', date: '12-10' },
  { id: 't13', category: 'Buy/Sell', direction: 'Receive', title: 'Buy USDT', subtitle: 'Buy 8,400.00 USDT Succeeded', date: '12-08' },
  { id: 't12', category: 'CozyCard', direction: 'Send', title: 'Card Top-up', subtitle: 'Card top-up 750.00 USDT Succeeded', date: '12-06' },
  { id: 't11', category: 'Transfer', direction: 'Receive', title: 'Receive', subtitle: 'Receive 12,500.00 USDT Succeeded', date: '12-04' },
  // Previous month (Nov 2026) — Volume: $10,000.00 | Net: +4,400.00 USDT
  { id: 't10', category: 'Buy/Sell', direction: 'Send', title: 'Sell USDT', subtitle: 'Sell 1,200.00 USDT Succeeded', date: '11-26' },
  { id: 't9', category: 'CozyCard', direction: 'Send', title: 'Card Spend', subtitle: 'CozyCard payment 350.00 USDT Succeeded', date: '11-20' },
  { id: 't8', category: 'Transfer', direction: 'Send', title: 'Send', subtitle: 'Send 1,250.00 USDT Succeeded', date: '11-14' },
  { id: 't7', category: 'Buy/Sell', direction: 'Receive', title: 'Buy USDT', subtitle: 'Buy 1,800.00 USDT Succeeded', date: '11-09' },
  { id: 't6', category: 'Transfer', direction: 'Receive', title: 'Receive', subtitle: 'Receive 5,400.00 USDT Succeeded', date: '11-03' },
  // 3 months ago (Sep 2026) — Volume: $10,000.00 | Net: +4,100.00 USDT
  { id: 't5', category: 'Transfer', direction: 'Send', title: 'Send', subtitle: 'Send 800.00 USDT Succeeded', date: '09-28' },
  { id: 't4', category: 'CozyCard', direction: 'Send', title: 'Card Top-up', subtitle: 'Card top-up 500.00 USDT Succeeded', date: '09-22' },
  { id: 't3', category: 'Transfer', direction: 'Send', title: 'Send', subtitle: 'Send 1,650.00 USDT Succeeded', date: '09-16' },
  { id: 't2', category: 'Buy/Sell', direction: 'Receive', title: 'Buy USDT', subtitle: 'Buy 2,850.00 USDT Succeeded', date: '09-10' },
  { id: 't1', category: 'Transfer', direction: 'Receive', title: 'Receive', subtitle: 'Receive 4,200.00 USDT Succeeded', date: '09-05' },
];

export const CHAT_THREADS = [
  { id: 'c1', email: 'j***@gmail.com', uid: '74129034', date: '7/24', color: '#E9D5FF' },
  { id: 'c2', email: 'a***@gmail.com', uid: '80929587', date: '7/17', color: '#1F2937' },
  { id: 'c3', email: 't***@gmail.com', uid: '61920411', date: '7/12', color: '#F3F4F6' },
  { id: 'c4', email: 'd***@gmail.com', uid: '50291844', date: '5/2', color: '#FDBA74' },
  { id: 'c5', email: 'h***@gmail.com', uid: '44910283', date: '2/16', color: '#86EFAC' },
];

export const POPULAR_APPS = [
  { id: '1001x', name: '1001x', desc: 'Boost your trade with up to 1000x leverage', bg: '#111111', fg: '#FFFFFF', label: '1001x' },
  { id: 'market_battle', name: 'Market Battle', desc: 'Make a quick call - will the price go up or down from now?', bg: '#1D4ED8', fg: '#FDE047', label: 'MB' },
  { id: 'predict', name: 'Predict', desc: 'Predict Everything in Real World', bg: '#7C3AED', fg: '#FFFFFF', label: 'P' },
  { id: 'spread_rush', name: 'Spread Rush', desc: 'Win when price breaks out of the range, up or down', bg: '#FACC15', fg: '#111111', label: '⚡' },
  { id: 'tap_grid', name: 'Tap Grid', desc: 'Tap to the beat. Predict the move. Earn more', bg: '#1E3A8A', fg: '#60A5FA', label: '▦' },
  { id: 'trend_trade', name: 'Trend Trade', desc: 'Predict whether the price will be higher or lower', bg: '#0EA5E9', fg: '#FFFFFF', label: '〰' },
];

export const EXPLORE_APPS = [
  { id: 'dappradar', name: 'DappRadar', desc: 'Track trending dapps with rankings and market data', bg: '#2563EB', fg: '#FFFFFF', label: 'DR' },
  { id: 'kaito', name: 'Kaito', desc: 'Join creator campaigns and earn', bg: '#111111', fg: '#4ADE80', label: 'K' },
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
