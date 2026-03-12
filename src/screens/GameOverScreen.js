// ─────────────────────────────────────────────────────────────
//  GAME OVER SCREEN
//  Show winner with confetti, full reveal, play again
// ─────────────────────────────────────────────────────────────

import React, { useEffect, useRef } from 'react';
import {
  View, Text, ScrollView, StyleSheet, Animated, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Screen, PrimaryButton, GhostButton, Avatar, Card } from '../components/UI';
import { COLORS, SPACING, RADIUS } from '../utils/theme';
import { getImpostor } from '../utils/gameEngine';

const { width: SW } = Dimensions.get('window');

// Simple built-in confetti using animated dots
function ConfettiPiece({ delay, x, color }) {
  const anim = useRef(new Animated.Value(0)).current;
  const wobble = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(anim, { toValue: 1, duration: 2000, useNativeDriver: true }),
          Animated.sequence([
            Animated.timing(wobble, { toValue: 1, duration: 300, useNativeDriver: true }),
            Animated.timing(wobble, { toValue: -1, duration: 300, useNativeDriver: true }),
            Animated.timing(wobble, { toValue: 1, duration: 300, useNativeDriver: true }),
            Animated.timing(wobble, { toValue: 0, duration: 300, useNativeDriver: true }),
          ]),
        ]),
        Animated.timing(anim, { toValue: 0, duration: 0, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const ty = anim.interpolate({ inputRange: [0, 1], outputRange: [-20, 700] });
  const tx = wobble.interpolate({ inputRange: [-1, 1], outputRange: [-15, 15] });
  const opacity = anim.interpolate({ inputRange: [0, 0.7, 1], outputRange: [1, 1, 0] });
  const rotate = wobble.interpolate({ inputRange: [-1, 1], outputRange: ['-45deg', '45deg'] });

  return (
    <Animated.View
      style={{
        position: 'absolute',
        top: 0,
        left: x,
        width: 10,
        height: 10,
        borderRadius: 2,
        backgroundColor: color,
        transform: [{ translateY: ty }, { translateX: tx }, { rotate }],
        opacity,
      }}
    />
  );
}

function Confetti({ active }) {
  const COLORS_LIST = [
    COLORS.primary, COLORS.accent, COLORS.gold,
    COLORS.success, '#FF6B35', '#00D4FF',
  ];
  const pieces = Array.from({ length: 30 }, (_, i) => ({
    x: Math.random() * SW,
    color: COLORS_LIST[i % COLORS_LIST.length],
    delay: Math.random() * 1500,
  }));

  if (!active) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {pieces.map((p, i) => (
        <ConfettiPiece key={i} x={p.x} color={p.color} delay={p.delay} />
      ))}
    </View>
  );
}

