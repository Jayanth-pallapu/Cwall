# Product Requirements Document (PRD): Cwallet Mobile Application Clone

**Version:** 1.0  
**Reference Recording:** `screen-20261222-183107-1797944265796.mp4` (201s walkthrough, 720×1606, App v5.6.1 UI)  
**Target Platform:** Mobile (iOS & Android — React Native + Reanimated 3 / Skia, or Flutter)  
**Scope:** Complete UI/UX, micro-animations, screen-by-screen functional specs, and full backend architecture, database schema, and API specifications (excluding deployment/DevOps).

---

## 1. Executive Summary

This PRD defines the exact product, visual, motion, and backend specifications to build a pixel-accurate, animation-identical clone of the **Cwallet** mobile application shown in the reference screen recording.

Cwallet is a hybrid crypto super-app combining:
1. **Multi-chain Wallet & Payments** (Total Balance + 7D PnL sparkline, Pay/Send, On-chain & Cwallet ID Receive, Swap, Fiat Buy/Sell, Address Book).
2. **Unified Trading Terminal** (`Perps` with live L2 orderbook, `Swap` Market/Bulk, Tokenized `Stocks`, and `Memes`).
3. **Consumer FinTech & Earn** (`CozyCard` virtual/physical VISA, `Fixed USDT` APR savings, `Luckybox` crypto gifting, `Referral Center`, `Rewards Mall`, `Top-up`, `Gift card`).
4. **Social & Messaging Hub** (P2P encrypted/gated chat, `Cwallet Wealth Hub` community, categorized `Notifications`, and filterable `Transactions` ledger).
5. **Mini-App Ecosystem (`Apps`)** (OAuth-gated native/webview mini-apps with per-app spending limits, prediction games, and DApp discovery).
6. **Account, Security & Multi-Profile Management (`Me`)** (Standard/Advanced security center, passkeys, payment PIN, withdrawal whitelist, anti-phishing code, multi-account switcher, local currency & i18n).

---

## 2. Design System & Visual Tokens

### 2.1 Color Palette

| Token Name | Hex / Value | Usage |
| :--- | :--- | :--- |
| `bg.primary` | `#FFFFFF` | Primary screen & bottom-sheet backgrounds |
| `bg.secondary` | `#F7F8F9` / `#F5F6F7` | Grouped cards, service grid container, input pills, quick-action circles |
| `bg.tertiary` | `#EFEFF1` | Segmented control track, disabled buttons, skeleton placeholders |
| `bg.hero.me` | `#1C2018` | Dark olive-charcoal header on `Me` tab |
| `bg.hero.balance` | `#4A1018` → `#2B080D` | Dark maroon gradient with subtle grid overlay on `Balance` detail |
| `bg.dark.card` | `#141414` / `#1A1A1A` | Primary dark CTA pills (`Send Luckybox`, `Authorize and Open`, `Apply a card`), CozyCard surfaces, `App Access` status card |
| `accent.lime` | `#B8F16E` / `#C7F284` | `Pay/Send` circular button, `Refer & Earn` button, `Join` banner pill, active selection rings |
| `accent.lime.brand` | `#9EE838` → `#4ADE80` | `Cwallet` splash logo gradient, active `Swap`/`Memes` underline |
| `text.primary` | `#111111` | Headings, primary amounts, active tab labels |
| `text.secondary` | `#6B7280` | Subtitles, timestamps, inactive bottom-nav labels |
| `text.muted` | `#9CA3AF` | Decimal part of hero balance (`.43`), placeholder text, disabled button text |
| `semantic.profit` | `#22C55E` / `#16A34A` | `+4.34%` 24h badges, `Buy (long)` button, bid prices, `+PnL` |
| `semantic.loss` | `#EF4444` / `#DC2626` | `-5.12%` 24h badges, `Sell (short)` button, ask prices, `Log out` / `Delete` |
| `border.focus` | `#84CC16` | Focused input card border (e.g., `Swap` Pay card) |
| `backdrop.modal` | `rgba(0, 0, 0, 0.45)` | Dimmed overlay behind bottom sheets |

### 2.2 Typography & Number Formatting
- **Font Family:** Clean geometric sans-serif (`Inter` / `SF Pro Display` / `Plus Jakarta Sans` for headings; tabular numerals `font-variant-numeric: tabular-nums` on all prices, orderbooks, and balances).
- **Split-Weight Hero Balance:** Integer part (`$1`) rendered in `36px Bold #111111`; decimal part (`.43`) rendered in `24px SemiBold #9CA3AF` baseline-aligned.
- **Section Headers:** `18px–20px Bold #111111`.
- **List Titles / Subtitles:** `15px Medium #111111` / `12px–13px Regular #6B7280`.

