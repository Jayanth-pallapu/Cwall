import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path, Defs, LinearGradient as SvgLinearGradient, Stop, Circle, Rect, Polygon, G, ClipPath } from 'react-native-svg';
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

export const Sparkline7D: React.FC<{ width?: number; height?: number }> = ({ width = 76, height = 28 }) => (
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
);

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
    {/* Shadow */}
    <Path d="M22 92 Q55 100 88 92 Q55 86 22 92 Z" fill="#E5E7EB" />
    {/* Box back & cat */}
    <Polygon points="28,46 55,34 82,46 55,58" fill="#D1D5DB" />
    {/* Cat head */}
    <Circle cx="55" cy="40" r="13" fill="#18181B" />
    {/* Cat ears */}
    <Polygon points="43,34 45,22 52,30" fill="#18181B" />
    <Polygon points="67,34 65,22 58,30" fill="#18181B" />
    {/* Cat eyes */}
    <Circle cx="50" cy="39" r="2.2" fill="#FFFFFF" />
    <Circle cx="60" cy="39" r="2.2" fill="#FFFFFF" />
    <Circle cx="50.5" cy="39" r="1" fill="#111111" />
    <Circle cx="59.5" cy="39" r="1" fill="#111111" />
    {/* Box front */}
    <Polygon points="28,46 55,58 55,88 28,76" fill="#F3F4F6" stroke="#E5E7EB" strokeWidth="1" />
    <Polygon points="82,46 55,58 55,88 82,76" fill="#E5E7EB" />
    {/* Box flaps */}
    <Polygon points="28,46 55,58 46,66 19,54" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1" />
    <Polygon points="82,46 55,58 64,66 91,54" fill="#F9FAFB" stroke="#E5E7EB" strokeWidth="1" />
    {/* Paws */}
    <Circle cx="47" cy="54" r="3" fill="#18181B" />
    <Circle cx="63" cy="54" r="3" fill="#18181B" />
  </Svg>
);

export const LuckyboxCubeGraphic: React.FC<{ size?: number }> = ({ size = 160 }) => (
  <Svg width={size} height={size} viewBox="0 0 180 180">
    {/* Isometric Cube */}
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
    {/* Ribbon / Label accents */}
    <Polygon points="76,46 104,46 108,52 72,52" fill="#111111" />
    <Circle cx="122" cy="112" r="5" fill="#A3F746" />
  </Svg>
);

export const TokenBadge: React.FC<{
  symbol: string;
  color: string;
  size?: number;
  label?: string;
}> = ({ symbol, color, size = 34, label }) => {
  const Icon = getCryptoIcon(symbol);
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
