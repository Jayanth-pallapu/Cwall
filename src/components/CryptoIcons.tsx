import React from 'react';
import Svg, {
  Circle,
  Defs,
  G,
  LinearGradient,
  Path,
  Polygon,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';

export type CryptoIconComponent = React.FC<{ size?: number }>;

const BtcIcon: CryptoIconComponent = ({ size = 34 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <Circle cx="32" cy="32" r="32" fill="#F7931A" />
    <G transform="translate(32, 32) rotate(14) translate(-32, -32)">
      <Path
        d="M36.5 29.2c2.8-.8 4.4-2.7 4.4-5.7 0-3.8-2.9-6.1-7.8-6.4v-5.3h-3.4v5.2h-2.8v-5.2h-3.4v5.2h-6.6v3.7h2.5c1.4 0 1.9.7 1.9 1.7v18.7c0 1-.5 1.7-1.9 1.7h-2.5l-.6 4h6.6v5.4h3.4v-5.3h2.8v5.3h3.4v-5.4c5.8-.3 9.7-2.6 9.7-7.7 0-3.8-2.1-6.2-5.7-7.2zM26.9 21h4.9c2.8 0 4.5 1.1 4.5 3.3 0 2.3-1.7 3.4-4.5 3.4h-4.9V21zm5.7 17.6h-5.7v-7.5h5.7c3.2 0 5.1 1.2 5.1 3.7 0 2.6-1.9 3.8-5.1 3.8z"
        fill="#FFFFFF"
      />
    </G>
  </Svg>
);

const EthIcon: CryptoIconComponent = ({ size = 34 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <Circle cx="32" cy="32" r="32" fill="#627EEA" />
    <Polygon points="32,11 32,26.6 45,32.5" fill="#FFFFFF" fillOpacity={0.62} />
    <Polygon points="32,11 19,32.5 32,26.6" fill="#FFFFFF" />
    <Polygon points="32,42.2 32,53 45,35" fill="#FFFFFF" fillOpacity={0.62} />
    <Polygon points="32,53 32,42.2 19,35" fill="#FFFFFF" />
    <Polygon points="32,39.7 45,32.5 32,26.6" fill="#FFFFFF" fillOpacity={0.28} />
    <Polygon points="19,32.5 32,39.7 32,26.6" fill="#FFFFFF" fillOpacity={0.62} />
  </Svg>
);

const UsdtIcon: CryptoIconComponent = ({ size = 34 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <Circle cx="32" cy="32" r="32" fill="#26A17B" />
    <Path
      d="M35.9 34.4c-.2 0-1.4.1-3.9.1-2 0-3.4-.1-3.9-.1-7.7-.3-13.4-1.7-13.4-3.3 0-1.6 5.7-2.9 13.4-3.3v5.3c.5 0 2 .1 4 .1 2.4 0 3.6-.1 3.8-.1v-5.3c7.6.3 13.3 1.7 13.3 3.3 0 1.6-5.7 2.9-13.3 3.3zm0-7.1v-4.7h10.8v-7.2H17.3v7.2h10.8v4.7c-8.7.4-15.2 2.1-15.2 4.2 0 2.1 6.5 3.8 15.2 4.2v15.1h7.8V35.7c8.6-.4 15.1-2.1 15.1-4.2 0-2.1-6.5-3.8-15.1-4.2z"
      fill="#FFFFFF"
    />
  </Svg>
);

const UsdcIcon: CryptoIconComponent = ({ size = 34 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <Circle cx="32" cy="32" r="32" fill="#2775CA" />
    <Path
      d="M39.5 37.8c0-4.2-2.5-5.6-7.6-6.2-3.6-.5-4.3-1.5-4.3-3.1 0-1.7 1.2-2.8 3.6-2.8 2.2 0 3.4.8 4 2.6.1.3.4.5.8.5h1.9c.5 0 .8-.4.7-.9-.6-2.8-2.6-4.8-5.6-5.3v-3.1c0-.5-.4-.9-.9-.9h-1.8c-.5 0-.9.4-.9.9v3c-3.7.5-6.1 2.9-6.1 6.1 0 4 2.4 5.5 7.5 6.1 3.4.6 4.4 1.3 4.4 3.2 0 1.9-1.6 3.2-3.9 3.2-3.1 0-4.1-1.3-4.5-3.1-.1-.4-.4-.6-.8-.6h-2c-.5 0-.9.4-.8.9.5 3.2 2.5 5.4 6.3 6v3.1c0 .5.4.9.9.9h1.8c.5 0 .9-.4.9-.9v-3c3.9-.6 6.4-3.1 6.4-6.4z"
      fill="#FFFFFF"
    />
    <Path
      d="M25.6 50.8C17.4 47.9 12 40.6 12 32c0-8.6 5.4-15.9 13.6-18.8.4-.1.7-.6.5-1.1l-.5-1.5c-.2-.5-.7-.7-1.2-.6C14.7 13.3 8.4 21.9 8.4 32s6.3 18.7 16 22c.5.2 1-.1 1.2-.6l.5-1.5c.2-.5-.1-1-.5-1.1zm13.3-37.6c8.2 2.9 13.6 10.2 13.6 18.8 0 8.6-5.4 15.9-13.6 18.8-.4.1-.7.6-.5 1.1l.5 1.5c.2.5.7.7 1.2.6 9.7-3.3 16-11.9 16-22s-6.3-18.7-16-22c-.5-.2-1 .1-1.2.6l-.5 1.5c-.2.5.1 1 .5 1.1z"
      fill="#FFFFFF"
    />
  </Svg>
);

const SolIcon: CryptoIconComponent = ({ size = 34 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <Defs>
      <LinearGradient id="solGrad" x1="14" y1="48" x2="50" y2="16" gradientUnits="userSpaceOnUse">
        <Stop offset="0%" stopColor="#9945FF" />
        <Stop offset="50%" stopColor="#43B4CA" />
        <Stop offset="100%" stopColor="#14F195" />
      </LinearGradient>
    </Defs>
    <Circle cx="32" cy="32" r="32" fill="#111111" />
    <Path
      d="M19.8 41.2c.3-.3.7-.5 1.2-.5h28c.8 0 1.2.9.6 1.5l-5.4 5.4c-.3.3-.7.5-1.2.5H15c-.8 0-1.2-.9-.6-1.5l5.4-5.4z"
      fill="url(#solGrad)"
    />
    <Path
      d="M19.8 16.4c.3-.3.7-.5 1.2-.5h28c.8 0 1.2.9.6 1.5l-5.4 5.4c-.3.3-.7.5-1.2.5H15c-.8 0-1.2-.9-.6-1.5l5.4-5.4z"
      fill="url(#solGrad)"
    />
    <Path
      d="M44.2 28.8c-.3-.3-.7-.5-1.2-.5H15c-.8 0-1.2.9-.6 1.5l5.4 5.4c.3.3.7.5 1.2.5h28c.8 0 1.2-.9.6-1.5l-5.4-5.4z"
      fill="url(#solGrad)"
    />
  </Svg>
);

const BnbIcon: CryptoIconComponent = ({ size = 34 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <Circle cx="32" cy="32" r="32" fill="#F3BA2F" />
    <Path
      d="M24.2 28.8L32 21l7.8 7.8 4.5-4.5L32 12 19.7 24.3l4.5 4.5zm-7.7-1.3L12 32l4.5 4.5L21 32l-4.5-4.5zm7.7 7.7L19.7 39.7 32 52l12.3-12.3-4.5-4.5L32 43l-7.8-7.8zm23.3-7.7L43 32l4.5 4.5L52 32l-4.5-4.5z"
      fill="#FFFFFF"
    />
    <Polygon points="32,27.4 36.6,32 32,36.6 27.4,32" fill="#FFFFFF" />
  </Svg>
);

const OpBnbIcon: CryptoIconComponent = ({ size = 34 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <Circle cx="32" cy="32" r="32" fill="#181A20" />
    <Path
      d="M24.2 28.8L32 21l7.8 7.8 4.5-4.5L32 12 19.7 24.3l4.5 4.5zm-7.7-1.3L12 32l4.5 4.5L21 32l-4.5-4.5zm7.7 7.7L19.7 39.7 32 52l12.3-12.3-4.5-4.5L32 43l-7.8-7.8zm23.3-7.7L43 32l4.5 4.5L52 32l-4.5-4.5z"
      fill="#F3BA2F"
    />
    <Polygon points="32,27.4 36.6,32 32,36.6 27.4,32" fill="#F3BA2F" />
  </Svg>
);

const TrxIcon: CryptoIconComponent = ({ size = 34 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <Circle cx="32" cy="32" r="32" fill="#EF0027" />
    <Path
      d="M16 17.5l33.4 5.9-18.3 25.6L16 17.5zm4.6 3.5l10.2 21.1 3.7-15.6-13.9-5.5zm16.6 6.2l-3.4 14.3 11.4-16-8 1.7zm-.9-2.5l8.4-1.8-21.3-3.8 12.9 5.6z"
      fill="#FFFFFF"
    />
  </Svg>
);

const DogeIcon: CryptoIconComponent = ({ size = 34 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <Circle cx="32" cy="32" r="32" fill="#C2A633" />
    <Path
      d="M20.5 16.5h12.2c9.9 0 16.3 6.2 16.3 15.5S42.6 47.5 32.7 47.5H20.5V34.6h-5.2v-5.2h5.2V16.5zm7.2 6.2v6.7h8.2v5.2h-8.2v6.7h4.6c5.8 0 9.4-3.7 9.4-9.3s-3.6-9.3-9.4-9.3h-4.6z"
      fill="#FFFFFF"
    />
  </Svg>
);

const BchIcon: CryptoIconComponent = ({ size = 34 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <Circle cx="32" cy="32" r="32" fill="#0AC18E" />
    <G transform="translate(32, 32) rotate(-14) translate(-32, -32)">
      <Path
        d="M36.5 29.2c2.8-.8 4.4-2.7 4.4-5.7 0-3.8-2.9-6.1-7.8-6.4v-5.3h-3.4v5.2h-2.8v-5.2h-3.4v5.2h-6.6v3.7h2.5c1.4 0 1.9.7 1.9 1.7v18.7c0 1-.5 1.7-1.9 1.7h-2.5l-.6 4h6.6v5.4h3.4v-5.3h2.8v5.3h3.4v-5.4c5.8-.3 9.7-2.6 9.7-7.7 0-3.8-2.1-6.2-5.7-7.2zM26.9 21h4.9c2.8 0 4.5 1.1 4.5 3.3 0 2.3-1.7 3.4-4.5 3.4h-4.9V21zm5.7 17.6h-5.7v-7.5h5.7c3.2 0 5.1 1.2 5.1 3.7 0 2.6-1.9 3.8-5.1 3.8z"
        fill="#FFFFFF"
      />
    </G>
  </Svg>
);

const AlgoIcon: CryptoIconComponent = ({ size = 34 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <Circle cx="32" cy="32" r="32" fill="#111111" />
    <Path
      d="M46.6 46.5h-5.4l-3.6-13.2-7.6 13.2h-6l11.6-20.1-1.9-7-15.6 27.1h-6L31.4 13.5h5.2l2.3 8.5h5.5l-3.6 6.2 5.8 18.3z"
      fill="#FFFFFF"
    />
  </Svg>
);

const WldIcon: CryptoIconComponent = ({ size = 34 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <Circle cx="32" cy="32" r="32" fill="#111111" />
    <Circle cx="32" cy="32" r="18" fill="none" stroke="#FFFFFF" strokeWidth="4.2" />
    <Path d="M14.5 32h35" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
    <Path
      d="M32 23.8c-4.5 0-8.2 3.7-8.2 8.2s3.7 8.2 8.2 8.2"
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="4"
      strokeLinecap="round"
    />
    <Path d="M32 23.8h15.5M32 40.2h15.5" stroke="#FFFFFF" strokeWidth="3.8" strokeLinecap="round" />
  </Svg>
);

const PendleIcon: CryptoIconComponent = ({ size = 34 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <Circle cx="32" cy="32" r="32" fill="#162C5A" />
    <Path d="M37.5 14v18.6a8.8 8.8 0 1 1-4.8-1.4V14h4.8z" fill="#76B7FF" />
    <Circle cx="28.7" cy="40" r="8.2" fill="#FFFFFF" />
    <Path d="M32 14a18 18 0 1 1-18 18" fill="none" stroke="#FFFFFF" strokeWidth="3.6" strokeLinecap="round" />
  </Svg>
);

const HypeIcon: CryptoIconComponent = ({ size = 34 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <Circle cx="32" cy="32" r="32" fill="#072723" />
    <Path
      d="M49.5 31.8c0 6.8-3.8 11.4-8.6 11.4-3.7 0-5.4-2.5-7.4-5.4-.9-1.4-1.8-2.4-2.9-2.4-1.6 0-2.6 1.8-3.5 3.6-1.3 2.5-2.8 4.2-5.7 4.2-4.2 0-7.4-4.2-7.4-10.8 0-6.5 3.3-11.2 7.5-11.2 2.9 0 4.4 1.9 5.7 4.2.9 1.7 1.9 3.4 3.4 3.4 1.2 0 2.1-1 3-2.5 1.9-3 3.6-5.5 7.3-5.5 4.9 0 8.6 4.4 8.6 11z"
      fill="#97FCE4"
    />
  </Svg>
);

/** SPYx red badge with white bar emblem (01:22.0) */
const SpyxIcon: CryptoIconComponent = ({ size = 34 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <Circle cx="32" cy="32" r="32" fill="#DC2626" />
    <Rect x="14" y="18" width="36" height="28" rx="4" fill="#991B1B" />
    <Rect x="14" y="25" width="36" height="14" fill="#FFFFFF" />
  </Svg>
);

/** PUMPFUN tilted green-and-white 3D capsule pill icon (01:22.5) */
const PumpfunIcon: CryptoIconComponent = ({ size = 34 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <G transform="translate(32, 32) rotate(-42) translate(-32, -32)">
      <Rect x="18" y="8" width="28" height="48" rx="14" fill="#FFFFFF" stroke="#064E3B" strokeWidth="3.2" />
      <Path
        d="M18 32 L46 32 L46 42 A14 14 0 0 1 18 42 Z"
        fill="#34D399"
        stroke="#064E3B"
        strokeWidth="3.2"
      />
      <Path d="M24 16 L24 26" stroke="#D1FAE5" strokeWidth="3" strokeLinecap="round" />
    </G>
  </Svg>
);

const BaseIcon: CryptoIconComponent = ({ size = 34 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <Circle cx="32" cy="32" r="32" fill="#0052FF" />
    <Path
      d="M32 14a18 18 0 1 0 17.8 20.6H32v-5.2h17.8A18 18 0 0 0 32 14z"
      fill="#FFFFFF"
    />
  </Svg>
);

const ArbIcon: CryptoIconComponent = ({ size = 34 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <Circle cx="32" cy="32" r="32" fill="#213147" />
    <Polygon points="32,10 51,21 51,43 32,54 13,43 13,21" fill="#28A0F0" />
    <Path d="M29 21L19 42h6l10-21h-6zm9 0L28 42h6l10-21h-6z" fill="#FFFFFF" />
  </Svg>
);

const OpIcon: CryptoIconComponent = ({ size = 34 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <Circle cx="32" cy="32" r="32" fill="#FF0420" />
    <Circle cx="23" cy="32" r="7.5" fill="none" stroke="#FFFFFF" strokeWidth="4.2" />
    <Path d="M36 40V24h7.5a5.2 5.2 0 0 1 0 10.4H36" fill="none" stroke="#FFFFFF" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

const AvaxIcon: CryptoIconComponent = ({ size = 34 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <Circle cx="32" cy="32" r="32" fill="#E84142" />
    <Path d="M32 15L15 45h10l7-12.5L39 45h10L32 15z" fill="#FFFFFF" />
  </Svg>
);

const ScrollIcon: CryptoIconComponent = ({ size = 34 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <Circle cx="32" cy="32" r="32" fill="#FFEEDA" />
    <Rect x="21" y="20" width="22" height="24" rx="4" fill="#F59E0B" opacity={0.25} />
    <Path d="M23 22h18v20H23z" stroke="#78350F" strokeWidth="3.5" fill="none" />
    <Path d="M27 29h10M27 35h10" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
  </Svg>
);

const LineaIcon: CryptoIconComponent = ({ size = 34 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <Circle cx="32" cy="32" r="32" fill="#121212" />
    <Path d="M23 20v24h18" fill="none" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
    <Circle cx="41" cy="20" r="4" fill="#FFFFFF" />
  </Svg>
);

const AsterIcon: CryptoIconComponent = ({ size = 34 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <Defs>
      <LinearGradient id="asterG" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0%" stopColor="#FBBF24" />
        <Stop offset="100%" stopColor="#D97706" />
      </LinearGradient>
    </Defs>
    <Circle cx="32" cy="32" r="32" fill="url(#asterG)" />
    <Polygon points="32,12 37.5,26.5 52,32 37.5,37.5 32,52 26.5,37.5 12,32 26.5,26.5" fill="#111111" />
    <Circle cx="32" cy="32" r="4.5" fill="#FBBF24" />
  </Svg>
);

const XauIcon: CryptoIconComponent = ({ size = 34 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <Defs>
      <LinearGradient id="xauG" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0%" stopColor="#FCD34D" />
        <Stop offset="100%" stopColor="#B45309" />
      </LinearGradient>
    </Defs>
    <Circle cx="32" cy="32" r="32" fill="url(#xauG)" />
    <Polygon points="21,40 26,24 38,24 43,40" fill="#FEF3C7" stroke="#92400E" strokeWidth="1.5" />
    <SvgText x="32" y="36" fill="#78350F" fontSize="11" fontWeight="800" textAnchor="middle">
      Au
    </SvgText>
  </Svg>
);

const NeetIcon: CryptoIconComponent = ({ size = 34 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <Circle cx="32" cy="32" r="32" fill="#1F2937" />
    <Path d="M21 43V21l22 22V21" fill="none" stroke="#34D399" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

const GriffainIcon: CryptoIconComponent = ({ size = 34 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <Circle cx="32" cy="32" r="32" fill="#0F172A" />
    <Path d="M43 24a14 14 0 1 0 1 16v-8H32" fill="none" stroke="#F8FAFC" strokeWidth="5.2" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

const JellyJellyIcon: CryptoIconComponent = ({ size = 34 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <Defs>
      <LinearGradient id="jellyG" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0%" stopColor="#A78BFA" />
        <Stop offset="100%" stopColor="#6D28D9" />
      </LinearGradient>
    </Defs>
    <Circle cx="32" cy="32" r="32" fill="url(#jellyG)" />
    <Path d="M20 33c0-8 5.4-14 12-14s12 6 12 14H20z" fill="#F5F3FF" />
    <Path d="M23 36c1 5-1 7 0 10M29 36c-1 5 1 7 0 10M35 36c1 5-1 7 0 10M41 36c-1 5 1 7 0 10" fill="none" stroke="#F5F3FF" strokeWidth="2.8" strokeLinecap="round" />
  </Svg>
);

const CardsIcon: CryptoIconComponent = ({ size = 34 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <Circle cx="32" cy="32" r="32" fill="#DC2626" />
    <Rect x="18" y="19" width="20" height="27" rx="3.5" fill="#FEE2E2" transform="rotate(-10 28 32)" />
    <Rect x="26" y="18" width="20" height="27" rx="3.5" fill="#FFFFFF" stroke="#B91C1C" strokeWidth="1.5" transform="rotate(8 36 31)" />
    <Polygon points="36,25 40,31.5 36,38 32,31.5" fill="#DC2626" transform="rotate(8 36 31)" />
  </Svg>
);

const MsftxIcon: CryptoIconComponent = ({ size = 34 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <Circle cx="32" cy="32" r="32" fill="#0F172A" />
    <Rect x="19" y="19" width="12" height="12" rx="1.5" fill="#F25022" />
    <Rect x="33" y="19" width="12" height="12" rx="1.5" fill="#7FBA00" />
    <Rect x="19" y="33" width="12" height="12" rx="1.5" fill="#00A4EF" />
    <Rect x="33" y="33" width="12" height="12" rx="1.5" fill="#FFB900" />
  </Svg>
);

const MetaxIcon: CryptoIconComponent = ({ size = 34 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <Circle cx="32" cy="32" r="32" fill="#1D4ED8" />
    <Path
      d="M17 34c0-7 4-11 7.5-11 4.2 0 6.5 4.2 7.5 6.8 1-2.6 3.3-6.8 7.5-6.8C43 23 47 27 47 34s-3.5 9-6.8 9c-3.8 0-6-4-8.2-8.2-2.2 4.2-4.4 8.2-8.2 8.2-3.3 0-6.8-2-6.8-9z"
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="4.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const QqqxIcon: CryptoIconComponent = ({ size = 34 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <Circle cx="32" cy="32" r="32" fill="#991B1B" />
    <Circle cx="31" cy="30" r="12" fill="none" stroke="#FFFFFF" strokeWidth="4.8" />
    <Path d="M37 37l8 8" stroke="#FFFFFF" strokeWidth="4.8" strokeLinecap="round" />
  </Svg>
);

const GooglxIcon: CryptoIconComponent = ({ size = 34 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <Circle cx="32" cy="32" r="32" fill="#FFFFFF" />
    <Path d="M46 32.5c0-1-.1-2-.3-2.9H32v5.8h7.9c-.4 1.9-1.4 3.5-3 4.6v3.8h4.8c2.8-2.6 4.3-6.4 4.3-11.3z" fill="#4285F4" />
    <Path d="M32 47c4 0 7.3-1.3 9.7-3.5l-4.8-3.8c-1.3.9-3 1.4-4.9 1.4-3.8 0-7-2.6-8.1-6H19v3.9C21.4 43.9 26.3 47 32 47z" fill="#34A853" />
    <Path d="M23.9 35.1c-.3-.9-.5-2-.5-3.1s.2-2.2.5-3.1V25H19c-1 2-1.6 4.4-1.6 7s.6 5 1.6 7l4.9-3.9z" fill="#FBBC05" />
    <Path d="M32 22.9c2.2 0 4.1.8 5.7 2.2l4.2-4.2C39.3 18.5 36 17 32 17c-5.7 0-10.6 3.1-13 7.9l4.9 3.9c1.1-3.4 4.3-5.9 8.1-5.9z" fill="#EA4335" />
  </Svg>
);

const NvdaxIcon: CryptoIconComponent = ({ size = 34 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <Circle cx="32" cy="32" r="32" fill="#76B900" />
    <Path
      d="M16 32c4-8 10-12 16-12 7 0 12 4 16 12-4 8-10 12-16 12-7 0-12-4-16-12z"
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="3.8"
      strokeLinejoin="round"
    />
    <Circle cx="32" cy="32" r="5.5" fill="#FFFFFF" />
  </Svg>
);

export const CRYPTO_ICON_MAP: Record<string, CryptoIconComponent> = {
  BTC: BtcIcon,
  ETH: EthIcon,
  ERC20: EthIcon,
  USDT: UsdtIcon,
  USDC: UsdcIcon,
  SOL: SolIcon,
  BNB: BnbIcon,
  BEP20: BnbIcon,
  BSC: BnbIcon,
  OPBNB: OpBnbIcon,
  TRX: TrxIcon,
  TRC20: TrxIcon,
  DOGE: DogeIcon,
  BCH: BchIcon,
  ALGO: AlgoIcon,
  WLD: WldIcon,
  PENDLE: PendleIcon,
  HYPE: HypeIcon,
  ASTER: AsterIcon,
  XAU: XauIcon,
  NEET: NeetIcon,
  GRIFFAIN: GriffainIcon,
  JELLYJELLY: JellyJellyIcon,
  CARDS: CardsIcon,
  SPYX: SpyxIcon,
  MSFTX: MsftxIcon,
  METAX: MetaxIcon,
  QQQX: QqqxIcon,
  GOOGLX: GooglxIcon,
  NVDAX: NvdaxIcon,
  PUMPFUN: PumpfunIcon,
  BASE: BaseIcon,
  ARB: ArbIcon,
  OP: OpIcon,
  AVAX: AvaxIcon,
  SCROLL: ScrollIcon,
  LINEA: LineaIcon,
};

export function getCryptoIcon(symbol: string): CryptoIconComponent | undefined {
  const key = symbol.trim().toUpperCase();
  return CRYPTO_ICON_MAP[key];
}
