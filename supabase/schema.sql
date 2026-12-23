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
