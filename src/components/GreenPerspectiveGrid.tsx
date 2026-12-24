import React, { useMemo, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Line } from 'react-native-svg';

// Exact horizontal perspective line positions measured from the reference screenshot (22 rows)
const HORIZONTAL_DEPTHS = [
  0.024, 0.053, 0.081, 0.109, 0.138, 0.170, 0.202, 0.235,
  0.271, 0.308, 0.348, 0.389, 0.429, 0.478, 0.522, 0.571,
  0.623, 0.680, 0.741, 0.802, 0.866, 0.939,
];

/**
 * Shared exact 3D perspective olive-green grid backdrop matching the reference screenshot:
 * - Vanishing point: (0.50 * width, -1.30 * height)
 * - Radial column step at bottom edge: 0.1952 * width (~81px on 415px wide screen)
 * - Background gradient: #2C3D13 -> #32411A -> #2A3B11
 */
export const GreenPerspectiveGrid: React.FC = () => {
  const [layout, setLayout] = useState({ width: 415, height: 247 });

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) {
      setLayout({ width, height });
    }
  };

  const { width, height } = layout;
  const cx = width * 0.5;
  const vy = -height * 1.3;

  const radialLines = useMemo(() => {
    const bottomStep = width * 0.1952;
    const tTop = (0 - vy) / (height - vy);
    const lines: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
    for (let i = -5; i <= 5; i++) {
      const bx = cx + i * bottomStep;
      const tx = cx + (bx - cx) * tTop;
      lines.push({ x1: tx, y1: 0, x2: bx, y2: height });
    }
    return lines;
  }, [cx, vy, width, height]);

  return (
    <View style={StyleSheet.absoluteFill} onLayout={onLayout} pointerEvents="none">
      <LinearGradient
        colors={['#2C3D13', '#32411A', '#2A3B11']}
        locations={[0, 0.5, 1]}
        style={StyleSheet.absoluteFill}
      />
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        {radialLines.map((l, idx) => (
          <Line
            key={`v-${idx}`}
            x1={l.x1}
            y1={l.y1}
            x2={l.x2}
            y2={l.y2}
            stroke="rgba(168, 206, 120, 0.24)"
            strokeWidth={1}
          />
        ))}
        {HORIZONTAL_DEPTHS.map((d, idx) => (
          <Line
            key={`h-${idx}`}
            x1={0}
            y1={d * height}
            x2={width}
            y2={d * height}
            stroke="rgba(168, 206, 120, 0.22)"
            strokeWidth={1}
          />
        ))}
      </Svg>
    </View>
  );
};
