// ─────────────────────────────────────────────────────────────
//  SHARED UI COMPONENTS
// ─────────────────────────────────────────────────────────────

import React, { useEffect, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Animated, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SPACING, RADIUS, SHADOW } from '../utils/theme';

const { width: SW } = Dimensions.get('window');

// ── Avatar circle ──────────────────────────────────────────
export function Avatar({ name, color, size = 52, style }) {
  const initials = name
    .split(' ')
    .map(w => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <View style={[
      styles.avatar,
      { width: size, height: size, borderRadius: size / 2, backgroundColor: color },
      style,
    ]}>
      <Text style={[styles.avatarText, { fontSize: size * 0.38 }]}>{initials}</Text>
    </View>
  );
}

// ── Primary button ─────────────────────────────────────────
export function PrimaryButton({ label, onPress, disabled, color, style }) {
  const scale = useRef(new Animated.Value(1)).current;

  const onPressIn = () => Animated.spring(scale, { toValue: 0.95, useNativeDriver: true }).start();
  const onPressOut = () => Animated.spring(scale, { toValue: 1, useNativeDriver: true }).start();

  const bg = color || COLORS.primary;

  return (
    <Animated.View style={{ transform: [{ scale }], ...style }}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        disabled={disabled}
        activeOpacity={1}
      >
        <LinearGradient
          colors={disabled
            ? ['#2A2A3A', '#1C1C28']
            : [bg, shadeColor(bg, -20)]}
          style={styles.btnGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text style={[styles.btnLabel, disabled && { color: COLORS.textMuted }]}>
            {label}
          </Text>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}

// ── Ghost / outline button ─────────────────────────────────
export function GhostButton({ label, onPress, color, style }) {
  const c = color || COLORS.primary;
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.ghostBtn, { borderColor: c }, style]}
      activeOpacity={0.7}
    >
      <Text style={[styles.ghostLabel, { color: c }]}>{label}</Text>
    </TouchableOpacity>
  );
}

// ── Card ───────────────────────────────────────────────────
export function Card({ children, style, glow }) {
  return (
    <View style={[
      styles.card,
      glow ? SHADOW.glow(glow) : SHADOW.card,
      style,
    ]}>
      {children}
    </View>
  );
}

// ── Section heading ────────────────────────────────────────
export function Heading({ children, style }) {
  return <Text style={[styles.heading, style]}>{children}</Text>;
}

export function SubHeading({ children, style }) {
  return <Text style={[styles.subheading, style]}>{children}</Text>;
}

// ── Pulse dot (live indicator) ────────────────────────────
export function PulseDot({ color = COLORS.success }) {
  const opacity = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.2, duration: 800, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 800, useNativeDriver: true }),
      ])
    ).start();
  }, []);
  return (
    <Animated.View style={[styles.dot, { backgroundColor: color, opacity }]} />
  );
}

// ── Progress bar ───────────────────────────────────────────
export function ProgressBar({ value, max, color = COLORS.primary }) {
  const pct = Math.max(0, Math.min(1, value / max));
  return (
    <View style={styles.progressTrack}>
      <View style={[styles.progressFill, { width: `${pct * 100}%`, backgroundColor: color }]} />
    </View>
  );
}

// ── Screen wrapper with gradient bg ───────────────────────
export function Screen({ children, style }) {
  return (
    <LinearGradient
      colors={[COLORS.bg, '#0D0D18', COLORS.bg]}
      style={[styles.screen, style]}
    >
      {children}
    </LinearGradient>
  );
}

// ── Small badge ────────────────────────────────────────────
export function Badge({ label, color = COLORS.accent }) {
  return (
    <View style={[styles.badge, { backgroundColor: color + '30', borderColor: color }]}>
      <Text style={[styles.badgeText, { color }]}>{label}</Text>
    </View>
  );
}

// ─── Helpers ───────────────────────────────────────────────
function shadeColor(hex, pct) {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, Math.max(0, (num >> 16) + pct));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00ff) + pct));
  const b = Math.min(255, Math.max(0, (num & 0x0000ff) + pct));
  return `rgb(${r},${g},${b})`;
}

// ─── Styles ────────────────────────────────────────────────
const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  avatar: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#fff',
    fontWeight: '900',
    letterSpacing: 1,
  },
  btnGradient: {
    paddingVertical: SPACING.md + 2,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: SW * 0.6,
  },
  btnLabel: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  ghostBtn: {
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADIUS.full,
    borderWidth: 2,
    alignItems: 'center',
    minWidth: SW * 0.6,
  },
  ghostLabel: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  card: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
  },
  heading: {
    color: COLORS.textPrimary,
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  subheading: {
    color: COLORS.textSecondary,
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 6,
  },
  progressTrack: {
    height: 6,
    backgroundColor: COLORS.bgElevated,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: RADIUS.full,
  },
  badge: {
    borderWidth: 1,
    borderRadius: RADIUS.full,
    paddingHorizontal: 10,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
});
