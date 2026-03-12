// ─────────────────────────────────────────────────────────────
//  CLUE ROUND SCREEN
//  Each player enters one clue word (30s timer).
//  Runs 3 times before voting.
// ─────────────────────────────────────────────────────────────

import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, ScrollView,
  StyleSheet, Animated, KeyboardAvoidingView, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Screen, PrimaryButton, Avatar, Card, Badge } from '../components/UI';
import Timer from '../components/Timer';
import { COLORS, SPACING, RADIUS } from '../utils/theme';
import { submitClue, getCurrentPlayer } from '../utils/gameEngine';

export default function ClueRoundScreen({ game, onGameUpdate }) {
  const [clue, setClue] = useState('');
  const [timerKey, setTimerKey] = useState(0);
  const [timeExpired, setTimeExpired] = useState(false);
  const slideAnim = useRef(new Animated.Value(60)).current;
  const fadeAnim  = useRef(new Animated.Value(0)).current;

  const currentPlayer = getCurrentPlayer(game);
  const isImpostor    = currentPlayer?.isImpostor;
  const totalPlayers  = game.players.length;
  const doneCount     = game.currentPlayerIndex;
  const clueRound     = game.clueRound || 1;
  const totalRounds   = game.totalClueRounds || 3;

  // Animate in on new turn
  useEffect(() => {
    setClue('');
    setTimeExpired(false);
    setTimerKey(k => k + 1);
    slideAnim.setValue(60);
    fadeAnim.setValue(0);
    Animated.parallel([
      Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true, tension: 80, friction: 9 }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
    ]).start();
  }, [game.currentPlayerIndex, game.clueRound]);

  const handleSubmit = () => {
    const word = clue.trim();
    if (!word) return;
    if (word.includes(' ')) return; // one word only
    const updated = submitClue(game, word);
    onGameUpdate(updated);
  };

  const handleTimerExpire = () => {
    setTimeExpired(true);
    if (!clue.trim()) {
      const updated = submitClue(game, '…');
      onGameUpdate(updated);
    }
  };

  // All clues submitted so far this round
  const submittedThisRound = game.players
    .slice(0, doneCount)
    .map(p => ({ player: p, clue: (p.clues || [])[clueRound - 1] }))
    .filter(x => x.clue);

  // Previous rounds summary
  const prevRounds = [];
  for (let r = 1; r < clueRound; r++) {
    prevRounds.push({
      round: r,
      entries: game.players.map(p => ({
        player: p,
        clue: (p.clues || [])[r - 1] || '…',
      })),
    });
  }

  return (
    <Screen>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.catBadgeRow}>
              <Badge label={game.category} color={COLORS.accent} />
              <View style={styles.roundPill}>
                <Text style={styles.roundPillText}>
                  ROUND {clueRound}/{totalRounds}
                </Text>
              </View>
            </View>
            <Text style={styles.title}>CLUE ROUND</Text>

            {/* Round progress dots */}
            <View style={styles.roundDots}>
              {Array.from({ length: totalRounds }).map((_, i) => (
                <View
                  key={i}
                  style={[
                    styles.roundDot,
                    i < clueRound - 1  && styles.roundDotDone,
                    i === clueRound - 1 && styles.roundDotActive,
                  ]}
                />
              ))}
            </View>

            {/* Player progress dots */}
            <View style={styles.progressDots}>
              {game.players.map((p, i) => (
                <View
                  key={p.id}
                  style={[
                    styles.dot,
                    i < doneCount  && styles.dotDone,
                    i === doneCount && styles.dotActive,
                  ]}
                />
              ))}
            </View>
            <Text style={styles.turnCount}>
              Player {doneCount + 1} of {totalPlayers}
            </Text>
          </View>

          {/* Current player card */}
          <Animated.View style={[
            styles.playerCard,
            { transform: [{ translateY: slideAnim }], opacity: fadeAnim },
          ]}>
            <LinearGradient
              colors={isImpostor
                ? ['rgba(255,51,102,0.15)', COLORS.bgCard]
                : ['rgba(124,58,237,0.15)', COLORS.bgCard]
              }
              style={styles.playerCardGrad}
            >
              <Avatar name={currentPlayer?.name} color={currentPlayer?.color} size={64} />
              <View style={styles.playerInfo}>
                <Text style={styles.currentName}>{currentPlayer?.name}</Text>
                <Text style={styles.yourTurnText}>Your turn!</Text>
              </View>
              <Timer
                key={`${timerKey}-${clueRound}`}
                seconds={30}
                onExpire={handleTimerExpire}
                running={!timeExpired}
              />
            </LinearGradient>
          </Animated.View>

          {/* Word hint */}
          <View style={styles.hintBox}>
            {isImpostor ? (
              <>
                <Text style={styles.hintLabel}>YOUR ROLE</Text>
                <Text style={[styles.hintValue, { color: COLORS.primary }]}>🎭 IMPOSTOR</Text>
                <Text style={styles.hintSub}>Category: {game.category} · Blend in!</Text>
              </>
            ) : (
              <>
                <Text style={styles.hintLabel}>SECRET WORD</Text>
                <Text style={[styles.hintValue, { color: COLORS.accent }]}>{game.word}</Text>
                <Text style={styles.hintSub}>Give a clue · Don't say the word!</Text>
              </>
            )}
          </View>

          {/* Clue input */}
          <Card style={styles.inputCard}>
            <Text style={styles.inputLabel}>YOUR CLUE (one word)</Text>
            <TextInput
              style={styles.input}
              value={clue}
              onChangeText={text => setClue(text.replace(/\s/g, ''))}
              placeholder="Type one word…"
              placeholderTextColor={COLORS.textMuted}
              maxLength={24}
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
              autoFocus
              autoCorrect={false}
              autoCapitalize="none"
            />
            <PrimaryButton
              label="Submit Clue →"
              onPress={handleSubmit}
              disabled={!clue.trim()}
              style={{ alignSelf: 'center', marginTop: SPACING.sm }}
            />
          </Card>

          {/* Clues this round so far */}
          {submittedThisRound.length > 0 && (
            <View style={styles.prevClues}>
              <Text style={styles.prevLabel}>THIS ROUND</Text>
              <View style={styles.clueList}>
                {submittedThisRound.map(({ player, clue: c }, i) => (
                  <View key={i} style={styles.clueItem}>
                    <Avatar name={player.name} color={player.color} size={28} />
                    <Text style={styles.clueItemName}>{player.name}</Text>
                    <Text style={styles.clueItemWord}>"{c}"</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Previous rounds */}
          {prevRounds.map(({ round: r, entries }) => (
            <View key={r} style={styles.prevClues}>
              <Text style={styles.prevLabel}>ROUND {r}</Text>
              <View style={styles.clueList}>
                {entries.map(({ player, clue: c }, i) => (
                  <View key={i} style={styles.clueItem}>
                    <Avatar name={player.name} color={player.color} size={28} />
                    <Text style={styles.clueItemName}>{player.name}</Text>
                    <Text style={styles.clueItemWord}>"{c}"</Text>
                  </View>
                ))}
              </View>
            </View>
          ))}

        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: SPACING.lg,
    paddingTop: 56,
    paddingBottom: 40,
    gap: SPACING.lg,
  },
  header: {
    alignItems: 'center',
    gap: SPACING.sm,
  },
  catBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  roundPill: {
    backgroundColor: COLORS.primary + '30',
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  roundPillText: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: 3,
  },
  roundDots: {
    flexDirection: 'row',
    gap: 8,
  },
  roundDot: {
    width: 28,
    height: 6,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.border,
  },
  roundDotDone:   { backgroundColor: COLORS.success },
  roundDotActive: { backgroundColor: COLORS.primary },
  progressDots: {
    flexDirection: 'row',
    gap: 5,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  dot: {
    width: 7, height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.border,
  },
  dotDone:   { backgroundColor: COLORS.success },
  dotActive: { backgroundColor: COLORS.accent, width: 18 },
  turnCount: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  playerCard: {
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  playerCardGrad: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  playerInfo: { flex: 1 },
  currentName: {
    color: COLORS.textPrimary,
    fontSize: 22,
    fontWeight: '900',
  },
  yourTurnText: {
    color: COLORS.textMuted,
    fontSize: 13,
    marginTop: 2,
  },
  hintBox: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    alignItems: 'center',
    gap: 4,
  },
  hintLabel: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
  },
  hintValue: {
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  hintSub: {
    color: COLORS.textMuted,
    fontSize: 13,
    marginTop: 2,
  },
  inputCard: { gap: SPACING.sm },
  inputLabel: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
  },
  input: {
    backgroundColor: COLORS.bgElevated,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    color: COLORS.textPrimary,
    fontSize: 22,
    fontWeight: '700',
    borderWidth: 1,
    borderColor: COLORS.border,
    textAlign: 'center',
    letterSpacing: 1,
  },
  prevClues: { gap: SPACING.sm },
  prevLabel: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
  },
  clueList: { gap: SPACING.xs },
  clueItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  clueItemName: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  clueItemWord: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '800',
  },
});
