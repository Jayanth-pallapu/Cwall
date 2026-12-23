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
