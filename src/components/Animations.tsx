import React, { useEffect, useRef } from 'react';
import { Animated, Modal, Pressable, StyleSheet, Text, View, Dimensions } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { COLORS, RADII } from '../theme/tokens';
import { CwalletLogoBadge } from './BrandIcons';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export const SplashOverlay: React.FC<{ onFinish: () => void }> = ({ onFinish }) => {
  const opacity = useRef(new Animated.Value(1)).current;
  const wordmarkOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.92)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(logoScale, { toValue: 1, useNativeDriver: true, damping: 14, stiffness: 140 }),
      Animated.timing(wordmarkOpacity, { toValue: 1, duration: 450, delay: 350, useNativeDriver: true }),
    ]).start();

    const timer = setTimeout(() => {
      Animated.timing(opacity, { toValue: 0, duration: 320, useNativeDriver: true }).start(() => {
        onFinish();
      });
    }, 1500);

    return () => clearTimeout(timer);
  }, [logoScale, onFinish, opacity, wordmarkOpacity]);

  return (
    <Animated.View style={[styles.splashContainer, { opacity }]}>
      <Animated.View style={{ transform: [{ scale: logoScale }] }}>
        <CwalletLogoBadge size={88} />
      </Animated.View>
      <Animated.View style={[styles.splashFooter, { opacity: wordmarkOpacity }]}>
        <Text style={styles.splashBrand}>Cwallet</Text>
        <Text style={styles.splashTagline}>SECURE • SIMPLE • FAST</Text>
      </Animated.View>
    </Animated.View>
  );
};

export const AnimatedBottomSheet: React.FC<{
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  maxHeightPct?: number;
}> = ({ visible, onClose, children, maxHeightPct = 0.85 }) => {
  const translateY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(backdropOpacity, { toValue: 1, duration: 220, useNativeDriver: true }),
        Animated.spring(translateY, { toValue: 0, damping: 24, stiffness: 260, useNativeDriver: true }),
      ]).start();
    } else {
      translateY.setValue(SCREEN_HEIGHT);
      backdropOpacity.setValue(0);
    }
  }, [backdropOpacity, translateY, visible]);

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.modalRoot}>
        <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        </Animated.View>
        <Animated.View
          style={[
            styles.sheetContainer,
            { maxHeight: SCREEN_HEIGHT * maxHeightPct, transform: [{ translateY }] },
          ]}
        >
          <View style={styles.dragHandle} />
          {children}
        </Animated.View>
      </View>
    </Modal>
  );
};

export const SkeletonShimmer: React.FC<{ width: number | `${number}%`; height: number; radius?: number }> = ({
  width,
  height,
  radius = 8,
}) => {
  const pulse = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 0.95, duration: 650, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.45, duration: 650, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return (
    <Animated.View
      style={{
        width,
        height,
        borderRadius: radius,
        backgroundColor: COLORS.bgTertiary,
        opacity: pulse,
      }}
    />
  );
};

export const SegmentedSpinner: React.FC<{ size?: number; color?: string }> = ({
  size = 24,
  color = COLORS.accentLimeBrand,
}) => {
  const spin = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(spin, { toValue: 1, duration: 900, useNativeDriver: true })
    );
    loop.start();
    return () => loop.stop();
  }, [spin]);

  const rotate = spin.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <Animated.View style={{ width: size, height: size, transform: [{ rotate }] }}>
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Circle
          cx="12"
          cy="12"
          r="9"
          stroke={color}
          strokeWidth="2.5"
          strokeDasharray="16 8"
          strokeLinecap="round"
          fill="none"
        />
      </Svg>
    </Animated.View>
  );
};

export const CountdownRing: React.FC<{ secondsLeft: number; total?: number; size?: number }> = ({
  secondsLeft,
  total = 30,
  size = 14,
}) => {
  const r = 5;
  const c = 2 * Math.PI * r;
  const progress = Math.max(0, Math.min(1, secondsLeft / total));
  return (
    <Svg width={size} height={size} viewBox="0 0 14 14">
      <Circle cx="7" cy="7" r={r} stroke="#E5E7EB" strokeWidth="2" fill="none" />
      <Circle
        cx="7"
        cy="7"
        r={r}
        stroke={COLORS.textSecondary}
        strokeWidth="2"
        strokeDasharray={`${c}`}
        strokeDashoffset={c * (1 - progress)}
        strokeLinecap="round"
        fill="none"
        transform="rotate(-90 7 7)"
      />
    </Svg>
  );
};

const styles = StyleSheet.create({
  splashContainer: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#FAFAFA',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
  },
  splashFooter: {
    position: 'absolute',
    bottom: 52,
    alignItems: 'center',
  },
  splashBrand: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: -0.5,
  },
  splashTagline: {
    marginTop: 4,
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textSecondary,
    letterSpacing: 1.5,
  },
  modalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: COLORS.backdrop,
  },
  sheetContainer: {
    backgroundColor: COLORS.bgPrimary,
    borderTopLeftRadius: RADII.xl,
    borderTopRightRadius: RADII.xl,
    paddingHorizontal: 20,
    paddingBottom: 28,
    paddingTop: 10,
  },
  dragHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D1D5DB',
    alignSelf: 'center',
    marginBottom: 16,
  },
});
