import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path, Defs, LinearGradient as SvgLinearGradient, Stop, Circle, Rect, Polygon, G } from 'react-native-svg';
import { COLORS } from '../theme/tokens';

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
    <Svg width={size * 0.62} height={size * 0.62} viewBox="0 0 64 64">
      <Defs>
        <SvgLinearGradient id="cwGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#A3F746" />
          <Stop offset="100%" stopColor="#4ADE80" />
        </SvgLinearGradient>
      </Defs>
      <Path
        d="M44 18C39.5 13.5 32.5 11.5 25.5 13.5C15.5 16.3 10 27 12.8 37C15.6 47 26.3 52.5 36.3 49.7C41 48.4 44.8 45.4 47.2 41.5L38.2 36.2C36.9 38.4 34.7 40 32.1 40.7C26.9 42.1 21.6 39 20.2 33.8C18.8 28.6 21.9 23.3 27.1 21.9C30.8 20.9 34.7 22.1 37.2 24.8L44 18Z"
        fill="url(#cwGrad)"
      />
      <Circle cx="46" cy="31" r="6" stroke="url(#cwGrad)" strokeWidth="4.5" fill="none" />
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
    backgroundColor: COLORS.bgBadgeDark,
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