### 2.3 Radii, Elevation & Iconography
- **Cards & Containers:** `16px`–`20px` border radius (`#F7F8F9` flat surface, no heavy drop shadows).
- **Pills & CTAs:** `9999px` full pill radius (`height: 48px–52px` for primary CTAs).
- **Bottom Sheets:** `24px` top-left/top-right radius with a centered `36px × 4px` `#D1D5DB` drag handle.
- **Empty States & Illustrations:**
  - *Trading empty state:* Minimalist 3D wireframe dome/sphere on a tilted card with lime accent nodes (`No open positions`, `No stocks yet`, `No memes yet`).
  - *Social/Transaction empty state:* Cute black cat peeking out of a white/grey cardboard box (`You haven't sent a Luckybox`, `There is no Transactions`).
  - *Referral steps:* Monochrome isometric 3D vector illustrations with lime step badges (`1`, `2`, `3`).

---

## 3. Motion, Transitions & Micro-Animations Specification

Every transition in Cwallet follows crisp, spring-damped mobile physics (`60fps`–`120fps`):

| Interaction | Animation Specification |
| :--- | :--- |
| **App Launch / Splash** | Static off-white `#FFFFFF` canvas with centered `88px` circular `#1A1A1A` badge containing the lime-mint `C` mark. After `~1.5s`, `Cwallet` wordmark + `SECURE • SIMPLE • FAST` fades in at bottom (`250ms ease-out`), followed by cross-fade (`300ms`) into `Wallet` home. |
| **Horizontal Stack Push/Pop** | Cupertino/iOS-style horizontal slide (`translateX: 100% → 0%`) with subtle `25%` parallax shift and slight dim on the underlying screen (`300ms cubic-bezier(0.22, 1, 0.36, 1)`). Supports edge-swipe back gesture. |
| **Bottom Sheet Modal** | Backdrop fades `0 → 0.45` while sheet translates `translateY: 100% → 0%` with spring damping (`damping: 26, stiffness: 280`). Drag-to-dismiss tracks finger velocity. |
| **Bottom Tab Bar Switch** | Instant view swap (`0ms` or `120ms` cross-fade) with icon fill transition (outline → solid `#111111`) and label color shift. |
| **Market / Sub-Tab Indicator** | Sliding horizontal underline (`Perps | Swap | Stocks | Memes`) or sliding pill (`Market | Bulk`, `Buy | Sell`, `Orders | Positions | Balance`) animated via `sharedLayout` / `translateX` (`200ms ease-out`). |
| **Swap Direction Flip (`⇅`)** | `180deg` Z-axis rotation on the circular swap button (`220ms spring`) while `Pay` and `Receive` asset pills cross-fade/swap. |
| **30s Quote Countdown Ring** | SVG circular stroke-dashoffset depleting smoothly over `30s`, resetting with a pulse when a new quote arrives. |
| **Me Tab Sticky Header** | As user scrolls down `Me`, the dark olive `#1C2018` hero collapses/slides up and the white `Preferences` sheet pins cleanly beneath the `Me` top bar. |
| **Skeleton Shimmers** | Rounded `#EFEFF1` placeholder bars with left-to-right linear gradient shimmer (`1.2s infinite`) during async loads (`Receive`, `New Listings`, `Account`, `Buy/Sell payment`). |
| **Loading Spinners** | Two variants: (1) Segmented lime-green ring spinner (`Bonus Details`, `Referral`), (2) Minimalist monochrome arc spinner (`Rewards Mall`, `Security Center` auth). |
| **Press Feedback** | Subtle `#E5E7EB` row highlight on tap + optional system haptic feedback (controlled by `Me > Preferences > Haptic feedback` toggle). |

---

## 4. Screen-by-Screen Functional & UI Specification

### 4.1 Persistent Bottom Navigation Bar (5 Tabs)
- **Height:** `56px` + safe-area bottom inset, `#FFFFFF` background, `1px solid #F3F4F6` top border.
- **Tabs (Left → Right):**
  1. **Wallet** (wallet icon)
  2. **Trade** (candlestick chart icon)
  3. **Messages** (speech bubble icon)
  4. **Apps** (4-diamond/grid icon)
  5. **Me** (user profile icon)

---

### 4.2 Tab 1: Wallet (Home) & Sub-Flows

#### A. Wallet Home
1. **Top Header:** `Cwallet` bold wordmark (left); Scan/Card icon + History/Clock-list icon (right).
2. **Hero Balance Block:**
   - Label `Total Balance` + Eye icon (toggles `****` privacy mask).
   - Amount `$1.43 >` (tapping opens **Balance Detail**).
   - Right-aligned `7D` green sparkline SVG.
   - Sub-row: `Total assets $1.43` · `7D PnL +$0.01` (green).
