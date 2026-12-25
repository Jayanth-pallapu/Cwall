import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Modal, Pressable, StyleSheet, Text, TouchableOpacity, View, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle } from 'react-native-svg';
import { COLORS, RADII } from '../theme/tokens';
import { CwalletLogoBadge } from './BrandIcons';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export const SplashOverlay: React.FC<{ onFinish: () => void }> = ({ onFinish }) => {
  const opacity = useRef(new Animated.Value(1)).current;
  const logoScale = useRef(new Animated.Value(0.92)).current;

  useEffect(() => {
    Animated.spring(logoScale, {
      toValue: 1,
      useNativeDriver: true,
      damping: 16,
      stiffness: 180,
    }).start();

    const timer = setTimeout(() => {
      Animated.timing(opacity, {
        toValue: 0,
        duration: 280,
        useNativeDriver: true,
      }).start(() => {
        onFinish();
      });
    }, 950);

    return () => clearTimeout(timer);
  }, [logoScale, onFinish, opacity]);

  return (
    <Animated.View style={[styles.splashContainer, { opacity }]}>
      <Animated.View style={{ transform: [{ scale: logoScale }] }}>
        <CwalletLogoBadge size={76} />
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
  const pulse = useRef(new Animated.Value(0.42)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 0.92, duration: 520, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.42, duration: 520, useNativeDriver: true }),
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
        backgroundColor: '#E5E7EB',
        opacity: pulse,
      }}
    />
  );
};

/**
 * Continuous sweeping lime-green circular arc spinner matching 00:32, 02:01, 02:31, and 02:33 in the video.
 */
export const SweepingArcSpinner: React.FC<{ size?: number; color?: string; strokeWidth?: number }> = ({
  size = 28,
  color = '#7ED321',
  strokeWidth = 2.6,
}) => {
  const spin = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: 820,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [spin]);

  const rotate = spin.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const r = 9;
  const c = 2 * Math.PI * r;

  return (
    <Animated.View style={{ width: size, height: size, transform: [{ rotate }] }}>
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Circle
          cx="12"
          cy="12"
          r={r}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={`${c * 0.62} ${c * 0.38}`}
          strokeLinecap="round"
          fill="none"
        />
      </Svg>
    </Animated.View>
  );
};

export const SegmentedSpinner: React.FC<{ size?: number; color?: string }> = ({
  size = 24,
  color = '#7ED321',
}) => <SweepingArcSpinner size={size} color={color} />;

/**
 * Centered 76x76 floating white rounded-square spinner HUD (02:01.1–02:02.8).
 */
export const FloatingLoadingHud: React.FC<{ visible: boolean }> = ({ visible }) => {
  if (!visible) return null;
  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent>
      <View style={styles.hudBackdrop}>
        <View style={styles.hudBox}>
          <SweepingArcSpinner size={30} color="#7ED321" strokeWidth={2.8} />
        </View>
      </View>
    </Modal>
  );
};

export function useBriefSkeleton(durationMs = 340, triggerKey: string | number = 'init'): boolean {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const id = setTimeout(() => setLoading(false), durationMs);
    return () => clearTimeout(id);
  }, [durationMs, triggerKey]);

  return loading;
}

export type SkeletonVariant =
  | 'notifications'
  | 'announcements'
  | 'banners'
  | 'toggles'
  | 'recipients'
  | 'chart'
  | 'support'
  | 'transactions';

