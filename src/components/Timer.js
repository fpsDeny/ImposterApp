// ─────────────────────────────────────────────────────────────
//  TIMER COMPONENT  — 30s countdown, color shifts warn → danger
// ─────────────────────────────────────────────────────────────

import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { COLORS, SPACING, RADIUS } from '../utils/theme';

export default function Timer({ seconds = 30, onExpire, running = true }) {
  const [remaining, setRemaining] = useState(seconds);
  const pulse = useRef(new Animated.Value(1)).current;

  // Pulse when < 10s
  useEffect(() => {
    if (remaining <= 10 && remaining > 0) {
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.15, duration: 150, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 150, useNativeDriver: true }),
      ]).start();
    }
  }, [remaining]);

  useEffect(() => {
    if (!running) return;
    if (remaining <= 0) { onExpire?.(); return; }
    const id = setTimeout(() => setRemaining(r => r - 1), 1000);
    return () => clearTimeout(id);
  }, [remaining, running]);

  // Reset when seconds prop changes (new turn)
  useEffect(() => { setRemaining(seconds); }, [seconds]);

  const pct = remaining / seconds;
  const color = pct > 0.5
    ? COLORS.timerGood
    : pct > 0.25
      ? COLORS.timerWarn
      : COLORS.timerDanger;

  return (
    <View style={styles.wrap}>
      <Animated.Text style={[styles.number, { color, transform: [{ scale: pulse }] }]}>
        {remaining}
      </Animated.Text>
      <View style={styles.track}>
        <View style={[
          styles.fill,
          {
            width: `${pct * 100}%`,
            backgroundColor: color,
          },
        ]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    gap: SPACING.xs,
  },
  number: {
    fontSize: 42,
    fontWeight: '900',
    letterSpacing: -1,
    minWidth: 60,
    textAlign: 'center',
  },
  track: {
    width: 120,
    height: 6,
    backgroundColor: '#2A2A3A',
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: RADIUS.full,
  },
});
