// ─────────────────────────────────────────────────────────────
//  IMPOSTOR GUESS SCREEN
//  Caught impostor gets ONE chance to guess the secret word
// ─────────────────────────────────────────────────────────────

import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, StyleSheet,
  Animated, KeyboardAvoidingView, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Screen, PrimaryButton, Avatar } from '../components/UI';
import { COLORS, SPACING, RADIUS } from '../utils/theme';
import { submitImpostorGuess, getImpostor } from '../utils/gameEngine';

export default function ImpostorGuessScreen({ game, onGameUpdate }) {
  const [guess, setGuess]       = useState('');
  const [submitted, setSubmitted] = useState(false);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim  = useRef(new Animated.Value(0)).current;

  const impostor = getImpostor(game);

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.06, duration: 900, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1,    duration: 900, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const handleSubmit = () => {
    if (!guess.trim() || submitted) return;
    setSubmitted(true);
    const updated = submitImpostorGuess(game, guess.trim());
    onGameUpdate(updated);
  };

  return (
    <Screen>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
          {/* Dramatic header */}
          <LinearGradient
            colors={[COLORS.primary, COLORS.accent]}
            style={styles.headerGrad}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          >
            <Animated.Text
              style={[styles.headerEmoji, { transform: [{ scale: pulseAnim }] }]}
            >
              🎭
            </Animated.Text>
            <Text style={styles.headerTitle}>LAST CHANCE</Text>
            <Text style={styles.headerSub}>
              The Impostor has been caught...{'\n'}but can still win!
            </Text>
          </LinearGradient>

          {/* Impostor card */}
          <View style={styles.impostorRow}>
            {impostor && (
              <Avatar name={impostor.name} color={impostor.color} size={56} />
            )}
            <View>
              <Text style={styles.impostorLabel}>THE IMPOSTOR</Text>
              <Text style={[styles.impostorName, { color: impostor?.color }]}>
                {impostor?.name}
              </Text>
            </View>
          </View>

          {/* Category hint */}
          <View style={styles.hintBox}>
            <Text style={styles.hintLabel}>CATEGORY</Text>
            <Text style={styles.hintValue}>{game.category}</Text>
            <Text style={styles.hintSub}>
              What was the secret word? One guess.
            </Text>
          </View>

          {/* Guess input */}
          <View style={styles.inputWrap}>
            <Text style={styles.inputLabel}>YOUR GUESS</Text>
            <TextInput
              style={styles.input}
              value={guess}
              onChangeText={setGuess}
              placeholder="Type the word…"
              placeholderTextColor={COLORS.textMuted}
              maxLength={30}
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
              autoFocus
              autoCorrect={false}
              editable={!submitted}
            />
          </View>

          <PrimaryButton
            label={submitted ? '⏳ Revealing…' : '🎯  Submit Final Guess'}
            onPress={handleSubmit}
            disabled={!guess.trim() || submitted}
            color={COLORS.primary}
            style={styles.btn}
          />

          <Text style={styles.stakes}>
            Correct → Impostor wins 😈{'\n'}Wrong → Civilians win 🎉
          </Text>
        </Animated.View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: SPACING.lg,
    paddingTop: 0,
    gap: SPACING.lg,
    justifyContent: 'center',
  },
  headerGrad: {
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    alignItems: 'center',
    gap: SPACING.sm,
  },
  headerEmoji: { fontSize: 64 },
  headerTitle: {
    color: '#fff',
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: 4,
  },
  headerSub: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
  impostorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },
  impostorLabel: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
  },
  impostorName: {
    fontSize: 22,
    fontWeight: '900',
    marginTop: 2,
  },
  hintBox: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 4,
  },
  hintLabel: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
  },
  hintValue: {
    color: COLORS.textPrimary,
    fontSize: 26,
    fontWeight: '900',
  },
  hintSub: {
    color: COLORS.textMuted,
    fontSize: 13,
    marginTop: 4,
  },
  inputWrap: { gap: SPACING.xs },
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
    fontSize: 24,
    fontWeight: '800',
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    textAlign: 'center',
    letterSpacing: 1,
  },
  btn: { alignSelf: 'center' },
  stakes: {
    color: COLORS.textMuted,
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 20,
  },
});