3. **4 Primary Quick Actions:**
   - `Pay/Send` (`#B8F16E` lime circle, upload/arrow-up-circle icon)
   - `Receive` (`#F5F6F7` circle, download/arrow-down-tray icon)
   - `Swap` (`#F5F6F7` circle, bidirectional arrows icon)
   - `Buy/Sell` (`#F5F6F7` circle, bank/temple icon)
4. **2×4 Service Grid (`#F7F8F9` rounded card):**
   - Row 1: `Card`, `Savings`, `Referral`, `Luckybox`
   - Row 2: `Rewards Mall`, `Top-up`, `Gift card`, `All` (4-color quad-dot icon)
5. **Market Watchlist Section:**
   - Tabs: `Swap` | `Perps` | `Memes` | `Stocks`
   - Table header: `Name` (left), `Price` (right-aligned), `24h %` (far right).
   - Rows (5 visible + `View more >` + mini token avatar stack):
     - *Swap:* `WLD`, `PENDLE`, `ALGO`, `BCH`, `ASTER`
     - *Perps:* `BTC`, `SOL`, `HYPE`, `ETH`, `XAU`
     - *Memes:* `neet`, `GRIFFAIN`, `jellyjelly`, `CARDS`, `MET`
     - *Stocks:* `MSFTx`, `METAx`, `SPYx`, `QQQx`, `GOOGLx`
   - Right badge: solid `#22C55E` (positive) or `#EF4444` (negative) rounded pill (`6px` radius).
6. **Scrollable Discovery Feed (below watchlist):**
   - **`Today, for you`:** Polymarket-style binary prediction card (`POLITICS · 2027-01-01`, `Yes · $5` green pill / `No · $5` red pill, `Polymarket · snapshot`).
   - **`COZYCARD · USD · virtual`:** Dark green VISA card graphic, *"Your next subscription, paid with crypto."*, `Apply for card` (black pill) + `Fees & limits` (grey pill).
   - **`Fixed USDT · 360d`:** `+8.0% APR` badge, `Est. profit at maturity +100.00 USDT`, `Example investment 1,000 USDT`, `Lock-up period 360 days`, `Invest $100` (black pill) + `View` (grey pill).

#### B. Balance Detail (`← Balance`)
- **Header:** Dark maroon `#4A1018` gradient with faint grid lines, back arrow, `Balance`, history icon.
- **Hero:** `Total balance · USD` + eye icon, `$1.43`, `-$0 (-0.190%) · 24h`.
- **White Overlapping Sheet (`24px` top radius):**
  - 4 actions: `Receive`, `Send`, `Swap`, `Buy`.
  - `Your crypto` + `View all >`.
  - Asset rows: Token icon, Symbol + unit price, USD value + token balance, 24h % delta (`USDT`, `DOGE`, `SOL`, `ETH`, `BNB`, `TRX`).

#### C. Pay / Send (`← Send`)
- Pill input: `Address, UID, email, phone or f...` with inline Contacts book icon and QR Scanner icon.
- Sub-tabs: `Recent` | `Address book` | `Friends` | `Whitelist`.
- `Recent recipients` grouped card.

#### D. Receive (`← Receive`)
- Segmented pill toggle: `On-chain` (active black) | `Cwallet ID`.
- `Search coins` input bar.
- `Quick access` + `All coins` link: Horizontal coin chips (`USDT`, `BTC`, `ETH`, `USDC`, `SOL`) with lime active border ring.
- `Choose a network for [COIN]` + `Tap a network to see your address.`
- Network list: `TRON (TRC20)`, `Optimism`, `Ethereum (ERC20)`, `Arbitrum One`, `AVAX-C`, `opBNB`, `BNB Smart Chain`.

#### E. Buy / Sell (Fiat On/Off-Ramp)
- Top bar: `←`, `Buy | Sell` pill toggle, headset support icon, history icon.
- `You pay` row with fiat currency pill (`INR ⌄`) and large tabular `0.00`.
- `You receive` row (skeleton while fetching quote).
- `Updating...` linear progress indicator.
- `Select payment method` CTA pill + custom numeric keypad (`1–9`, `.`, `0`, `⌫`).

#### F. CozyCard (`← CozyCard`)
- `VISA | Mastercard` trust badges.
- Stacked 3D metallic card preview (`COZY USD Premium`, `COZY Infinity`, `COZY USD Pro`).
- White card: `Cozy Card` — *"Spend assets directly, anywhere."*, 3 feature rows (`Pay anywhere`, `Top-Up Fee Savings`, `Rewards Mall`), merchant logo marquee (`X`, `Facebook`, `YouTube`, `TikTok`, `Notion`, etc.), `Apply a card` black CTA.