export default function GameOverScreen({ game, onPlayAgain, onMainMenu }) {
  const impostor       = getImpostor(game);
  const civiliansWon   = game.winner === 'CIVILIANS';
  const impostorWon    = game.winner === 'IMPOSTOR';
  const scaleAnim      = useRef(new Animated.Value(0.5)).current;
  const fadeAnim       = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, tension: 60, friction: 6 }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
    ]).start();
  }, []);

  const gradColors = civiliansWon
    ? [COLORS.success + 'AA', COLORS.bgCard]
    : [COLORS.primary + 'AA', COLORS.bgCard];

  return (
    <Screen>
      <Confetti active />
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Winner announcement */}
        <Animated.View style={[
          styles.winCard,
          { transform: [{ scale: scaleAnim }], opacity: fadeAnim },
        ]}>
          <LinearGradient colors={gradColors} style={styles.winGrad}>
            <Text style={styles.winEmoji}>
              {civiliansWon ? '🎉' : '😈'}
            </Text>
            <Text style={styles.winLabel}>
              {civiliansWon ? 'CIVILIANS WIN' : 'IMPOSTOR WINS'}
            </Text>
            <Text style={styles.winSub}>
              {civiliansWon
                ? 'The Impostor was exposed!'
                : 'They fooled everyone!'}
            </Text>
          </LinearGradient>
        </Animated.View>

        {/* Secret word reveal */}
        <Card style={styles.revealCard}>
          <Text style={styles.revealLabel}>THE SECRET WORD WAS</Text>
          <Text style={styles.revealWord}>{game.word}</Text>
          <Text style={styles.revealCategory}>Category: {game.category}</Text>

          {game.impostorGuess && (
            <View style={[
              styles.guessBadge,
              { borderColor: civiliansWon ? COLORS.danger : COLORS.success }
            ]}>
              <Text style={[
                styles.guessText,
                { color: civiliansWon ? COLORS.danger : COLORS.success }
              ]}>
                {impostor?.name} guessed: "{game.impostorGuess}"
                {civiliansWon ? '  ✗ Wrong!' : '  ✓ Correct!'}
              </Text>
            </View>
          )}
        </Card>

        {/* Impostor reveal */}
        <Card style={[styles.impostorCard, { borderColor: COLORS.primary }]}>
          <Text style={styles.impostorLabel}>THE IMPOSTOR WAS</Text>
          <View style={styles.impostorRow}>
            <Avatar name={impostor?.name} color={impostor?.color} size={60} />
            <View>
              <Text style={[styles.impostorName, { color: impostor?.color }]}>
                {impostor?.name}
              </Text>
              <Text style={styles.impostorSub}>
                {impostorWon ? '🏆 Outsmarted everyone!' : '🕵️ Caught red-handed!'}
              </Text>
            </View>
          </View>
        </Card>

        {/* All clues recap */}
        <Card style={styles.clueRecap}>
          <Text style={styles.recapLabel}>CLUES GIVEN</Text>
          {game.players.map(p => (
            <View key={p.id} style={styles.recapPlayerBlock}>
              <View style={styles.recapRow}>
                <Avatar name={p.name} color={p.color} size={30} />
                <Text style={styles.recapName}>{p.name}</Text>
                {p.isImpostor && (
                  <Text style={styles.impostorTag}>IMPOSTOR</Text>
                )}
              </View>
              <View style={styles.recapClues}>
                {(p.clues || []).map((c, i) => (
                  <Text key={i} style={styles.recapClue}>
                    R{i + 1}: "{c}"
                  </Text>
                ))}
              </View>
            </View>
          ))}
        </Card>

        {/* Actions */}
        <View style={styles.actions}>
          <PrimaryButton
            label="🔄  Play Again"
            onPress={onPlayAgain}
            color={COLORS.accent}
          />
          <GhostButton
            label="Main Menu"
            onPress={onMainMenu}
            color={COLORS.textMuted}
            style={{ marginTop: SPACING.sm }}
          />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: SPACING.lg,
    paddingTop: 56,
    paddingBottom: 60,
    gap: SPACING.lg,
  },
  winCard: {
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: COLORS.success,
  },
  winGrad: {
    alignItems: 'center',
    padding: SPACING.xxl,
    gap: SPACING.sm,
  },
  winEmoji: { fontSize: 80 },
  winLabel: {
    color: '#fff',
    fontSize: 36,
    fontWeight: '900',
    letterSpacing: 3,
    textAlign: 'center',
  },
  winSub: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 16,
    textAlign: 'center',
  },
  revealCard: { gap: SPACING.xs, alignItems: 'center' },
  revealLabel: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
  },
  revealWord: {
    color: COLORS.textPrimary,
    fontSize: 38,
    fontWeight: '900',
  },
  revealCategory: {
    color: COLORS.textMuted,
    fontSize: 14,
  },
  guessBadge: {
    marginTop: SPACING.sm,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  guessText: {
    fontSize: 14,
    fontWeight: '700',
  },
  impostorCard: {
    borderWidth: 1.5,
    gap: SPACING.sm,
  },
  impostorLabel: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
  },
  impostorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  impostorName: {
    fontSize: 24,
    fontWeight: '900',
  },
  impostorSub: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginTop: 2,
  },
  clueRecap: { gap: SPACING.sm },
  recapLabel: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 4,
  },
  recapRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  recapName: {
    flex: 1,
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
  impostorTag: {
    backgroundColor: COLORS.primaryGlow,
    borderRadius: RADIUS.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  recapPlayerBlock: {
    gap: 4,
    paddingBottom: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  recapClues: {
    paddingLeft: 42,
    gap: 2,
  },
  recapClue: {
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '800',
  },
  actions: {
    alignItems: 'center',
    marginTop: SPACING.md,
  },
});
