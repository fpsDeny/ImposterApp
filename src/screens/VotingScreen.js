// ─────────────────────────────────────────────────────────────
//  VOTING SCREEN
//  Pass-and-play: each player votes anonymously, one at a time
// ─────────────────────────────────────────────────────────────

import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  Animated, TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Screen, PrimaryButton, Avatar, Card } from '../components/UI';
import { COLORS, SPACING, RADIUS } from '../utils/theme';
import { castVote } from '../utils/gameEngine';

export default function VotingScreen({ game, onGameUpdate }) {
  const [voterIndex, setVoterIndex]     = useState(0);
  const [selectedId, setSelectedId]     = useState(null);
  const [voteRevealed, setVoteRevealed] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;

  const currentVoter = game.players[voterIndex];
  const totalVoters  = game.players.length;
  const votedCount   = voterIndex;
  const localVotes   = useRef({}); // accumulate votes locally before pushing

  useEffect(() => {
    setSelectedId(null);
    setVoteRevealed(false);
    slideAnim.setValue(40);
    fadeAnim.setValue(0);
    Animated.parallel([
      Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true }),
      Animated.timing(fadeAnim,  { toValue: 1, duration: 350, useNativeDriver: true }),
    ]).start();
  }, [voterIndex]);

  const confirmVote = () => {
    if (!selectedId) return;

    // Store locally
    localVotes.current[currentVoter.id] = selectedId;

    const nextVoterIdx = voterIndex + 1;

    if (nextVoterIdx >= totalVoters) {
      // All votes cast — apply to game
      let updatedGame = { ...game, votes: { ...localVotes.current } };
      updatedGame = castVote(updatedGame, currentVoter.id, selectedId);
      onGameUpdate(updatedGame);
    } else {
      setVoterIndex(nextVoterIdx);
    }
  };

  // Build clue summary: who said what
  const cluesBoard = game.players.map(p => ({
    player: p,
    clues: p.clues || [],
  }));

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.voteEmoji}>🗳️</Text>
          <Text style={styles.title}>VOTE</Text>
          <Text style={styles.sub}>Who is the Impostor?</Text>

          {/* Progress */}
          <View style={styles.progressRow}>
            {game.players.map((_, i) => (
              <View
                key={i}
                style={[
                  styles.progDot,
                  i < voterIndex  && styles.progDone,
                  i === voterIndex && styles.progActive,
                ]}
              />
            ))}
          </View>
        </View>

        {/* Current voter */}
        <Animated.View style={[
          styles.voterCard,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
        ]}>
          <LinearGradient
            colors={['rgba(124,58,237,0.2)', COLORS.bgCard]}
            style={styles.voterCardInner}
          >
            <Avatar name={currentVoter.name} color={currentVoter.color} size={52} />
            <View>
              <Text style={styles.voterLabel}>NOW VOTING</Text>
              <Text style={[styles.voterName, { color: currentVoter.color }]}>
                {currentVoter.name}
              </Text>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Clue summary — all 3 rounds */}
        <Card style={styles.clueBoard}>
          <Text style={styles.sectionLabel}>ALL CLUES</Text>
          {[0, 1, 2].map(roundIdx => (
            <View key={roundIdx} style={styles.roundBlock}>
              <Text style={styles.roundBlockLabel}>ROUND {roundIdx + 1}</Text>
              <View style={styles.clueGrid}>
                {cluesBoard.map(({ player: p, clues }) => (
                  clues[roundIdx] ? (
                    <View key={p.id} style={styles.clueChip}>
                      <Avatar name={p.name} color={p.color} size={22} />
                      <Text style={styles.clueChipName}>{p.name}:</Text>
                      <Text style={styles.clueChipWord}>"{clues[roundIdx]}"</Text>
                    </View>
                  ) : null
                ))}
              </View>
            </View>
          ))}
        </Card>

        {/* Who to vote for */}
        <View style={styles.voteSection}>
          <Text style={styles.sectionLabel}>SUSPECT</Text>

          <View style={styles.voteList}>
            {game.players
              .filter(p => p.id !== currentVoter.id) // can't vote for yourself
              .map(p => {
                const sel = selectedId === p.id;
                return (
                  <TouchableOpacity
                    key={p.id}
                    onPress={() => setSelectedId(p.id)}
                    activeOpacity={0.8}
                  >
                    <View style={[styles.voteRow, sel && styles.voteRowSelected]}>
                      <Avatar name={p.name} color={p.color} size={44} />
                      <Text style={[styles.voteRowName, sel && { color: '#fff' }]}>
                        {p.name}
                      </Text>
                      <View style={[styles.radio, sel && styles.radioFilled]}>
                        {sel && <View style={styles.radioDot} />}
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
          </View>
        </View>

        {/* Confirm */}
        <View style={styles.btnWrap}>
          <PrimaryButton
            label={voterIndex < totalVoters - 1
              ? `Vote · Pass to ${game.players[voterIndex + 1]?.name}`
              : 'Submit All Votes 🗳️'}
            onPress={confirmVote}
            disabled={!selectedId}
          />
          <Text style={styles.anonNote}>
            🔒 Votes are anonymous — results shown at the end
          </Text>
        </View>

      </ScrollView>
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
    gap: SPACING.xs,
  },
  voteEmoji: { fontSize: 48 },
  title: {
    color: COLORS.textPrimary,
    fontSize: 40,
    fontWeight: '900',
    letterSpacing: 4,
  },
  sub: {
    color: COLORS.textSecondary,
    fontSize: 16,
  },
  progressRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: SPACING.sm,
  },
  progDot: {
    width: 8, height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.border,
  },
  progDone:   { backgroundColor: COLORS.success },
  progActive: { backgroundColor: COLORS.primary, width: 20 },

  voterCard: {
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: COLORS.accent,
  },
  voterCardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  voterLabel: {
    color: COLORS.textMuted,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
  },
  voterName: {
    fontSize: 22,
    fontWeight: '900',
    marginTop: 2,
  },

  clueBoard: { gap: SPACING.sm },
  sectionLabel: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 4,
  },
  clueGrid: { gap: SPACING.xs },
  roundBlock: { gap: 4, marginBottom: SPACING.sm },
  roundBlockLabel: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
  },
  clueChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  clueChipName: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  clueChipWord: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '800',
  },

  voteSection: { gap: SPACING.sm },
  voteList: { gap: SPACING.sm },
  voteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    gap: SPACING.md,
  },
  voteRowSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryGlow,
  },
  voteRowName: {
    flex: 1,
    color: COLORS.textPrimary,
    fontSize: 17,
    fontWeight: '700',
  },
  radio: {
    width: 22, height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioFilled: { borderColor: COLORS.primary },
  radioDot: {
    width: 10, height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
  },

  btnWrap: { alignItems: 'center', gap: SPACING.sm },
  anonNote: {
    color: COLORS.textMuted,
    fontSize: 12,
    textAlign: 'center',
  },
});