#### G. Referral Center (`← Referral Center`)
- Top-right refresh & target/rules icons.
- Headline: `Invite Friends to Earn` / `80% Trading Commissions` (lime green).
- `My Invite & Earn` card: 3-column stats (`1 Invited`, `0 Verified`, `0 Deposited`) + refresh note.
- Full-width lime `Refer & Earn` CTA.
- 3-step horizontal graphic: `1 Invite Friends`, `2 Invite Trade`, `3 Get Rebates`.
- `My Referral` list + bottom sub-tabs (`Referrals | Mission | Rewards`).

#### H. Luckybox (`←` + `(i)`)
- Title: `Send a Luckybox` — *"Send crypto with a personal touch."*
- 3D isometric white/lime-edged cube graphic (`FEELING LUCKY TODAY?`, `Cwallet`, `Surprise!`).
- Dual CTAs: `Claim Box` (outline pill) + `Send Luckybox` (black pill).
- `Sent | Claimed` tabs + cat-in-box empty state (`You haven't sent a Luckybox`).
- Tapping `(i)` opens `Luckybox—Send crypto to friends` bottom sheet with carousel & `Luckybox Features` (`Fast and Secure`, `Multiple Claim Options`, `Customizable Content`).

#### I. All Services (`← All services` + `Manage`)
- `Search service` input bar.
- Categorized icon grids:
  - `On homepage 7/7`: Card, Savings, Referral, Luckybox, Rewards Mall, Top-up, Gift card
  - `Money`: Pay, Receive, Request, Swap, Buy/sell, Card, Bulk payment
  - `Spend`: Top-up, Gift card, Tip box, Luckybox, Airdrop
  - `Earn`: Savings, Launchpool, Loan, Auto-buy, Activities, Rewards Mall
  - `Trade`: Perps, Memes, Stocks
  - `More`: Referral, Bot, Help Center, Learn, Community, Address book, Blog

#### J. Mini-App OAuth Consent Sheet (Reusable)
- Triggered by `Top-up`, `Gift card`, or first-time `Apps` launch.
- Header: App icon + `Open [App Name]` + `Made by CozyWallet`.
- Scope card:
  - `See your Cwallet ID and email` (*No new account needed*)
  - `Pay for orders` (*Charged from your balance when you order*)
- Actions: `Authorize and Open` (black pill), `Not now` (text button), footer `One-time setup · Revoke in Me > App access`.

---

### 4.3 Tab 2: Trade

Top navigation bar: `Perps | Swap | Stocks | Memes` + Search magnifying glass.

1. **Perps:**
   - Pair selector: `BTCUSDT ⌄`, mini chart icon, candlestick icon, `...` menu.
   - `Funding / Countdown`: `0.0100% / 03:01:48`.
   - **Left Column (Orderbook):** 7 red Ask rows (`Price (USDT)` / `Amount (USDT)`), bold mid-price (`45,224.6` / `45,229.5 +0.37%`), 7 green Bid rows, tick size dropdown (`0.1 ⌄`) + layout icon.
   - **Right Column (Order Ticket):** `Cross ⌄` + `1x ⌄` pills, `Market | Limit` toggle, `Amount` input with `USDT ⌄` unit, 5-node percentage slider, `Available 0.00 USDT (+)`, `TP/SL` & `Reduce only` checkboxes, `Max to buy / Margin req.` + green `Buy (long)` pill, `Max to sell / Margin req.` + red `Sell (short)` pill.
   - **Bottom Panel:** `Orders | Positions | Balance` + history icon, wireframe sphere empty state (`No open positions`).
2. **Swap:**
   - `Market | Bulk` pill toggle.
   - `Pay` card (green focus border): `0.00`, `USDT ⌄` pill, `10% / 25% / 50% / Max` chips, `0.98 (+)` balance.
   - Overlapping circular `⇅` button.
   - `Receive` card: `0.00`, `SOL ⌄` pill.
   - Quote bar: `1 USDT = 0.01737944 SOL` + 30s ring + settings icon.
   - CTA: `Enter amount` (disabled grey → active black).
3. **Stocks:**
   - Pair header (`NVDAx $134.68 -6.46%`) + chart/candlestick/`...` icons.
   - Full-width `Buy | Sell` black pill toggle.
   - `You pay` card (`USDC ⌄`, `10%/25%/50%/Max`), `Est. receive 0 NVDAx`, `Enter amount` CTA, `Orders | Positions` (`No stocks yet`).
4. **Memes:**
   - Identical layout to Stocks, tailored for meme tokens (`PUMPFUN $0.00256 -5.12%`, `USDT ⌄` pay, `No memes yet`).

---

### 4.4 Tab 3: Messages & Notifications

1. **Messages Home:**
   - Header: User avatar (left); Luckybox/gift, Add-contact, `+` icons (right).
   - Dismissible banner: `Cwallet Wealth Hub Official` — *"Cwallet's official community. Weekly bo..."* + lime `Join` pill + `×`.
   - Pinned `Notifications` row (blue bell icon, preview `Login from new IP`, date `12-01`).
   - Direct message threads with masked emails (`j***@gmail.com`, `a***@gmail.com`, etc.) and dates.
