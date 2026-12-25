-- Cwallet Supabase PostgreSQL Schema & Atomic Ledger RPCs

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Users (Direct pre-seeded accounts)
CREATE TABLE IF NOT EXISTS users (
    id BIGINT PRIMARY KEY,
    nickname VARCHAR(32) NOT NULL,
    email VARCHAR(255) NOT NULL,
    verified BOOLEAN DEFAULT TRUE,
    local_currency VARCHAR(10) DEFAULT 'USD',
    language VARCHAR(16) DEFAULT 'en',
    appearance VARCHAR(16) DEFAULT 'System',
    haptic_enabled BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Double-entry Wallet Balances
CREATE TABLE IF NOT EXISTS wallet_balances (
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    asset_symbol VARCHAR(16) NOT NULL,
    available NUMERIC(36, 18) NOT NULL DEFAULT 0 CHECK (available >= 0),
    locked NUMERIC(36, 18) NOT NULL DEFAULT 0 CHECK (locked >= 0),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (user_id, asset_symbol)
);

-- 3. Ledger Entries / Transactions
CREATE TABLE IF NOT EXISTS ledger_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    asset_symbol VARCHAR(16) NOT NULL,
    delta_available NUMERIC(36, 18) NOT NULL DEFAULT 0,
    delta_locked NUMERIC(36, 18) NOT NULL DEFAULT 0,
    category VARCHAR(24) NOT NULL DEFAULT 'Transfer', -- Transfer, Buy/Sell, CozyCard, Finances, Swap, Perps, Luckybox
    direction VARCHAR(16) NOT NULL DEFAULT 'Receive', -- Receive, Send
    title VARCHAR(64) NOT NULL,
    subtitle TEXT NOT NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'Succeeded',
    idempotency_key VARCHAR(128),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (user_id, idempotency_key)
);

-- 4. Perps Positions
CREATE TABLE IF NOT EXISTS perps_positions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    symbol VARCHAR(24) NOT NULL,
    side VARCHAR(8) NOT NULL CHECK (side IN ('long', 'short')),
    margin_mode VARCHAR(12) NOT NULL DEFAULT 'Cross',
    leverage INT NOT NULL DEFAULT 1,
    size_usdt NUMERIC(36, 18) NOT NULL,
    entry_price NUMERIC(36, 18) NOT NULL,
    margin_used NUMERIC(36, 18) NOT NULL,
    tp_price NUMERIC(36, 18),
    sl_price NUMERIC(36, 18),
    status VARCHAR(16) NOT NULL DEFAULT 'open',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Spot Orders (Stocks & Memes)
CREATE TABLE IF NOT EXISTS spot_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    market_type VARCHAR(16) NOT NULL CHECK (market_type IN ('Stocks', 'Memes')),
    symbol VARCHAR(24) NOT NULL,
    side VARCHAR(8) NOT NULL CHECK (side IN ('Buy', 'Sell')),
    pay_asset VARCHAR(16) NOT NULL,
    pay_amount NUMERIC(36, 18) NOT NULL,
    receive_amount NUMERIC(36, 18) NOT NULL,
    price NUMERIC(36, 18) NOT NULL,
    status VARCHAR(16) NOT NULL DEFAULT 'filled',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Luckyboxes
CREATE TABLE IF NOT EXISTS luckyboxes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sender_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    asset_symbol VARCHAR(16) NOT NULL,
    total_amount NUMERIC(36, 18) NOT NULL,
    remaining_amount NUMERIC(36, 18) NOT NULL,
    claim_count INT NOT NULL DEFAULT 1,
    code VARCHAR(24) UNIQUE NOT NULL,
    status VARCHAR(16) NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Address Book, Mini-App OAuth Grants, Fiat Receiving Accounts
CREATE TABLE IF NOT EXISTS address_book (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    label VARCHAR(64) NOT NULL,
    address_type VARCHAR(16) NOT NULL DEFAULT 'Standard',
    asset_symbol VARCHAR(16) NOT NULL,
    network VARCHAR(32) NOT NULL,
    address VARCHAR(128) NOT NULL,
    color VARCHAR(16) NOT NULL DEFAULT '#26A17B',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS miniapp_oauth_grants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    app_id VARCHAR(64) NOT NULL,
    app_name VARCHAR(64) NOT NULL,
    spending_limit NUMERIC(36, 18),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (user_id, app_id)
);

