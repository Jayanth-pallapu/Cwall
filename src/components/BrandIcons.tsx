import React, { useEffect, useRef, useState } from 'react';
import { Animated, Image, View, Text, StyleSheet } from 'react-native';
import Svg, {
  Path,
  Defs,
  LinearGradient as SvgLinearGradient,
  Stop,
  Circle,
  Rect,
  Polygon,
  G,
  ClipPath,
} from 'react-native-svg';
import { COLORS } from '../theme/tokens';
import { getCryptoIcon } from './CryptoIcons';

export const CwalletLogoBadge: React.FC<{ size?: number }> = ({ size = 84 }) => (
  <View
    style={[
      styles.logoBadge,
      {
        width: size,
        height: size,
        borderRadius: size / 2,
      },
    ]}
  >
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <ClipPath id="cwInnerClip">
          <Circle cx="50" cy="50" r="44.0" />
        </ClipPath>
        <SvgLinearGradient id="cwCGrad" gradientUnits="userSpaceOnUse" x1="8" y1="50" x2="94" y2="50">
          <Stop offset="0%" stopColor="#A8F268" />
          <Stop offset="30%" stopColor="#8DF382" />
          <Stop offset="65%" stopColor="#60F3A0" />
          <Stop offset="100%" stopColor="#2CE0A1" />
        </SvgLinearGradient>
        <SvgLinearGradient id="cwOGrad" x1="0%" y1="50%" x2="100%" y2="50%">
          <Stop offset="0%" stopColor="#45E5A6" />
          <Stop offset="100%" stopColor="#29D39B" />
        </SvgLinearGradient>
      </Defs>
      <G transform="translate(50, 50) scale(1.075) translate(-50, -50)">
        <Circle cx="50" cy="50" r="45.2" fill="#000000" />
        <G clipPath="url(#cwInnerClip)">
          <Path
            d="M 44.6 23.8 C 56.6 23.8 65.2 29.6 67.8 37.8 C 68.9 41.4 69.1 45.4 68.7 49.4 C 68.3 53.0 67.2 56.4 65.4 58.2 C 64.5 59.1 63.6 59.4 62.2 59.4 L 46.2 59.4 C 44.6 59.4 43.9 58.2 44.1 56.5 C 44.4 54.4 45.8 52.8 46.6 49.8 C 47.2 47.4 47.4 44.8 46.9 42.6 C 46.4 40.7 45.2 40.4 43.6 40.9 C 39.0 42.4 35.4 48.6 33.2 55.2 C 31.4 60.6 30.5 65.8 29.9 71.0 C 29.4 75.4 29.3 79.6 30.0 83.2 C 30.8 87.2 33.8 89.2 38.4 89.1 C 42.6 89.0 46.0 86.2 48.8 81.8 C 50.9 78.5 52.6 75.0 53.8 72.3 C 54.3 71.2 55.4 71.0 56.4 71.8 L 63.1 78.2 C 63.9 79.0 63.9 80.1 63.4 81.3 L 59.3 93.4 C 52.6 94.6 44.2 94.8 36.2 93.0 C 18.8 88.8 8.2 76.2 8.2 61.2 C 8.2 51.0 13.0 39.8 21.8 32.0 C 28.4 26.2 36.4 23.8 44.6 23.8 Z"
            fill="url(#cwCGrad)"
          />
          <Path
            fillRule="evenodd"
            d="M 85.9 40.3 L 95.5 40.3 L 95.5 59.7 L 85.9 59.7 C 80.5 59.7 76.5 55.5 76.5 50.0 C 76.5 44.5 80.5 40.3 85.9 40.3 Z M 84.85 46.45 A 3.55 3.55 0 1 0 84.85 53.55 A 3.55 3.55 0 1 0 84.85 46.45 Z"
            fill="url(#cwOGrad)"
          />
        </G>
        <Circle cx="50" cy="50" r="45.2" fill="none" stroke="#4D5054" strokeWidth="2.2" />
      </G>
    </Svg>
  </View>
);