2. **1-on-1 Chat (`← a***@gmail.com`):**
   - Sub-header: `ID: 80929587`, `This user is not your friend`, dual buttons `Add Contact` (grey) | `Block User` (soft red).
   - Bottom input: `Wait for a reply to send message.` (disabled until recipient replies or accepts).
3. **Notifications Hub (`← Notifications` + mark-read icon):**
   - 7 categories with colored rounded-square icons:
     - `Announcement` (Blue megaphone)
     - `Campaign` (Green rocket)
     - `Trade` (Pink bar-chart)
     - `Transactions` (Teal swap-arrows)
     - `New Listings` (Orange coin)
     - `Account` (Lime user)
     - `Settings` (Grey gear)
4. **Transactions Detail (`← Transactions`):**
   - Filter pills: `Transfer` (black active) | `Buy/Sell` | `CozyCard` | `Finances`.
   - Rows: Green down-arrow `Receive` / Orange up-arrow `Send` with exact amount & `Succeeded` status + date (`07-31`), or cat-in-box empty state (`There is no Transactions`).

---

### 4.5 Tab 4: Apps

- Header: `Apps` (`22px Bold`).
- Hero Carousel Banner: Full-width rounded card (`Predict Avengers vs Spider-Man` — *"Who's taking the 2026 box office crown?"*) with blue `Open` pill.
- `Popular and notable` list (icon, title, 1–2 line description, grey `Open` pill):
  - `1001x`, `Market Battle`, `Predict`, `Spread Rush`, `Tap Grid`, `Trend Trade`.
- `Explore and earn` list:
  - `DappRadar`, `Kaito`.
- **In-App Mini-App / WebView Container:**
  - Floating top-right capsule (`...` | `(o)` close/minimize) + floating edge `<` back handle (`Bonus Details`, `Rewards Mall`).

---

### 4.6 Tab 5: Me & Settings

1. **Me Home:**
   - Dark olive `#1C2018` hero: Headset & Settings gear icons (top-right), circular avatar, `UID: 37368829` + copy icon, `Grimreaper`, `Verified` badge + QR icon.
   - `Cwallet Unlock VIP` dark card (`Fee discounts`, `Rewards`, `VIP support`).
   - White rounded sheet:
     - 5 quick-action circles: `Security center`, `App access`, `Address book`, `Account statement`, `My bonus`.
     - `Invite friends` card.
     - `Preferences` card: `Local currency` (`USD >`), `Language` (`English >`), `Appearance` (`System >`), `Push notifications`, `Email preferences`, `Haptic feedback` (switch), `About Cwallet` (`5.6.1 >`).
2. **Security Center (`← Security Center`):**
   - Dark `Standard Protection` banner (`Verify your primary email.`).
   - `Authentication`: `Email` (`Set up now`), `Phone number` (`+91 ***630`), `Login password`, `Passkey` (`Set up now`), `Payment PIN`, `Authenticator` (`Set up now`).
   - `Advanced security`: `Withdrawal whitelist`, `Anti-phishing code`, `Device Management`, `App lock`.
3. **App Access (`← App Access`):**
   - Dark card: `No limits set` — *"You will be asked to set up spending limit when visiting an app for the first time."*
4. **Address Book (`← Address book`):**
   - `2 saved addresses`, `Search Label, network, or address`, `Type ⌄` & `Network ⌄` filters, `Common addresses` list (`Jaysandy · Standard · USDT · BEP20`, `Bybit (mahi) · Standard · USDT · BEP20`).
5. **Local Currency & Language Sheets:**
   - Searchable bottom sheet with circular country flags (`USD`, `EUR`, `JPY`, `GBP`, `SGD`, `HKD`, `CNY`, `KRW`, `AUD`, `CAD`, `IDR`, `PHP`, `VND`, `THB`, `BRL`, `AED`, `ARS`, `AZN`, `BDT`) and `(Current)` lime badge.
   - Language sheet (`English`, `简体中文`, `繁體中文`, `日本語`, `한국인`, `Español`).
6. **Profile and Settings (`← Profile and Settings`):**
   - `Profile`: `Profile picture`, `Nickname` (`Grimreaper`).
   - `Payments`: `Buy/Sell payment` → Currency picker (`IDR`, `BRL`, `PHP`, `PEN`, `MXN`, `EGP`, `TZS`, `COP`, `PKR`, `CLP`, `BDT`) + `Receiving accounts` (`CashPay`, `TodayPay`).
   - `Linked accounts`: `Telegram` (`Connect now`), `X` (`Connect now`).
   - `Account`: `Switch account`, `Delete account`, `Log out` (red).