export const ScreenSkeletonLoader: React.FC<{ variant: SkeletonVariant }> = ({ variant }) => {
  if (variant === 'chart') {
    return (
      <View style={{ paddingVertical: 8 }}>
        <SkeletonShimmer width="100%" height={142} radius={12} />
      </View>
    );
  }

  if (variant === 'recipients') {
    return (
      <View style={{ gap: 16, paddingVertical: 8 }}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <SkeletonShimmer width={36} height={36} radius={18} />
            <View style={{ flex: 1, gap: 6 }}>
              <SkeletonShimmer width="58%" height={13} radius={6} />
              <SkeletonShimmer width="80%" height={11} radius={6} />
            </View>
          </View>
        ))}
      </View>
    );
  }

  if (variant === 'support') {
    return (
      <View style={{ paddingHorizontal: 18, paddingTop: 22, gap: 14 }}>
        <SkeletonShimmer width="72%" height={22} radius={8} />
        <SkeletonShimmer width="92%" height={18} radius={8} />
        <SkeletonShimmer width="86%" height={18} radius={8} />
        <View style={{ marginTop: 8 }}>
          <SkeletonShimmer width="100%" height={210} radius={16} />
        </View>
      </View>
    );
  }

  if (variant === 'banners') {
    return (
      <View style={{ paddingHorizontal: 18, paddingTop: 12, gap: 16 }}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={{ backgroundColor: '#F9FAFB', borderRadius: 16, padding: 12, gap: 10 }}>
            <SkeletonShimmer width="100%" height={136} radius={12} />
            <SkeletonShimmer width="75%" height={15} radius={6} />
            <SkeletonShimmer width="55%" height={12} radius={6} />
          </View>
        ))}
      </View>
    );
  }

  if (variant === 'toggles') {
    return (
      <View style={{ paddingHorizontal: 18, paddingTop: 14, gap: 14 }}>
        <SkeletonShimmer width={90} height={16} radius={6} />
        <View style={{ backgroundColor: '#F7F8F9', borderRadius: 16, padding: 16, gap: 20 }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <SkeletonShimmer width={i === 0 ? '62%' : '42%'} height={14} radius={6} />
              <SkeletonShimmer width={44} height={24} radius={12} />
            </View>
          ))}
        </View>
      </View>
    );
  }

  if (variant === 'announcements' || variant === 'transactions') {
    return (
      <View style={{ paddingHorizontal: 18, paddingTop: 10, gap: 18 }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            {variant === 'transactions' && <SkeletonShimmer width={36} height={36} radius={18} />}
            <View style={{ flex: 1, gap: 7 }}>
              <SkeletonShimmer width="68%" height={14} radius={6} />
              <SkeletonShimmer width="92%" height={11} radius={6} />
              <SkeletonShimmer width="34%" height={10} radius={5} />
            </View>
          </View>
        ))}
      </View>
    );
  }

  // Default: 'notifications' (7 rounded-square rows matching 01:24.667)
  return (
    <View style={{ paddingHorizontal: 18, paddingTop: 8, gap: 16 }}>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <SkeletonShimmer width={44} height={44} radius={12} />
          <View style={{ flex: 1, gap: 8 }}>
            <SkeletonShimmer width="48%" height={14} radius={6} />
            {i !== 6 && <SkeletonShimmer width="84%" height={11} radius={6} />}
          </View>
        </View>
      ))}
    </View>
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

export const ToastBanner: React.FC<{ message: string | null }> = ({ message }) => {
  if (!message) return null;
  return (
    <View style={styles.toastWrap} pointerEvents="none">
      <View style={styles.toastPill}>
        <Text style={styles.toastText}>{message}</Text>
      </View>
    </View>
  );
};

export const TopErrorBanner: React.FC<{
  visible: boolean;
  title: string;
  message: string;
  onDismiss: () => void;
  topOffset?: number;
  autoHideMs?: number;
}> = ({ visible, title, message, onDismiss, topOffset = 12, autoHideMs = 5000 }) => {
  const translateY = useRef(new Animated.Value(-28)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) {
      translateY.setValue(-28);
      opacity.setValue(0);
      return;
    }
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
      Animated.spring(translateY, { toValue: 0, damping: 20, stiffness: 260, useNativeDriver: true }),
    ]).start();

    if (autoHideMs > 0) {
      const id = setTimeout(() => {
        Animated.parallel([
          Animated.timing(opacity, { toValue: 0, duration: 180, useNativeDriver: true }),
          Animated.timing(translateY, { toValue: -20, duration: 180, useNativeDriver: true }),
        ]).start(() => onDismiss());
      }, autoHideMs);
      return () => clearTimeout(id);
    }
  }, [autoHideMs, onDismiss, opacity, translateY, visible]);

  if (!visible) return null;

  return (
    <Animated.View
      pointerEvents="box-none"
      style={[
        styles.topBannerWrap,
        { top: topOffset, opacity, transform: [{ translateY }] },
      ]}
    >
      <View style={styles.topBannerCard}>
        <View style={styles.topBannerIconCircle}>
          <Ionicons name="alert-circle-outline" size={18} color={COLORS.loss} />
        </View>
        <View style={styles.topBannerTextWrap}>
          <Text style={styles.topBannerTitle}>{title}</Text>
          <Text style={styles.topBannerMessage}>{message}</Text>
        </View>
        <TouchableOpacity
          onPress={onDismiss}
          hitSlop={10}
          style={styles.topBannerCloseBtn}
          accessibilityLabel="Dismiss error"
        >
          <Ionicons name="close" size={16} color="rgba(255,255,255,0.68)" />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  splashContainer: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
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
  hudBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hudBox: {
    width: 76,
    height: 76,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.14,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  toastWrap: {
    position: 'absolute',
    bottom: 92,
    left: 24,
    right: 24,
    alignItems: 'center',
    zIndex: 999,
  },
  toastPill: {
    backgroundColor: 'rgba(17, 17, 17, 0.92)',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: RADII.pill,
  },
  toastText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  topBannerWrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 1000,
  },
  topBannerCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.bgDarkCard,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
    shadowColor: '#000',
    shadowOpacity: 0.22,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  topBannerIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  topBannerTextWrap: {
    flex: 1,
    gap: 2,
  },
  topBannerTitle: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '700',
  },
  topBannerMessage: {
    color: 'rgba(255,255,255,0.78)',
    fontSize: 12,
    lineHeight: 16,
  },
  topBannerCloseBtn: {
    padding: 2,
    marginTop: 1,
  },
});