/** Rounded-square Cwallet logo badge matching Splash (00:00.5) & Cwallet ID QR center (01:10.0) */
export const CwalletRoundedBadge: React.FC<{ size?: number }> = ({ size = 76 }) => (
  <View
    style={{
      width: size,
      height: size,
      borderRadius: Math.round(size * 0.24),
      overflow: 'hidden',
      backgroundColor: '#141619',
      shadowColor: '#000',
      shadowOpacity: 0.14,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 4 },
      elevation: 4,
    }}
  >
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <SvgLinearGradient id="cwSqGrad" gradientUnits="userSpaceOnUse" x1="8" y1="50" x2="96" y2="50">
          <Stop offset="0%" stopColor="#A8F268" />
          <Stop offset="45%" stopColor="#72F28D" />
          <Stop offset="100%" stopColor="#2CE0A1" />
        </SvgLinearGradient>
      </Defs>
      <Rect x="0" y="0" width="100" height="100" rx="24" fill="#141619" />
      <Path
        d="M 44.6 22.8 C 56.6 22.8 65.2 28.6 67.8 36.8 C 68.9 40.4 69.1 44.4 68.7 48.4 C 68.3 52.0 67.2 55.4 65.4 57.2 C 64.5 58.1 63.6 58.4 62.2 58.4 L 46.2 58.4 C 44.6 58.4 43.9 57.2 44.1 55.5 C 44.4 53.4 45.8 51.8 46.6 48.8 C 47.2 46.4 47.4 43.8 46.9 41.6 C 46.4 39.7 45.2 39.4 43.6 39.9 C 39.0 41.4 35.4 47.6 33.2 54.2 C 31.4 59.6 30.5 64.8 29.9 70.0 C 29.4 74.4 29.3 78.6 30.0 82.2 C 30.8 86.2 33.8 88.2 38.4 88.1 C 42.6 88.0 46.0 85.2 48.8 80.8 C 50.9 77.5 52.6 74.0 53.8 71.3 C 54.3 70.2 55.4 70.0 56.4 70.8 L 63.1 77.2 C 63.9 78.0 63.9 79.1 63.4 80.3 L 59.3 92.4 C 52.6 93.6 44.2 93.8 36.2 92.0 C 18.8 87.8 8.2 75.2 8.2 60.2 C 8.2 50.0 13.0 38.8 21.8 31.0 C 28.4 25.2 36.4 22.8 44.6 22.8 Z"
        fill="url(#cwSqGrad)"
      />
      <Path
        fillRule="evenodd"
        d="M 85.2 40.3 L 100 40.3 L 100 59.7 L 85.2 59.7 C 79.8 59.7 75.8 55.5 75.8 50.0 C 75.8 44.5 79.8 40.3 85.2 40.3 Z M 84.5 46.4 A 3.6 3.6 0 1 0 84.5 53.6 A 3.6 3.6 0 1 0 84.5 46.4 Z"
        fill="#36DEA0"
      />
    </Svg>
  </View>
);

/** Support Help black wallet 'cc' emblem (02:04.5) */
export const CcWalletBadge: React.FC<{ size?: number }> = ({ size = 28 }) => (
  <Svg width={size} height={size} viewBox="0 0 32 32">
    <Path d="M6 9 L23 5 L24 9 Z" fill="#111111" />
    <Rect x="4" y="9" width="24" height="19" rx="5" fill="#111111" />
    <Path
      d="M14.5 16.2c-.6-.6-1.4-.9-2.3-.9-1.8 0-3.1 1.4-3.1 3.2s1.3 3.2 3.1 3.2c.9 0 1.7-.3 2.3-.9M22.2 16.2c-.6-.6-1.4-.9-2.3-.9-1.8 0-3.1 1.4-3.1 3.2s1.3 3.2 3.1 3.2c.9 0 1.7-.3 2.3-.9"
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
  </Svg>
);

