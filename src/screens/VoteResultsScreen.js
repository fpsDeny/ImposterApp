// ─────────────────────────────────────────────────────────────
//  VOTE RESULTS SCREEN
//  Show vote tallies → reveal most-voted → advance to next state
// ─────────────────────────────────────────────────────────────

import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Screen, PrimaryButton, Avatar, Card } from '../components/UI';
import { COLORS, SPACING, RADIUS } from '../utils/theme';
import { resolveVote, getImpostor } from '../utils/gameEngine';

export default function VoteResultsScreen({ game, onGameUpdate }) {
  const [phase, setPhase] = useState('tallying'); // tallying → revealed
  const barAnims = useRef(
    game.players.reduce((acc, p) => {
      acc[p.id] = new Animated.Value(0);
      return acc;
    }, {})
  ).current;

  const mostVoted  = game.players.find(p => p.id === game.mostVotedId);
  const impostor   = getImpostor(game);
  const isCorrect  = game.mostVotedId === impostor?.id;

  // Animate bars in
  useEffect(() => {
    const maxVotes = Math.max(...game.players.map(p => p.votesReceived));
    const anims = game.players.map(p =>
      Animated.timing(barAnims[p.id], {
        toValue: maxVotes > 0 ? p.votesReceived / maxVotes : 0,
        duration: 800,
        delay: 200,
        useNativeDriver: false,
      })
    );
    Animated.stagger(120, anims).start(() => {
      setTimeout(() => setPhase('revealed'), 500);
    });
  }, []);

  const advance = () => {
    const updated = resolveVote(game);
    onGameUpdate(updated);
  };

  const sorted = [...game.players].sort((a, b) => b.votesReceived - a.votesReceived);

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.titleEmoji}>📊</Text>
          <Text style={styles.title}>VOTE RESULTS</Text>
        </View>

        {/* Bar chart */}
        <Card style={styles.chart}>
          {sorted.map((p) => {
            const isMostVoted = p.id === game.mostVotedId;
            return (
              <View key={p.id} style={styles.barRow}>
                <Avatar name={p.name} color={p.color} size={32} />
                <Text style={[styles.barName, isMostVoted && styles.barNameTop]}>
                  {p.name}
                </Text>
                <View style={styles.barTrack}>
                  <Animated.View
                    style={[
                      styles.barFill,
                      {
                        width: barAnims[p.id].interpolate({
                          inputRange: [0, 1],
                          outputRange: ['0%', '100%'],
                        }),
                        backgroundColor: isMostVoted ? COLORS.primary : COLORS.accent,
                      },
                    ]}
                  />
                </View>
                <Text style={[styles.barCount, isMostVoted && { color: COLORS.primary }]}>
                  {p.votesReceived}
                </Text>
              </View>
            );
          })}
        </Card>

        {/* Reveal */}
        {phase === 'revealed' && mostVoted && (
          <Animated.View>
            <LinearGradient
              colors={[COLORS.primary + 'AA', COLORS.bgCard]}
              style={styles.revealCard}
            >
              <Text style={styles.revealEmoji}>🎯</Text>
              <Text style={styles.revealTitle}>MOST SUSPECTED</Text>
              <Avatar
                name={mostVoted.name}
                color={mostVoted.color}
                size={80}
                style={{ marginVertical: SPACING.md }}
              />
              <Text style={[styles.revealName, { color: mostVoted.color }]}>
                {mostVoted.name}
              </Text>
              <Text style={styles.revealSub}>
                received {mostVoted.votesReceived} vote{mostVoted.votesReceived !== 1 ? 's' : ''}
              </Text>

              <View style={styles.divider} />

              {isCorrect ? (
                <View style={styles.correctBox}>
                  <Text style={styles.correctText}>
                    🕵️ This IS the Impostor!{'\n'}
                    But they get one last chance to guess the word…
                  </Text>
                </View>
              ) : (
                <View style={styles.wrongBox}>
                  <Text style={styles.wrongText}>
                    😈 This is NOT the Impostor!{'\n'}
                    The Impostor wins!
                  </Text>
                </View>
              )}
            </LinearGradient>

            <View style={styles.btnWrap}>
              <PrimaryButton
                label={isCorrect ? "Impostor's Last Chance →" : "See Final Results →"}
                onPress={advance}
              />
            </View>
          </Animated.View>
        )}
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
  header: { alignItems: 'center', gap: SPACING.xs },
  titleEmoji: { fontSize: 48 },
  title: {
    color: COLORS.textPrimary,
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: 3,
  },

  chart: { gap: SPACING.md },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  barName: {
    width: 70,
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  barNameTop: { color: COLORS.textPrimary, fontWeight: '800' },
  barTrack: {
    flex: 1,
    height: 10,
    backgroundColor: COLORS.bgElevated,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: RADIUS.full,
  },
  barCount: {
    width: 24,
    color: COLORS.textMuted,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'right',
  },

  revealCard: {
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.primary + '60',
  },
  revealEmoji: { fontSize: 40 },
  revealTitle: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
    marginTop: SPACING.sm,
  },
  revealName: {
    fontSize: 30,
    fontWeight: '900',
  },
  revealSub: {
    color: COLORS.textMuted,
    fontSize: 14,
    marginTop: 4,
  },
  divider: {
    width: 48,
    height: 2,
    backgroundColor: COLORS.border,
    borderRadius: 1,
    marginVertical: SPACING.lg,
  },
  correctBox: {
    backgroundColor: 'rgba(6,214,160,0.1)',
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.success,
  },
  correctText: {
    color: COLORS.success,
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 22,
  },
  wrongBox: {
    backgroundColor: 'rgba(255,51,102,0.1)',
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  wrongText: {
    color: COLORS.primary,
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 22,
  },
  btnWrap: { alignItems: 'center', marginTop: SPACING.lg },
});