7. **Account Management (`← Account Management`):**
   - `CURRENT ACCOUNT` (`Grimreaper 37368829`, `Log out >`), `OTHER ACCOUNTS` (`mah***@gmail.com`, `Switch to >`), `Add Another Account`.

---

## 5. Backend Architecture (Without Deployment)

### 5.1 Recommended Tech Stack
- **API Gateway / BFF:** Node.js (NestJS / Fastify) or Go (Fiber/gRPC-Gateway) handling JWT + Passkey/WebAuthn auth, rate limiting, and request idempotency.
- **Core Ledger & Custody Service:** Go or Rust with **PostgreSQL** (serializable transactions for double-entry accounting) + **MPC/HSM key signer** for on-chain sweeps and withdrawals.
- **Trading & Quote Engine:**
  - *Perps:* Matching/risk engine or external LP/exchange liquidity adapter (e.g., Hyperliquid/Binance/Bybit perp routing) + **Redis** for L2 orderbook snapshots and **WebSockets** for sub-100ms tick streaming.
  - *Swap:* Aggregator router (1inch/0x/Jupiter/ParaSwap) with `30s` TTL quote caching in Redis.
- **Real-Time & Notifications:** WebSocket gateway (Socket.IO / native WS) + **Kafka/NATS** event bus for trade fills, deposit confirmations, P2P chat, and push notifications (FCM/APNs).
- **Analytics & Time-Series:** **TimescaleDB** (or ClickHouse) for 7D portfolio sparklines, 24h price deltas, and OHLCV candles.

### 5.2 Core Database Schema (PostgreSQL)