/** Animated 7D sparkline morphing upward from flat baseline on mount (00:01.0–00:01.25) */
export const Sparkline7D: React.FC<{ width?: number; height?: number }> = ({ width = 76, height = 28 }) => {
  const grow = useRef(new Animated.Value(0.08)).current;
  const fade = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(grow, {
        toValue: 1,
        damping: 14,
        stiffness: 130,
        useNativeDriver: true,
      }),
      Animated.timing(fade, {
        toValue: 1,
        duration: 320,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fade, grow]);

  const translateY = grow.interpolate({
    inputRange: [0, 1],
    outputRange: [height * 0.42, 0],
  });

  return (
    <Animated.View
      style={{
        width,
        height,
        opacity: fade,
        transform: [{ translateY }, { scaleY: grow }],
      }}
    >
      <Svg width={width} height={height} viewBox="0 0 76 28">
        <Path
          d="M2 23 L14 22 L24 19 L34 15 L44 11 L52 7 L62 12 L74 14"
          fill="none"
          stroke={COLORS.profitDark}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </Animated.View>
  );
};

/** Dual-candlestick icon for Trade bottom tab (01:20.6) */
export const TabCandlestickIcon: React.FC<{ focused: boolean; color: string; size?: number }> = ({
  focused,
  color,
  size = 22,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M7.5 3v3.5M7.5 16.5V21" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
    <Rect
      x="5"
      y="6.5"
      width="5"
      height="10"
      rx="1.4"
      fill={focused ? color : 'none'}
      stroke={color}
      strokeWidth="1.8"
    />
    <Path d="M16.5 4v4.5M16.5 17.5V21" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
    <Rect
      x="14"
      y="8.5"
      width="5"
      height="9"
      rx="1.4"
      fill={focused ? color : 'none'}
      stroke={color}
      strokeWidth="1.8"
    />
  </Svg>
);

/** 2x2 grid with rotated top-right diamond for Apps bottom tab (01:56.5) */
export const TabAppsDiamondIcon: React.FC<{ focused: boolean; color: string; size?: number }> = ({
  focused,
  color,
  size = 21,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Rect
      x="3.5"
      y="3.5"
      width="7"
      height="7"
      rx="1.8"
      fill={focused ? color : 'none'}
      stroke={color}
      strokeWidth="1.8"
    />
    <G transform="translate(17, 7) rotate(45) translate(-17, -7)">
      <Rect
        x="13.8"
        y="3.8"
        width="6.4"
        height="6.4"
        rx="1.5"
        fill={focused ? color : 'none'}
        stroke={color}
        strokeWidth="1.8"
      />
    </G>
    <Rect
      x="3.5"
      y="13.5"
      width="7"
      height="7"
      rx="1.8"
      fill={focused ? color : 'none'}
      stroke={color}
      strokeWidth="1.8"
    />
    <Rect
      x="13.5"
      y="13.5"
      width="7"
      height="7"
      rx="1.8"
      fill={focused ? color : 'none'}
      stroke={color}
      strokeWidth="1.8"
    />
  </Svg>
);

/** Duotone black + lime service grid icons matching WalletScreen (00:01.5) */
export const ServiceDuotoneIcon: React.FC<{ id: string; size?: number }> = ({ id, size = 24 }) => {
  const lime = '#9EE838';
  const dark = '#111111';
  switch (id) {
    case 'card':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Rect x="3" y="5" width="18" height="14" rx="3" fill="none" stroke={dark} strokeWidth="1.8" />
          <Path d="M3 9.5h18" stroke={dark} strokeWidth="1.8" />
          <Rect x="14" y="13" width="4.5" height="3" rx="1" fill={lime} />
        </Svg>
      );
    case 'savings':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx="12" cy="12" r="8.5" fill="none" stroke={dark} strokeWidth="1.8" />
          <Circle cx="16.5" cy="16.5" r="3.5" fill={lime} />
          <Path d="M9.5 14.5l5-5" stroke={dark} strokeWidth="1.8" strokeLinecap="round" />
          <Circle cx="9.5" cy="9.5" r="1.2" fill={dark} />
          <Circle cx="14.5" cy="14.5" r="1.2" fill={dark} />
        </Svg>
      );
    case 'referral':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx="10.5" cy="8" r="3.6" fill="none" stroke={dark} strokeWidth="1.8" />
          <Path d="M4.5 19c0-3.1 2.7-5.5 6-5.5s6 2.4 6 5.5" fill="none" stroke={dark} strokeWidth="1.8" strokeLinecap="round" />
          <Circle cx="18" cy="16.5" r="3.8" fill={lime} />
          <Path d="M18 14.7v3.6M16.2 16.5h3.6" stroke={dark} strokeWidth="1.6" strokeLinecap="round" />
        </Svg>
      );
    case 'luckybox':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Polygon points="12,3 20,7.5 12,12 4,7.5" fill="none" stroke={dark} strokeWidth="1.7" strokeLinejoin="round" />
          <Polygon points="4,7.5 12,12 12,21 4,16.5" fill="none" stroke={dark} strokeWidth="1.7" strokeLinejoin="round" />
          <Polygon points="20,7.5 12,12 12,21 20,16.5" fill={lime} stroke={dark} strokeWidth="1.7" strokeLinejoin="round" />
        </Svg>
      );
    case 'rewards':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Polygon points="12,3 19.5,7.3 19.5,16.7 12,21 4.5,16.7 4.5,7.3" fill="none" stroke={dark} strokeWidth="1.8" strokeLinejoin="round" />
          <Circle cx="12" cy="12" r="4" fill={lime} />
          <Path d="M12 9.5l.8 1.7 1.8.2-1.3 1.3.3 1.8-1.6-.9-1.6.9.3-1.8-1.3-1.3 1.8-.2z" fill={dark} />
        </Svg>
      );
    case 'topup':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Rect x="6" y="3" width="12" height="18" rx="2.6" fill="none" stroke={dark} strokeWidth="1.8" />
          <Polygon points="12.6,7.5 9.5,12.5 12.2,12.5 11.4,16.5 14.5,11.5 11.8,11.5" fill={lime} stroke={dark} strokeWidth="1" strokeLinejoin="round" />
        </Svg>
      );
    case 'giftcard':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Rect x="3.5" y="8.5" width="17" height="11.5" rx="2.2" fill="none" stroke={dark} strokeWidth="1.8" />
          <Rect x="12" y="8.5" width="8.5" height="11.5" rx="2" fill={lime} fillOpacity={0.65} />
          <Rect x="3.5" y="8.5" width="17" height="11.5" rx="2.2" fill="none" stroke={dark} strokeWidth="1.8" />
          <Path d="M12 8.5V20M3.5 13h17" stroke={dark} strokeWidth="1.7" />
          <Path d="M12 8.5C9.5 8.5 8 7 8 5.8S9.3 4 10.6 5.2L12 8.5zm0 0c2.5 0 4-1.5 4-2.7S14.7 4 13.4 5.2L12 8.5z" fill="none" stroke={dark} strokeWidth="1.6" />
        </Svg>
      );
    default:
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx="7.5" cy="7.5" r="3.2" fill="#111111" />
          <G transform="translate(16.5, 7.5) rotate(45) translate(-16.5, -7.5)">
            <Rect x="13.7" y="4.7" width="5.6" height="5.6" rx="1.4" fill="#84CC16" />
          </G>
          <Circle cx="7.5" cy="16.5" r="3.2" fill="#F59E0B" />
          <Circle cx="16.5" cy="16.5" r="3.2" fill="#0EA5E9" />
        </Svg>
      );
  }
};

