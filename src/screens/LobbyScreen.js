// ─────────────────────────────────────────────────────────────
//  LOBBY SCREEN
//  • Add players (4–12)
//  • Show player list with avatars
//  • Host taps "Start Game" when ready
// ─────────────────────────────────────────────────────────────

import React, { useState, useRef } from 'react';
import {
  View, Text, TextInput, ScrollView,
  StyleSheet, Animated, KeyboardAvoidingView,
  Platform, TouchableOpacity, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Screen, PrimaryButton, GhostButton, Avatar, Card, Heading, SubHeading } from '../components/UI';
import { COLORS, SPACING, RADIUS } from '../utils/theme';
import { createPlayer } from '../utils/gameEngine';

export default function LobbyScreen({ onStartGame }) {
  const [players, setPlayers] = useState([]);
  const [inputName, setInputName] = useState('');
  const inputRef = useRef();
  const shake = useRef(new Animated.Value(0)).current;

  const doShake = () => {
    Animated.sequence([
      Animated.timing(shake, { toValue: 10, duration: 60, useNativeDriver: true }),
      Animated.timing(shake, { toValue: -10, duration: 60, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 6, duration: 60, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();
  };

  const addPlayer = () => {
    const name = inputName.trim();
    if (!name) { doShake(); return; }
    if (players.length >= 12) {
      Alert.alert('Max players', 'Up to 12 players allowed.'); return;
    }
    if (players.find(p => p.name.toLowerCase() === name.toLowerCase())) {
      Alert.alert('Name taken', 'Choose a different name.'); doShake(); return;
    }
    setPlayers(prev => [...prev, createPlayer(name)]);
    setInputName('');
    inputRef.current?.focus();
  };

  const removePlayer = (id) => {
    setPlayers(prev => prev.filter(p => p.id !== id));
  };

  const canStart = players.length >= 4;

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
            <LinearGradient
              colors={[COLORS.primary, COLORS.accent]}
              style={styles.titleGradientBg}
            >
              <Text style={styles.titleEmoji}>🕵️</Text>
            </LinearGradient>
            <Text style={styles.gameTitle}>IMPOSTOR</Text>
            <Text style={styles.tagline}>Who is lying among you?</Text>
          </View>

          {/* Add player input */}
          <Card style={styles.inputCard}>
            <Text style={styles.inputLabel}>ADD PLAYER</Text>
            <Animated.View style={[
              styles.inputRow,
              { transform: [{ translateX: shake }] },
            ]}>
              <TextInput
                ref={inputRef}
                style={styles.input}
                value={inputName}
                onChangeText={setInputName}
                placeholder="Enter name…"
                placeholderTextColor={COLORS.textMuted}
                maxLength={18}
                returnKeyType="done"
                onSubmitEditing={addPlayer}
                autoCorrect={false}
              />
              <TouchableOpacity onPress={addPlayer} style={styles.addBtn}>
                <LinearGradient
                  colors={[COLORS.primary, COLORS.accent]}
                  style={styles.addBtnGrad}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                >
                  <Text style={styles.addBtnText}>+</Text>
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>
          </Card>

          {/* Player count badge */}
          {players.length > 0 && (
            <View style={styles.countRow}>
              <View style={styles.countBadge}>
                <Text style={styles.countText}>
                  {players.length} / 12 players
                </Text>
              </View>
              {!canStart && (
                <Text style={styles.needMore}>
                  Need {4 - players.length} more
                </Text>
              )}
            </View>
          )}

          {/* Player list */}
          {players.length > 0 && (
            <View style={styles.playerGrid}>
              {players.map((p, i) => (
                <Animated.View
                  key={p.id}
                  style={styles.playerChip}
                >
                  <Avatar name={p.name} color={p.color} size={36} />
                  <Text style={styles.playerChipName} numberOfLines={1}>
                    {p.name}
                  </Text>
                  <TouchableOpacity
                    onPress={() => removePlayer(p.id)}
                    style={styles.removeBtn}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Text style={styles.removeBtnText}>×</Text>
                  </TouchableOpacity>
                </Animated.View>
              ))}
            </View>
          )}

          {/* Empty state */}
          {players.length === 0 && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>👥</Text>
              <Text style={styles.emptyText}>Add 4–12 players to start</Text>
              <Text style={styles.emptyHint}>Pass the phone around!</Text>
            </View>
          )}

          {/* How to play */}
          <Card style={styles.rulesCard}>
            <Text style={styles.rulesTitle}>HOW TO PLAY</Text>
            <Text style={styles.ruleItem}>🎯 Everyone gets a secret word — except the Impostor</Text>
            <Text style={styles.ruleItem}>💬 Take turns giving one-word clues</Text>
            <Text style={styles.ruleItem}>🗳️ Vote on who you think the Impostor is</Text>
            <Text style={styles.ruleItem}>🔍 Catch them — or they might guess the word!</Text>
          </Card>

          {/* Start button */}
          <View style={styles.startWrap}>
            <PrimaryButton
              label={canStart ? '🎮  START GAME' : `Need ${4 - players.length} more players`}
              onPress={() => onStartGame(players)}
              disabled={!canStart}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: SPACING.lg,
    paddingTop: 60,
    paddingBottom: 40,
    gap: SPACING.lg,
  },
  header: {
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  titleGradientBg: {
    width: 80,
    height: 80,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  titleEmoji: {
    fontSize: 40,
  },
  gameTitle: {
    fontSize: 48,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: 6,
    textShadowColor: COLORS.primary,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  tagline: {
    color: COLORS.textSecondary,
    fontSize: 15,
    fontStyle: 'italic',
  },
  inputCard: {
    gap: SPACING.sm,
  },
  inputLabel: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
  },
  inputRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.bgElevated,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    color: COLORS.textPrimary,
    fontSize: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  addBtn: {
    borderRadius: RADIUS.md,
    overflow: 'hidden',
  },
  addBtnGrad: {
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addBtnText: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '300',
    lineHeight: 32,
  },
  countRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  countBadge: {
    backgroundColor: COLORS.accent + '30',
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderWidth: 1,
    borderColor: COLORS.accent,
  },
  countText: {
    color: COLORS.accent,
    fontWeight: '700',
    fontSize: 13,
  },
  needMore: {
    color: COLORS.textMuted,
    fontSize: 13,
  },
  playerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  playerChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingLeft: 4,
    paddingRight: SPACING.sm,
    paddingVertical: 4,
    gap: SPACING.xs,
    maxWidth: 160,
  },
  playerChipName: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '700',
    flexShrink: 1,
  },
  removeBtn: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.bgElevated,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeBtnText: {
    color: COLORS.textMuted,
    fontSize: 16,
    lineHeight: 18,
    fontWeight: '300',
  },
  emptyState: {
    alignItems: 'center',
    padding: SPACING.xxl,
    gap: SPACING.sm,
  },
  emptyEmoji: { fontSize: 48 },
  emptyText: { color: COLORS.textSecondary, fontSize: 16, fontWeight: '700' },
  emptyHint:  { color: COLORS.textMuted, fontSize: 13 },
  rulesCard: {
    gap: SPACING.sm,
  },
  rulesTitle: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 4,
  },
  ruleItem: {
    color: COLORS.textSecondary,
    fontSize: 14,
    lineHeight: 22,
  },
  startWrap: {
    alignItems: 'center',
    marginTop: SPACING.md,
  },
});