CREATE TABLE IF NOT EXISTS fiat_receiving_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    currency VARCHAR(10) NOT NULL,
    provider VARCHAR(32) NOT NULL,
    account_number VARCHAR(64) NOT NULL,
    account_holder VARCHAR(64) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Support Chat Messages (with image attachments in Storage)
CREATE TABLE IF NOT EXISTS support_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    sender_role VARCHAR(12) NOT NULL DEFAULT 'user' CHECK (sender_role IN ('user', 'agent')),
    body TEXT NOT NULL DEFAULT '',
    attachments JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_support_messages_user_created
    ON support_messages (user_id, created_at ASC);

-- 9. Coin Prices & 24h % Change (editable manually in Table Editor / SQL Editor)
CREATE TABLE IF NOT EXISTS coin_prices (
    symbol VARCHAR(24) PRIMARY KEY,
    name VARCHAR(64) NOT NULL,
    category VARCHAR(16) NOT NULL DEFAULT 'Core'
        CHECK (category IN ('Core', 'Swap', 'Perps', 'Memes', 'Stocks')),
    price NUMERIC(36, 10) NOT NULL CHECK (price >= 0),
    change_24h NUMERIC(10, 4) NOT NULL DEFAULT 0,
    color VARCHAR(16) NOT NULL DEFAULT '#374151',
    badge_text VARCHAR(8) NOT NULL DEFAULT '',
    show_in_watchlist BOOLEAN NOT NULL DEFAULT FALSE,
    sort_order INT NOT NULL DEFAULT 100,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION set_coin_prices_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_coin_prices_updated_at ON coin_prices;
CREATE TRIGGER trg_coin_prices_updated_at
    BEFORE UPDATE ON coin_prices
    FOR EACH ROW
    EXECUTE FUNCTION set_coin_prices_updated_at();

-- ============================================================
-- ATOMIC RPC FUNCTIONS
-- ============================================================

-- A. Atomic Transfer (Internal UID or On-chain)
CREATE OR REPLACE FUNCTION rpc_execute_transfer(
    p_sender_uid BIGINT,
    p_recipient TEXT,
    p_asset VARCHAR,
    p_amount NUMERIC,
    p_idempotency_key VARCHAR DEFAULT NULL
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_avail NUMERIC;
    v_recv_uid BIGINT;
BEGIN
    IF p_amount <= 0 THEN
        RAISE EXCEPTION 'Amount must be positive';
    END IF;

    SELECT available INTO v_avail
    FROM wallet_balances
    WHERE user_id = p_sender_uid AND asset_symbol = p_asset
    FOR UPDATE;

    IF v_avail IS NULL OR v_avail < p_amount THEN
        RAISE EXCEPTION 'Insufficient % balance', p_asset;
    END IF;

    UPDATE wallet_balances
    SET available = available - p_amount, updated_at = NOW()
    WHERE user_id = p_sender_uid AND asset_symbol = p_asset;

    INSERT INTO ledger_entries (user_id, asset_symbol, delta_available, category, direction, title, subtitle, status, idempotency_key)
    VALUES (
        p_sender_uid,
        p_asset,
        -p_amount,
        'Transfer',
        'Send',
        'Send',
        format('Send %s %s Succeeded', trim(trailing '.' from trim(trailing '0' from p_amount::text)), p_asset),
        'Succeeded',
        p_idempotency_key
    );

    -- If recipient matches an internal UID, credit recipient immediately
    IF p_recipient ~ '^\d+$' THEN
        SELECT id INTO v_recv_uid FROM users WHERE id = p_recipient::BIGINT;
        IF v_recv_uid IS NOT NULL AND v_recv_uid <> p_sender_uid THEN
            INSERT INTO wallet_balances (user_id, asset_symbol, available)
            VALUES (v_recv_uid, p_asset, p_amount)
            ON CONFLICT (user_id, asset_symbol)
            DO UPDATE SET available = wallet_balances.available + p_amount, updated_at = NOW();

            INSERT INTO ledger_entries (user_id, asset_symbol, delta_available, category, direction, title, subtitle, status)
            VALUES (
                v_recv_uid,
                p_asset,
                p_amount,
                'Transfer',
                'Receive',
                'Receive',
                format('Receive %s %s Succeeded', trim(trailing '.' from trim(trailing '0' from p_amount::text)), p_asset),
                'Succeeded'
            );
        END IF;
    END IF;

    RETURN jsonb_build_object('ok', true, 'debited', p_amount, 'asset', p_asset);
END;
$$;

-- B. Atomic Swap
CREATE OR REPLACE FUNCTION rpc_execute_swap(
    p_uid BIGINT,
    p_pay_asset VARCHAR,
    p_recv_asset VARCHAR,
    p_pay_amount NUMERIC,
    p_recv_amount NUMERIC
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_avail NUMERIC;
BEGIN
    IF p_pay_amount <= 0 OR p_recv_amount <= 0 THEN
        RAISE EXCEPTION 'Amounts must be positive';
    END IF;

    SELECT available INTO v_avail
    FROM wallet_balances
    WHERE user_id = p_uid AND asset_symbol = p_pay_asset
    FOR UPDATE;

    IF v_avail IS NULL OR v_avail < p_pay_amount THEN
        RAISE EXCEPTION 'Insufficient % balance', p_pay_asset;
    END IF;

    UPDATE wallet_balances
    SET available = available - p_pay_amount, updated_at = NOW()
    WHERE user_id = p_uid AND asset_symbol = p_pay_asset;

    INSERT INTO wallet_balances (user_id, asset_symbol, available)
    VALUES (p_uid, p_recv_asset, p_recv_amount)
    ON CONFLICT (user_id, asset_symbol)
    DO UPDATE SET available = wallet_balances.available + p_recv_amount, updated_at = NOW();

    INSERT INTO ledger_entries (user_id, asset_symbol, delta_available, category, direction, title, subtitle, status)
    VALUES (
        p_uid,
        p_recv_asset,
        p_recv_amount,
        'Transfer',
        'Receive',
        'Swap',
        format('Swap %s %s → %s %s Succeeded', round(p_pay_amount, 4), p_pay_asset, round(p_recv_amount, 6), p_recv_asset),
        'Succeeded'
    );

    RETURN jsonb_build_object('ok', true, 'received', p_recv_amount, 'asset', p_recv_asset);
END;
$$;

-- C. Atomic Deposit / Faucet Credit
CREATE OR REPLACE FUNCTION rpc_credit_deposit(
    p_uid BIGINT,
    p_asset VARCHAR,
    p_amount NUMERIC,
    p_category VARCHAR DEFAULT 'Transfer'
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    IF p_amount <= 0 THEN
        RAISE EXCEPTION 'Amount must be positive';
    END IF;

    INSERT INTO wallet_balances (user_id, asset_symbol, available)
    VALUES (p_uid, p_asset, p_amount)
    ON CONFLICT (user_id, asset_symbol)
    DO UPDATE SET available = wallet_balances.available + p_amount, updated_at = NOW();

    INSERT INTO ledger_entries (user_id, asset_symbol, delta_available, category, direction, title, subtitle, status)
    VALUES (
        p_uid,
        p_asset,
        p_amount,
        p_category,
        'Receive',
        'Receive',
        format('Receive %s %s Succeeded', trim(trailing '.' from trim(trailing '0' from p_amount::text)), p_asset),
        'Succeeded'
    );

    RETURN jsonb_build_object('ok', true, 'credited', p_amount, 'asset', p_asset);
END;
$$;

-- D. Atomic Perps Order
CREATE OR REPLACE FUNCTION rpc_place_perps_order(
    p_uid BIGINT,
    p_symbol VARCHAR,
    p_side VARCHAR,
    p_amount_usdt NUMERIC,
    p_leverage INT DEFAULT 1,
    p_entry_price NUMERIC DEFAULT 45224.6
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_avail NUMERIC;
    v_pos perps_positions%ROWTYPE;
BEGIN
    IF p_amount_usdt <= 0 THEN
        RAISE EXCEPTION 'Positive amountUsdt required';
    END IF;

    IF p_side NOT IN ('long', 'short') THEN
        RAISE EXCEPTION 'Invalid side: %', p_side;
    END IF;

    SELECT available INTO v_avail
    FROM wallet_balances
    WHERE user_id = p_uid AND asset_symbol = 'USDT'
    FOR UPDATE;

    IF v_avail IS NULL OR v_avail < p_amount_usdt THEN
        RAISE EXCEPTION 'Insufficient USDT margin balance';
    END IF;

    UPDATE wallet_balances
    SET available = available - p_amount_usdt, updated_at = NOW()
    WHERE user_id = p_uid AND asset_symbol = 'USDT';

    INSERT INTO perps_positions (user_id, symbol, side, leverage, size_usdt, entry_price, margin_used)
    VALUES (p_uid, p_symbol, p_side, p_leverage, p_amount_usdt * p_leverage, p_entry_price, p_amount_usdt)
    RETURNING * INTO v_pos;

    INSERT INTO ledger_entries (user_id, asset_symbol, delta_available, category, direction, title, subtitle, status)
    VALUES (
        p_uid,
        'USDT',
        -p_amount_usdt,
        'Finances',
        'Send',
        format('Perps %s', upper(p_side)),
        format('Open %s %s USDT (%sx) Succeeded', p_symbol, p_amount_usdt, p_leverage),
        'Succeeded'
    );

    RETURN to_jsonb(v_pos);
END;
$$;

-- E. Atomic Spot Order (Stocks & Memes)
CREATE OR REPLACE FUNCTION rpc_place_spot_order(
    p_uid BIGINT,
    p_market_type VARCHAR,
    p_symbol VARCHAR,
    p_side VARCHAR,
    p_pay_asset VARCHAR,
    p_pay_amount NUMERIC,
    p_price NUMERIC
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_recv_amount NUMERIC;
    v_order spot_orders%ROWTYPE;
BEGIN
    IF p_pay_amount <= 0 OR p_price <= 0 THEN
        RAISE EXCEPTION 'Positive payAmount and price required';
    END IF;

    v_recv_amount := p_pay_amount / p_price;

    IF p_side = 'Buy' THEN
        PERFORM rpc_execute_swap(p_uid, p_pay_asset, p_symbol, p_pay_amount, v_recv_amount);
    END IF;

    INSERT INTO spot_orders (user_id, market_type, symbol, side, pay_asset, pay_amount, receive_amount, price)
    VALUES (p_uid, p_market_type, p_symbol, p_side, p_pay_asset, p_pay_amount, v_recv_amount, p_price)
    RETURNING * INTO v_order;

    RETURN to_jsonb(v_order);
END;
$$;

-- F. Atomic Luckybox Creation
CREATE OR REPLACE FUNCTION rpc_create_luckybox(
    p_uid BIGINT,
    p_asset VARCHAR,
    p_amount NUMERIC,
    p_claim_count INT DEFAULT 1
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_code VARCHAR(24);
    v_lb luckyboxes%ROWTYPE;
BEGIN
    IF p_amount <= 0 THEN
        RAISE EXCEPTION 'Positive amount required';
    END IF;

    v_code := 'LB-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

    PERFORM rpc_execute_transfer(
        p_uid,
        'luckybox:' || v_code,
        p_asset,
        p_amount,
        'lb-' || v_code
    );

    INSERT INTO luckyboxes (sender_id, asset_symbol, total_amount, remaining_amount, claim_count, code)
    VALUES (p_uid, p_asset, p_amount, p_amount, p_claim_count, v_code)
    RETURNING * INTO v_lb;

    RETURN to_jsonb(v_lb);
END;
$$;

-- G. Profile & Mini-App OAuth Update
CREATE OR REPLACE FUNCTION rpc_update_profile(
    p_uid BIGINT,
    p_local_currency VARCHAR DEFAULT NULL,
    p_language VARCHAR DEFAULT NULL,
    p_appearance VARCHAR DEFAULT NULL,
    p_haptic_enabled BOOLEAN DEFAULT NULL,
    p_app_id VARCHAR DEFAULT NULL,
    p_app_name VARCHAR DEFAULT NULL
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    UPDATE users
    SET
        local_currency = COALESCE(p_local_currency, local_currency),
        language = COALESCE(p_language, language),
        appearance = COALESCE(p_appearance, appearance),
        haptic_enabled = COALESCE(p_haptic_enabled, haptic_enabled)
    WHERE id = p_uid;

    IF p_app_id IS NOT NULL AND p_app_name IS NOT NULL THEN
        INSERT INTO miniapp_oauth_grants (user_id, app_id, app_name)
        VALUES (p_uid, p_app_id, p_app_name)
        ON CONFLICT (user_id, app_id)
        DO UPDATE SET app_name = EXCLUDED.app_name;
    END IF;

    RETURN jsonb_build_object('ok', true);
END;
$$;

-- H. Support Chat Message Create (supports up to 5 image attachments)
CREATE OR REPLACE FUNCTION rpc_create_support_message(
    p_uid BIGINT,
    p_body TEXT DEFAULT '',
    p_attachments JSONB DEFAULT '[]'::jsonb
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_body TEXT := btrim(COALESCE(p_body, ''));
    v_att JSONB := COALESCE(p_attachments, '[]'::jsonb);
    v_msg support_messages%ROWTYPE;
BEGIN
    IF jsonb_typeof(v_att) <> 'array' THEN
        RAISE EXCEPTION 'Attachments must be a JSON array';
    END IF;

    IF jsonb_array_length(v_att) > 5 THEN
        RAISE EXCEPTION 'Maximum 5 images allowed per message';
    END IF;

    IF v_body = '' AND jsonb_array_length(v_att) = 0 THEN
        RAISE EXCEPTION 'Message text or at least one image is required';
    END IF;

    INSERT INTO support_messages (user_id, sender_role, body, attachments)
    VALUES (p_uid, 'user', v_body, v_att)
    RETURNING * INTO v_msg;

    RETURN to_jsonb(v_msg);
END;
$$;

-- Enable RLS on all exposed public tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE wallet_balances ENABLE ROW LEVEL SECURITY;
ALTER TABLE ledger_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE perps_positions ENABLE ROW LEVEL SECURITY;
ALTER TABLE spot_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE luckyboxes ENABLE ROW LEVEL SECURITY;
ALTER TABLE address_book ENABLE ROW LEVEL SECURITY;
ALTER TABLE miniapp_oauth_grants ENABLE ROW LEVEL SECURITY;
ALTER TABLE fiat_receiving_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE coin_prices ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON TABLE coin_prices TO anon, authenticated;

-- Allow anon read access for client queries & Realtime subscriptions
DROP POLICY IF EXISTS "Allow anon read users" ON users;
CREATE POLICY "Allow anon read users" ON users FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "Allow anon read wallet_balances" ON wallet_balances;
CREATE POLICY "Allow anon read wallet_balances" ON wallet_balances FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "Allow anon read ledger_entries" ON ledger_entries;
CREATE POLICY "Allow anon read ledger_entries" ON ledger_entries FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "Allow anon read perps_positions" ON perps_positions;
CREATE POLICY "Allow anon read perps_positions" ON perps_positions FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "Allow anon read spot_orders" ON spot_orders;
CREATE POLICY "Allow anon read spot_orders" ON spot_orders FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "Allow anon read luckyboxes" ON luckyboxes;
CREATE POLICY "Allow anon read luckyboxes" ON luckyboxes FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "Allow anon read address_book" ON address_book;
CREATE POLICY "Allow anon read address_book" ON address_book FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "Allow anon read miniapp_oauth_grants" ON miniapp_oauth_grants;
CREATE POLICY "Allow anon read miniapp_oauth_grants" ON miniapp_oauth_grants FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "Allow anon read support_messages" ON support_messages;
CREATE POLICY "Allow anon read support_messages" ON support_messages FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "Allow read coin_prices" ON coin_prices;
CREATE POLICY "Allow read coin_prices" ON coin_prices FOR SELECT TO anon, authenticated USING (true);

-- Storage bucket & policies for support chat image attachments
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'support-attachments',
    'support-attachments',
    true,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/heic']
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Allow public read support attachments" ON storage.objects;
CREATE POLICY "Allow public read support attachments"
ON storage.objects FOR SELECT TO anon, authenticated
USING (bucket_id = 'support-attachments');

DROP POLICY IF EXISTS "Allow upload support attachments" ON storage.objects;
CREATE POLICY "Allow upload support attachments"
ON storage.objects FOR INSERT TO anon, authenticated
WITH CHECK (bucket_id = 'support-attachments');

-- Allow anon & authenticated to execute atomic SECURITY DEFINER RPCs (direct table writes remain blocked by RLS)
REVOKE ALL ON FUNCTION rpc_execute_transfer(BIGINT, TEXT, VARCHAR, NUMERIC, VARCHAR) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION rpc_execute_transfer(BIGINT, TEXT, VARCHAR, NUMERIC, VARCHAR) TO anon, authenticated, service_role;
ALTER FUNCTION rpc_execute_transfer(BIGINT, TEXT, VARCHAR, NUMERIC, VARCHAR) SET search_path = public;

REVOKE ALL ON FUNCTION rpc_execute_swap(BIGINT, VARCHAR, VARCHAR, NUMERIC, NUMERIC) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION rpc_execute_swap(BIGINT, VARCHAR, VARCHAR, NUMERIC, NUMERIC) TO anon, authenticated, service_role;
ALTER FUNCTION rpc_execute_swap(BIGINT, VARCHAR, VARCHAR, NUMERIC, NUMERIC) SET search_path = public;

REVOKE ALL ON FUNCTION rpc_credit_deposit(BIGINT, VARCHAR, NUMERIC, VARCHAR) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION rpc_credit_deposit(BIGINT, VARCHAR, NUMERIC, VARCHAR) TO anon, authenticated, service_role;
ALTER FUNCTION rpc_credit_deposit(BIGINT, VARCHAR, NUMERIC, VARCHAR) SET search_path = public;

REVOKE ALL ON FUNCTION rpc_place_perps_order(BIGINT, VARCHAR, VARCHAR, NUMERIC, INT, NUMERIC) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION rpc_place_perps_order(BIGINT, VARCHAR, VARCHAR, NUMERIC, INT, NUMERIC) TO anon, authenticated, service_role;
ALTER FUNCTION rpc_place_perps_order(BIGINT, VARCHAR, VARCHAR, NUMERIC, INT, NUMERIC) SET search_path = public;

REVOKE ALL ON FUNCTION rpc_place_spot_order(BIGINT, VARCHAR, VARCHAR, VARCHAR, VARCHAR, NUMERIC, NUMERIC) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION rpc_place_spot_order(BIGINT, VARCHAR, VARCHAR, VARCHAR, VARCHAR, NUMERIC, NUMERIC) TO anon, authenticated, service_role;
ALTER FUNCTION rpc_place_spot_order(BIGINT, VARCHAR, VARCHAR, VARCHAR, VARCHAR, NUMERIC, NUMERIC) SET search_path = public;

REVOKE ALL ON FUNCTION rpc_create_luckybox(BIGINT, VARCHAR, NUMERIC, INT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION rpc_create_luckybox(BIGINT, VARCHAR, NUMERIC, INT) TO anon, authenticated, service_role;
ALTER FUNCTION rpc_create_luckybox(BIGINT, VARCHAR, NUMERIC, INT) SET search_path = public;

REVOKE ALL ON FUNCTION rpc_update_profile(BIGINT, VARCHAR, VARCHAR, VARCHAR, BOOLEAN, VARCHAR, VARCHAR) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION rpc_update_profile(BIGINT, VARCHAR, VARCHAR, VARCHAR, BOOLEAN, VARCHAR, VARCHAR) TO anon, authenticated, service_role;
ALTER FUNCTION rpc_update_profile(BIGINT, VARCHAR, VARCHAR, VARCHAR, BOOLEAN, VARCHAR, VARCHAR) SET search_path = public;

REVOKE ALL ON FUNCTION rpc_create_support_message(BIGINT, TEXT, JSONB) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION rpc_create_support_message(BIGINT, TEXT, JSONB) TO anon, authenticated, service_role;
ALTER FUNCTION rpc_create_support_message(BIGINT, TEXT, JSONB) SET search_path = public;

-- Enable Supabase Realtime on live tables
DO $$
BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE wallet_balances;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE ledger_entries;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE perps_positions;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE support_messages;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE coin_prices;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
