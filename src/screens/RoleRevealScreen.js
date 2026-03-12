// ─────────────────────────────────────────────────────────────
//  ROLE REVEAL SCREEN
//  Pass-and-play: each player taps to see their role privately.
//  Used before EVERY clue round (rounds 1, 2, 3).
//  Everyone (including impostor) sees their card — impostor
//  just doesn't get the secret word.
// ─────────────────────────────────────────────────────────────

import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Animated, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Screen, Avatar, PrimaryButton } from '../components/UI';
import { COLORS, SPACING, RADIUS } from '../utils/theme';
import { advanceReveal } from '../utils/gameEngine';

const { width: SW, height: SH } = Dimensions.get('window');

export default function RoleRevealScreen({ game, onGameUpdate }) {
  const [revealed, setRevealed] = useState(false);
  const flipAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const currentPlayer = game.players[game.revealIndex];
  const isLastPlayer  = game.revealIndex === game.players.length - 1;
  const isImpostor    = currentPlayer?.isImpostor;
  const clueRound     = game.clueRound || 1;
  const totalRounds   = game.totalClueRounds || 3;

  // Fade in when player changes
  useEffect(() => {
    setRevealed(false);
    flipAnim.setValue(0);
    Animated.timing(fadeAnim, {
      toValue: 1, duration: 400, useNativeDriver: true,
    }).start();
  }, [game.revealIndex]);

  const revealRole = () => {
    Animated.timing(flipAnim, {
      toValue: 1, duration: 400, useNativeDriver: true,
    }).start(() => setRevealed(true));
  };

  const nextPlayer = () => {
    fadeAnim.setValue(0);
    const updated = advanceReveal(game);
    onGameUpdate(updated);
  };

  const frontInterpolate = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '-90deg'],
  });

  return (
    <Screen>
      <View style={styles.container}>

        {/* Round indicator */}
        <View style={styles.roundBadge}>
          <Text style={styles.roundText}>
            CLUE ROUND {clueRound} / {totalRounds}
          </Text>
        </View>

        {/* Step dots */}
        <View style={styles.steps}>
          {game.players.map((p, i) => (
            <View
              key={p.id}
              style={[
                styles.stepDot,
                i === game.revealIndex && styles.stepDotActive,
                i < game.revealIndex && styles.stepDotDone,
              ]}
            />
          ))}
        </View>

        <Text style={styles.passText}>
          Pass to{' '}
          <Text style={[styles.passName, { color: currentPlayer?.color }]}>
            {currentPlayer?.name}
          </Text>
        </Text>

        <Animated.View style={[styles.cardWrap, { opacity: fadeAnim }]}>
          {!revealed ? (
            /* Cover card */
            <TouchableOpacity onPress={revealRole} activeOpacity={0.9}>
              <Animated.View style={[
                styles.roleCard,
                styles.coverCard,
                { transform: [{ rotateY: frontInterpolate }] },
              ]}>
                <LinearGradient
                  colors={['#1C1C28', '#13131A']}
                  style={styles.cardGradient}
                >
                  <Avatar
                    name={currentPlayer?.name}
                    color={currentPlayer?.color}
                    size={72}
                    style={{ marginBottom: SPACING.lg }}
                  />
                  <Text style={styles.coverTitle}>👆 Tap to see your word</Text>
                  <Text style={styles.coverHint}>Don't show others!</Text>
                </LinearGradient>
              </Animated.View>
            </TouchableOpacity>
          ) : (
            /* Role card — shown after tap */
            <Animated.View style={[
              styles.roleCard,
              isImpostor ? styles.impostorCard : styles.civilianCard,
            ]}>
              <LinearGradient
                colors={isImpostor
                  ? [COLORS.primary + 'CC', '#1A0010']
                  : [COLORS.accent + 'CC', '#0A001A']
                }
                style={styles.cardGradient}
              >
                <Text style={styles.roleEmoji}>
                  {isImpostor ? '🎭' : '🕵️'}
                </Text>
                <Text style={styles.roleLabel}>
                  {isImpostor ? 'IMPOSTOR' : 'CIVILIAN'}
                </Text>

                <View style={styles.divider} />

                {/* Category — everyone sees this */}
                <Text style={styles.infoLabel}>CATEGORY</Text>
                <Text style={styles.categoryText}>{game.category}</Text>

                {/* Word — civilians see it, impostor sees ??? */}
                <Text style={[styles.infoLabel, { marginTop: SPACING.lg }]}>
                  SECRET WORD
                </Text>

                {isImpostor ? (
                  <>
                    <Text style={styles.hiddenWord}>???</Text>
                    <View style={styles.warningBox}>
                      <Text style={styles.warningText}>
                        🔥 You are the Impostor!{'\n'}
                        Blend in. Survive. Win.
                      </Text>
                    </View>
                  </>
                ) : (
                  <>
                    <Text style={styles.wordText}>{game.word}</Text>
                    <Text style={styles.wordHint}>
                      Give a clue without saying this word!
                    </Text>
                  </>
                )}

                {/* Which clue round reminder */}
                <View style={styles.roundReminder}>
                  <Text style={styles.roundReminderText}>
                    Round {clueRound} of {totalRounds} · Give your {clueRound === 1 ? '1st' : clueRound === 2 ? '2nd' : '3rd'} clue
                  </Text>
                </View>
              </LinearGradient>
            </Animated.View>
          )}
        </Animated.View>

        {/* Action button */}
        {revealed && (
          <Animated.View style={[styles.btnWrap, { opacity: fadeAnim }]}>
            <PrimaryButton
              label={isLastPlayer ? '🎮  Start Clue Round' : '✓  Done · Pass to next'}
              onPress={nextPlayer}
              color={isImpostor ? COLORS.primary : COLORS.accent}
            />
          </Animated.View>
        )}

        <Text style={styles.privacyNote}>
          🔒 Hand the phone back after reading
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  roundBadge: {
    backgroundColor: COLORS.accent + '30',
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.xs,
    borderWidth: 1,
    borderColor: COLORS.accent,
  },
  roundText: {
    color: COLORS.accent,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 2,
  },
  steps: {
    flexDirection: 'row',
    gap: 6,
  },
  stepDot: {
    width: 8, height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.border,
  },
  stepDotActive: { backgroundColor: COLORS.accent, width: 20 },
  stepDotDone:   { backgroundColor: COLORS.success },
  passText: {
    color: COLORS.textSecondary,
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
  passName: { fontWeight: '900' },
  cardWrap: {
    width: SW - SPACING.lg * 2,
  },
  roleCard: {
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: COLORS.border,
    minHeight: SH * 0.44,
  },
  coverCard:    { borderColor: COLORS.border },
  impostorCard: { borderColor: COLORS.primary },
  civilianCard: { borderColor: COLORS.accent },
  cardGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
    minHeight: SH * 0.44,
    gap: SPACING.xs,
  },
  coverTitle: {
    color: COLORS.textPrimary,
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
  },
  coverHint: {
    color: COLORS.textMuted,
    fontSize: 14,
    marginTop: SPACING.xs,
  },
  roleEmoji:  { fontSize: 64, marginBottom: SPACING.sm },
  roleLabel: {
    fontSize: 36,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: 4,
  },
  divider: {
    width: 48, height: 2,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 1,
    marginVertical: SPACING.md,
  },
  infoLabel: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
  },
  categoryText: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '800',
    marginTop: 4,
  },
  wordText: {
    color: '#fff',
    fontSize: 34,
    fontWeight: '900',
    marginTop: 4,
    letterSpacing: -0.5,
  },
  hiddenWord: {
    color: COLORS.primary,
    fontSize: 40,
    fontWeight: '900',
    marginTop: 4,
    letterSpacing: 8,
  },
  wordHint: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 13,
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
  warningBox: {
    backgroundColor: 'rgba(255,51,102,0.15)',
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.primary + '60',
    marginTop: SPACING.md,
  },
  warningText: {
    color: COLORS.primary,
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 22,
  },
  roundReminder: {
    marginTop: SPACING.md,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  roundReminderText: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  btnWrap: {
    alignItems: 'center',
  },
  privacyNote: {
    color: COLORS.textMuted,
    fontSize: 13,
    textAlign: 'center',
  },
});