export const WireframeEmptySphere: React.FC<{ size?: number }> = ({ size = 84 }) => (
  <Svg width={size} height={size} viewBox="0 0 84 84">
    <G transform="translate(8, 6)">
      <Rect
        x="14"
        y="6"
        width="48"
        height="58"
        rx="8"
        fill="#F9FAFB"
        stroke="#E5E7EB"
        strokeWidth="1.5"
        transform="rotate(-8 38 35)"
      />
      <Path
        d="M20 44 C20 22, 52 22, 52 44 C44 50, 28 50, 20 44 Z"
        fill="#FFFFFF"
        stroke="#D1D5DB"
        strokeWidth="1.2"
      />
      <Path d="M22 36 Q36 28 50 36" fill="none" stroke="#D1D5DB" strokeWidth="1" />
      <Path d="M20 42 Q36 35 52 42" fill="none" stroke="#D1D5DB" strokeWidth="1" />
      <Path d="M36 22 L36 48" fill="none" stroke="#D1D5DB" strokeWidth="1" />
      <Path d="M28 24 Q30 36 28 47" fill="none" stroke="#D1D5DB" strokeWidth="1" />
      <Path d="M44 24 Q42 36 44 47" fill="none" stroke="#D1D5DB" strokeWidth="1" />
      <Circle cx="36" cy="27" r="2" fill={COLORS.accentLimeBrand} />
      <Circle cx="28" cy="37" r="2" fill={COLORS.accentLimeBrand} />
      <Circle cx="45" cy="39" r="2" fill={COLORS.accentLimeBrand} />
    </G>
  </Svg>
);