```sql
-- 1. Users & Multi-Account Identity
CREATE TABLE users (
    id              BIGINT PRIMARY KEY, -- 8-digit UID (e.g. 37368829)
    nickname        VARCHAR(32) NOT NULL,
    avatar_url      TEXT,
    email           VARCHAR(255) UNIQUE,
    email_verified  BOOLEAN DEFAULT FALSE,
    phone           VARCHAR(32) UNIQUE,
    kyc_status      VARCHAR(20) DEFAULT 'verified', -- unverified, pending, verified
    vip_tier        INT DEFAULT 0,
    local_currency  VARCHAR(10) DEFAULT 'USD',
    language        VARCHAR(10) DEFAULT 'en',
    appearance      VARCHAR(10) DEFAULT 'system',
    haptic_enabled  BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Security Center & Auth Factors
CREATE TABLE user_security (
    user_id               BIGINT PRIMARY KEY REFERENCES users(id),
    password_hash         TEXT,
    payment_pin_hash      TEXT,
    totp_secret_enc       TEXT,
    passkey_credentials   JSONB DEFAULT '[]',
    withdrawal_whitelist  BOOLEAN DEFAULT FALSE,
    anti_phishing_code    VARCHAR(32),
    app_lock_enabled      BOOLEAN DEFAULT FALSE,
    protection_level      VARCHAR(20) DEFAULT 'standard'
);

-- 3. Double-Entry Asset Balances
CREATE TABLE wallet_balances (
    user_id         BIGINT REFERENCES users(id),
    asset_symbol    VARCHAR(16) NOT NULL, -- USDT, BTC, SOL, DOGE, etc.
    available       NUMERIC(36, 18) NOT NULL DEFAULT 0 CHECK (available >= 0),
    locked          NUMERIC(36, 18) NOT NULL DEFAULT 0 CHECK (locked >= 0),
    updated_at      TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (user_id, asset_symbol)
);

CREATE TABLE ledger_entries (
    id              UUID PRIMARY KEY,
    user_id         BIGINT REFERENCES users(id),
    asset_symbol    VARCHAR(16) NOT NULL,
    delta_available NUMERIC(36, 18) NOT NULL,
    delta_locked    NUMERIC(36, 18) NOT NULL,
    category        VARCHAR(24) NOT NULL, -- transfer, buy_sell, swap, perps, cozycard, finance, luckybox, miniapp
    ref_id          UUID NOT NULL,
    status          VARCHAR(16) NOT NULL, -- pending, succeeded, failed
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- 4. On-Chain Deposit Addresses & Address Book
CREATE TABLE deposit_addresses (
    id              UUID PRIMARY KEY,
    user_id         BIGINT REFERENCES users(id),
    network         VARCHAR(32) NOT NULL, -- TRC20, ERC20, BEP20, SOL, ARB, OP, AVAX-C, opBNB
    address         VARCHAR(128) NOT NULL,
    UNIQUE (user_id, network)
);

CREATE TABLE address_book (
    id              UUID PRIMARY KEY,
    user_id         BIGINT REFERENCES users(id),
    label           VARCHAR(64) NOT NULL,
    address_type    VARCHAR(16) DEFAULT 'Standard',
    asset_symbol    VARCHAR(16) NOT NULL,
    network         VARCHAR(32) NOT NULL,
    address         VARCHAR(128) NOT NULL,
    is_whitelisted  BOOLEAN DEFAULT FALSE,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Swap Quotes & Perps Positions
CREATE TABLE swap_quotes (
    id              UUID PRIMARY KEY,
    user_id         BIGINT REFERENCES users(id),
    pay_asset       VARCHAR(16) NOT NULL,
    receive_asset   VARCHAR(16) NOT NULL,
    pay_amount      NUMERIC(36, 18) NOT NULL,
    receive_amount  NUMERIC(36, 18) NOT NULL,
    rate            NUMERIC(36, 18) NOT NULL,
    expires_at      TIMESTAMPTZ NOT NULL,
    executed        BOOLEAN DEFAULT FALSE
);

CREATE TABLE perps_positions (
    id              UUID PRIMARY KEY,
    user_id         BIGINT REFERENCES users(id),
    symbol          VARCHAR(24) NOT NULL, -- BTCUSDT
    side            VARCHAR(8) NOT NULL,  -- long, short
    margin_mode     VARCHAR(10) DEFAULT 'cross',
    leverage        INT DEFAULT 1,
    size            NUMERIC(36, 18) NOT NULL,
    entry_price     NUMERIC(36, 18) NOT NULL,
    margin_used     NUMERIC(36, 18) NOT NULL,
    tp_price        NUMERIC(36, 18),
    sl_price        NUMERIC(36, 18),
    status          VARCHAR(16) DEFAULT 'open',
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Luckybox, Referrals, Savings & CozyCard
CREATE TABLE luckyboxes (
    id              UUID PRIMARY KEY,
    sender_id       BIGINT REFERENCES users(id),
    asset_symbol    VARCHAR(16) NOT NULL,
    total_amount    NUMERIC(36, 18) NOT NULL,
    claim_count     INT NOT NULL,
    claim_mode      VARCHAR(16) DEFAULT 'random', -- random, equal
    message         VARCHAR(140),
    code            VARCHAR(16) UNIQUE NOT NULL,
    expires_at      TIMESTAMPTZ NOT NULL,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE referrals (
    referrer_id     BIGINT REFERENCES users(id),
    referee_id      BIGINT PRIMARY KEY REFERENCES users(id),
    status          VARCHAR(16) DEFAULT 'invited', -- invited, verified, deposited
    commission_rate NUMERIC(5, 2) DEFAULT 80.00,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE fixed_savings_positions (
    id              UUID PRIMARY KEY,
    user_id         BIGINT REFERENCES users(id),
    asset_symbol    VARCHAR(16) NOT NULL,
    principal       NUMERIC(36, 18) NOT NULL,
    apr             NUMERIC(5, 2) NOT NULL, -- e.g. 8.00
    lock_days       INT NOT NULL,           -- e.g. 360
    maturity_at     TIMESTAMPTZ NOT NULL,
    status          VARCHAR(16) DEFAULT 'active'
);

-- 7. Messages, Notifications & Mini-App OAuth
CREATE TABLE chat_threads (
    id              UUID PRIMARY KEY,
    user_a          BIGINT REFERENCES users(id),
    user_b          BIGINT REFERENCES users(id),
    is_friend       BOOLEAN DEFAULT FALSE,
    blocked_by      BIGINT,
    last_message_at TIMESTAMPTZ
);

CREATE TABLE notifications (
    id              UUID PRIMARY KEY,
    user_id         BIGINT REFERENCES users(id),
    category        VARCHAR(24) NOT NULL, -- announcement, campaign, trade, transactions, new_listings, account
    title           TEXT NOT NULL,
    body            TEXT NOT NULL,
    is_read         BOOLEAN DEFAULT FALSE,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE miniapp_oauth_grants (
    id              UUID PRIMARY KEY,
    user_id         BIGINT REFERENCES users(id),
    app_id          VARCHAR(64) NOT NULL, -- topup, giftcard, 1001x, predict, etc.
    scopes          TEXT[] NOT NULL,
    spending_limit  NUMERIC(36, 18), -- NULL = no limit set
    revoked_at      TIMESTAMPTZ,
    UNIQUE (user_id, app_id)
);

-- 8. Fiat Buy/Sell Receiving Accounts
CREATE TABLE fiat_receiving_accounts (
    id              UUID PRIMARY KEY,
    user_id         BIGINT REFERENCES users(id),
    currency        VARCHAR(10) NOT NULL, -- IDR, INR, BRL, etc.
    provider        VARCHAR(32) NOT NULL, -- CashPay, TodayPay
    account_details JSONB NOT NULL,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);
```

---

### 5.3 Core REST & WebSocket API Contracts

