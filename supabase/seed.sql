-- Seed Data for Cwallet Direct Accounts (Grimreaper & Mahi)

INSERT INTO users (id, nickname, email, verified, local_currency, language, appearance, haptic_enabled)
VALUES
  (37368829, 'Grimreaper', 'gri***@gmail.com', TRUE, 'USD', 'en', 'System', TRUE),
  (49201854, 'Mahi', 'mah***@gmail.com', TRUE, 'USD', 'en', 'System', TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO wallet_balances (user_id, asset_symbol, available, locked)
VALUES
  (37368829, 'USDT', 0.98, 0),
  (37368829, 'DOGE', 9.67710216, 0),
  (37368829, 'SOL', 0.0000005, 0),
  (37368829, 'ETH', 0.0000002, 0),
  (37368829, 'BNB', 0.0000001, 0),
  (37368829, 'TRX', 0.0000005, 0),
  (49201854, 'USDT', 250.00, 0),
  (49201854, 'SOL', 1.5, 0)
ON CONFLICT (user_id, asset_symbol) DO NOTHING;

INSERT INTO address_book (user_id, label, address_type, asset_symbol, network, address, color)
VALUES
  (37368829, 'Jaysandy', 'Standard', 'USDT', 'BEP20', '0x212f8A9c4E3b1D7f6a09C8B2E4d5A6f7C8e9B012', '#26A17B'),
  (37368829, 'Bybit (mahi)', 'Standard', 'USDT', 'BEP20', '0x70e3D4a8B91c2F5e7012D4a6F8c9E1b2C3d4A567', '#26A17B')
ON CONFLICT DO NOTHING;

INSERT INTO ledger_entries (user_id, asset_symbol, delta_available, category, direction, title, subtitle, status, created_at)
VALUES
  (37368829, 'USDT', 932.99, 'Transfer', 'Receive', 'Receive', 'Receive 932.99 USDT Succeeded', 'Succeeded', '2026-07-31T10:00:00Z'),
  (37368829, 'USDT', 949.99, 'Transfer', 'Receive', 'Receive', 'Receive 949.99 USDT Succeeded', 'Succeeded', '2026-07-28T16:00:00Z'),
  (37368829, 'USDT', -274.39888267, 'Transfer', 'Send', 'Send', 'Send 274.39888267 USDT Succeeded', 'Succeeded', '2026-07-28T15:00:00Z'),
  (37368829, 'USDT', 50, 'Transfer', 'Receive', 'Receive', 'Receive 50 USDT Succeeded', 'Succeeded', '2026-07-28T14:00:00Z'),
  (37368829, 'USDT', -200, 'Transfer', 'Send', 'Send', 'Send 200 USDT Succeeded', 'Succeeded', '2026-07-28T13:00:00Z'),
  (37368829, 'USDT', 420, 'Transfer', 'Receive', 'Receive', 'Receive 420 USDT Succeeded', 'Succeeded', '2026-07-28T12:00:00Z');

INSERT INTO coin_prices (symbol, name, category, price, change_24h, color, badge_text, show_in_watchlist, sort_order)
VALUES
  -- Core / Portfolio assets
  ('USDT', 'Tether', 'Core', 0.9994, -0.01, '#26A17B', '₮', FALSE, 1),
  ('USDC', 'USD Coin', 'Core', 1.0000, 0.01, '#2775CA', '$', FALSE, 2),
  ('DOGE', 'Dogecoin', 'Core', 0.0474, -0.741, '#C2A633', 'Ð', FALSE, 3),
  ('BNB', 'BNB', 'Core', 442.37, 0.707, '#F3BA2F', 'B', FALSE, 4),
  ('TRX', 'TRON', 'Core', 0.2786, -0.07, '#EF0027', 'T', FALSE, 5),

  -- Swap watchlist
  ('WLD', 'Worldcoin', 'Swap', 0.2453, 4.34, '#111111', 'W', TRUE, 10),
  ('PENDLE', 'Pendle', 'Swap', 0.9260, 3.12, '#1E3A8A', 'P', TRUE, 11),
  ('ALGO', 'Algorand', 'Swap', 0.1030, 2.59, '#111111', 'A', TRUE, 12),
  ('BCH', 'Bitcoin Cash', 'Swap', 177.20, 1.90, '#10B981', 'B', TRUE, 13),
  ('ASTER', 'Aster', 'Swap', 0.3948, 1.54, '#F59E0B', 'A', TRUE, 14),

  -- Perps watchlist
  ('BTC', 'Bitcoin', 'Perps', 45240.30, 0.40, '#F7931A', '₿', TRUE, 20),
  ('SOL', 'Solana', 'Perps', 57.27, -0.62, '#141414', 'S', TRUE, 21),
  ('HYPE', 'Hyperliquid', 'Perps', 65.46, -0.94, '#064E3B', 'H', TRUE, 22),
  ('ETH', 'Ethereum', 'Perps', 1465.68, -1.57, '#627EEA', 'Ξ', TRUE, 23),
  ('XAU', 'XAU', 'Perps', 3582.63, -1.60, '#D97706', 'Au', TRUE, 24),

  -- Memes watchlist
  ('PUMPFUN', 'PumpFun', 'Memes', 0.003017, 10.74, '#10B981', 'P', TRUE, 30),
  ('neet', 'NotInEmploym...', 'Memes', 0.03013, 18.15, '#374151', 'N', TRUE, 31),
  ('GRIFFAIN', 'test griffain.com', 'Memes', 0.01029, 11.77, '#111111', 'G', TRUE, 32),
  ('jellyjelly', 'jelly-my-jelly', 'Memes', 0.02437, 8.96, '#8B5CF6', 'J', TRUE, 33),
  ('CARDS', 'Collector Crypt', 'Memes', 0.1459, -0.45, '#DC2626', 'C', TRUE, 34),

  -- Stocks watchlist
  ('SPYx', 'SP500 xStock', 'Stocks', 746.60, 0.67, '#DC2626', 'S', TRUE, 40),
  ('MSFTx', 'Microsoft xSto...', 'Stocks', 465.51, 0.97, '#0EA5E9', 'M', TRUE, 41),
  ('METAx', 'Meta xStock', 'Stocks', 729.45, 0.32, '#2563EB', '∞', TRUE, 42),
  ('QQQx', 'Nasdaq xStock', 'Stocks', 673.42, -0.73, '#B91C1C', 'Q', TRUE, 43),
  ('GOOGLx', 'Alphabet xStock', 'Stocks', 288.10, -1.70, '#3B82F6', 'G', TRUE, 44),
  ('NVDAx', 'NVIDIA xStock', 'Stocks', 134.68, -6.46, '#76B900', 'N', FALSE, 45)
ON CONFLICT (symbol) DO NOTHING;