export const CatInBoxIllustration: React.FC<{ size?: number }> = ({ size = 104 }) => (
  <Svg width={size} height={size} viewBox="0 0 110 110">
    <Path d="M22 92 Q55 100 88 92 Q55 86 22 92 Z" fill="#E5E7EB" />
    <Polygon points="28,46 55,34 82,46 55,58" fill="#D1D5DB" />
    <Circle cx="55" cy="40" r="13" fill="#18181B" />
    <Polygon points="43,34 45,22 52,30" fill="#18181B" />
    <Polygon points="67,34 65,22 58,30" fill="#18181B" />
    <Circle cx="50" cy="39" r="2.2" fill="#FFFFFF" />
    <Circle cx="60" cy="39" r="2.2" fill="#FFFFFF" />
    <Circle cx="50.5" cy="39" r="1" fill="#111111" />
    <Circle cx="59.5" cy="39" r="1" fill="#111111" />
    <Polygon points="28,46 55,58 55,88 28,76" fill="#F3F4F6" stroke="#E5E7EB" strokeWidth="1" />
    <Polygon points="82,46 55,58 55,88 82,76" fill="#E5E7EB" />
    <Polygon points="28,46 55,58 46,66 19,54" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1" />
    <Polygon points="82,46 55,58 64,66 91,54" fill="#F9FAFB" stroke="#E5E7EB" strokeWidth="1" />
    <Circle cx="47" cy="54" r="3" fill="#18181B" />
    <Circle cx="63" cy="54" r="3" fill="#18181B" />
  </Svg>
);

export const LuckyboxCubeGraphic: React.FC<{ size?: number }> = ({ size = 160 }) => (
  <Svg width={size} height={size} viewBox="0 0 180 180">
    <Polygon
      points="90,18 156,52 90,86 24,52"
      fill="#F9FAFB"
      stroke="#A3F746"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    <Polygon
      points="24,52 90,86 90,158 24,124"
      fill="#FFFFFF"
      stroke="#A3F746"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    <Polygon
      points="156,52 90,86 90,158 156,124"
      fill="#F3F4F6"
      stroke="#A3F746"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    <Polygon points="76,46 104,46 108,52 72,52" fill="#111111" />
    <Circle cx="122" cy="112" r="5" fill="#A3F746" />
  </Svg>
);

/** Tilted green-outlined clipboard illustration for Account statements empty state (02:31.7) */
export const StatementClipboardIllustration: React.FC<{ size?: number }> = ({ size = 96 }) => (
  <Svg width={size} height={size} viewBox="0 0 100 100">
    <G transform="translate(50, 50) rotate(-10) translate(-50, -50)">
      <Rect x="24" y="18" width="52" height="66" rx="10" fill="#ECFCCB" stroke="#84CC16" strokeWidth="2.5" />
      <Rect x="29" y="24" width="42" height="54" rx="6" fill="#FFFFFF" />
      <Rect x="38" y="12" width="24" height="10" rx="4" fill="#A3E635" stroke="#65A30D" strokeWidth="2" />
      <Path d="M36 38h22M36 48h28M36 58h18" stroke="#D1D5DB" strokeWidth="3" strokeLinecap="round" />
      <Circle cx="62" cy="62" r="7" fill="#BEF264" />
      <Path d="M59 62l2 2 4-4" fill="none" stroke="#3F6212" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </G>
  </Svg>
);