#### Authentication & Multi-Account
- `POST /v1/auth/login` — Email/Phone + Password or Passkey (`WebAuthn`), returns `{ accessToken, refreshToken, user }`.
- `POST /v1/auth/switch-account` — Exchanges device-bound multi-account token for target `uid`.
- `POST /v1/security/payment-pin/verify` — Verifies 6-digit Payment PIN before sensitive transfers/withdrawals.

#### Wallet, Balance & Transfers
- `GET /v1/wallet/summary?currency=USD` — Returns `totalBalance`, `totalAssets`, `pnl7d`, `sparkline7d[]`, and `pnl24h`.
- `GET /v1/wallet/assets` — Returns `Your crypto` list with balances, live prices, and 24h %.
- `GET /v1/wallet/receive/address?coin=USDT&network=TRC20` — Returns or lazily derives deterministic deposit address.
- `POST /v1/wallet/send` — Validates Payment PIN, whitelist rules, and executes atomic internal Cwallet ID transfer or queues on-chain withdrawal (`Idempotency-Key` header required).

#### Trade (`Perps`, `Swap`, `Stocks`, `Memes`)
- `GET /v1/markets?category=swap|perps|memes|stocks` — Watchlist prices & 24h % changes.
- `POST /v1/swap/quote` — Returns `{ quoteId, rate, receiveAmount, expiresAt }` (`30s` TTL).
- `POST /v1/swap/execute` — Atomically executes locked quote.
- `POST /v1/perps/orders` — Places `market` or `limit` order (`symbol`, `side`, `leverage`, `marginMode`, `amount`, `tp`, `sl`, `reduceOnly`).
- `GET /v1/perps/positions` & `GET /v1/perps/orders` — Active positions, open orders, margin balance.
- `POST /v1/spot/orders` — Places `Buy` / `Sell` order for tokenized `Stocks` (`NVDAx`) or `Memes` (`PUMPFUN`).
- **WebSocket `wss://api.../v1/ws`:**
  - Subscribe `orderbook.BTCUSDT.0.1` → streams L2 asks/bids & mid-price.
  - Subscribe `ticker.all` → streams 24h % badges on Home watchlist.

#### Fiat Buy/Sell & Payment Accounts
- `GET /v1/fiat/quote?side=buy&fiat=INR&asset=USDT&amount=1000` — Live ramp quote & supported payment methods.
- `GET /v1/fiat/receiving-accounts?currency=IDR` & `POST /v1/fiat/receiving-accounts` — Manage `CashPay` / `TodayPay` accounts.

#### FinTech Services (`CozyCard`, `Savings`, `Luckybox`, `Referral`)
- `GET /v1/card/tiers` & `POST /v1/card/apply` — CozyCard tiers & issuance.
- `GET /v1/savings/products` & `POST /v1/savings/subscribe` — Fixed USDT 360d 8.0% APR subscription.
- `POST /v1/luckybox/create` & `POST /v1/luckybox/claim` — Create/claim crypto gift boxes.
- `GET /v1/referral/summary` — Returns `invited`, `verified`, `deposited`, referral link, and commission ledger.

#### Messages, Notifications & Apps
- `GET /v1/messages/threads` & `POST /v1/messages/threads/:id/send` — Enforces `is_friend` / reply-gate rule.
- `GET /v1/notifications/summary` & `GET /v1/notifications?category=transactions&filter=transfer` — Category counts & transaction feed.
- `GET /v1/apps/catalog` — Featured banner, `Popular and notable`, `Explore and earn`.
- `POST /v1/apps/:appId/authorize` & `PATCH /v1/me/app-access/:appId` — OAuth grant & spending limit management.

#### Me & Preferences
- `PATCH /v1/me/preferences` — Updates `localCurrency`, `language`, `appearance`, `hapticEnabled`.
- `GET /v1/me/address-book` & `POST /v1/me/address-book` — Saved addresses with `type` & `network` filters.

---

## 6. Critical Backend Invariants & Security Rules
1. **Atomic Double-Entry Ledger:** Every balance mutation MUST insert balanced `ledger_entries` and update `wallet_balances` inside a single `SERIALIZABLE` DB transaction; `available >= 0` and `locked >= 0` are enforced at the DB constraint level.
2. **Idempotency:** All `send`, `swap/execute`, `perps/orders`, `luckybox/claim`, and `miniapp` payment endpoints require an `Idempotency-Key` UUID cached in Redis for 24h.
3. **Anti-Spam Chat Gate:** A non-friend recipient cannot receive follow-up messages until they reply or accept `Add Contact`.
4. **Mini-App Spending Limits:** Every mini-app charge checks `miniapp_oauth_grants.revoked_at IS NULL` and cumulative spend against `spending_limit` before debiting `wallet_balances`.