/** 3D Blue/Silver Shield for Security Center Enhanced Protection banner (02:24.5) */
export const EnhancedShieldIllustration: React.FC<{ size?: number }> = ({ size = 58 }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64">
    <Defs>
      <SvgLinearGradient id="shieldBlue" x1="12" y1="8" x2="52" y2="56" gradientUnits="userSpaceOnUse">
        <Stop offset="0%" stopColor="#93C5FD" />
        <Stop offset="50%" stopColor="#3B82F6" />
        <Stop offset="100%" stopColor="#1D4ED8" />
      </SvgLinearGradient>
    </Defs>
    <Path
      d="M32 6 L52 14 V30 C52 44 43 53 32 58 C21 53 12 44 12 30 V14 L32 6 Z"
      fill="url(#shieldBlue)"
      stroke="#BFDBFE"
      strokeWidth="2"
    />
    <Path
      d="M32 11 V53 C40.5 48.5 47 41 47 30 V17 L32 11 Z"
      fill="#60A5FA"
      fillOpacity={0.38}
    />
    <Path
      d="M24 31 L30 37 L41 25"
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="3.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

/** Dark rounded-square neon-lime gift icon for Bonus Details Mini-App (02:33.8) */
export const BonusGiftBadge: React.FC<{ size?: number }> = ({ size = 58 }) => (
  <View
    style={{
      width: size,
      height: size,
      borderRadius: Math.round(size * 0.26),
      backgroundColor: '#181A1F',
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    <Svg width={size * 0.62} height={size * 0.62} viewBox="0 0 36 36">
      <Rect x="5" y="14" width="26" height="17" rx="3.5" fill="#A3F746" />
      <Rect x="3.5" y="10" width="29" height="6" rx="2.5" fill="#C7F97E" />
      <Rect x="16" y="10" width="4" height="21" fill="#181A1F" />
      <Path
        d="M18 10 C13 10 10 7.5 10 5.5 C10 3.8 12.2 3 14.5 4.8 L18 10 Z M18 10 C23 10 26 7.5 26 5.5 C26 3.8 23.8 3 21.5 4.8 L18 10 Z"
        fill="none"
        stroke="#A3F746"
        strokeWidth="2.4"
      />
    </Svg>
  </View>
);

/** Crisp X (formerly Twitter) brand mark (02:20.0) */
export const XLogoIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 17,
  color = '#111111',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"
      fill={color}
    />
  </Svg>
);

export const TokenBadge: React.FC<{
  symbol: string;
  color: string;
  size?: number;
  label?: string;
}> = ({ symbol, color, size = 34, label }) => {
  const [remoteFailed, setRemoteFailed] = useState(false);
  const Icon = getCryptoIcon(symbol);

  useEffect(() => {
    setRemoteFailed(false);
  }, [symbol]);

  if (Icon) {
    return (
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          overflow: 'hidden',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon size={size} />
      </View>
    );
  }

  const normalized = symbol.trim().toLowerCase();
  if (normalized && !remoteFailed) {
    return (
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          overflow: 'hidden',
          backgroundColor: color,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Image
          source={{ uri: `https://assets.coincap.io/assets/icons/${normalized}@2x.png` }}
          style={{ width: size, height: size, borderRadius: size / 2 }}
          resizeMode="cover"
          onError={() => setRemoteFailed(true)}
        />
      </View>
    );
  }

  const txt = label ?? symbol.slice(0, 1).toUpperCase();
  return (
    <View
      style={[
        styles.tokenBadge,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        },
      ]}
    >
      <Text style={[styles.tokenBadgeText, { fontSize: size * 0.42 }]}>{txt}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  logoBadge: {
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.14,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  tokenBadge: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tokenBadgeText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
