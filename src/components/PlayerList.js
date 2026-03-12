// ─────────────────────────────────────────────────────────────
//  PLAYER LIST  — used in lobby + voting
// ─────────────────────────────────────────────────────────────

import React from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { Avatar } from './UI';
import { COLORS, SPACING, RADIUS } from '../utils/theme';

export default function PlayerList({
  players,
  onSelect,           // optional: tap to vote
  selectedId,         // currently selected vote target
  showVotes = false,  // show vote tallies
  disabledIds = [],   // can't vote for these
  highlightId,        // highlight one player (impostor reveal)
  currentTurnId,      // highlight whose turn it is
}) {
  return (
    <FlatList
      data={players}
      keyExtractor={p => p.id}
      scrollEnabled={false}
      contentContainerStyle={styles.list}
      renderItem={({ item: p }) => {
        const selected  = selectedId === p.id;
        const highlight = highlightId === p.id;
        const isTurn    = currentTurnId === p.id;
        const disabled  = disabledIds.includes(p.id);

        return (
          <TouchableOpacity
            onPress={() => !disabled && onSelect?.(p.id)}
            activeOpacity={onSelect ? 0.7 : 1}
            disabled={!onSelect}
          >
            <View style={[
              styles.row,
              selected  && styles.rowSelected,
              highlight && styles.rowHighlight,
              isTurn    && styles.rowTurn,
              disabled  && styles.rowDisabled,
            ]}>
              {/* Avatar */}
              <View style={styles.avatarWrap}>
                <Avatar name={p.name} color={p.color} size={44} />
                {isTurn && <View style={styles.turnDot} />}
              </View>

              {/* Name */}
              <Text style={[styles.name, (selected || highlight) && styles.nameActive]}>
                {p.name}
              </Text>

              {/* Right side */}
              <View style={styles.right}>
                {showVotes && (
                  <View style={styles.votePill}>
                    <Text style={styles.voteNum}>{p.votesReceived || 0}</Text>
                    <Text style={styles.voteLabel}> votes</Text>
                  </View>
                )}
                {selected && !showVotes && (
                  <Text style={styles.checkmark}>✓</Text>
                )}
                {highlight && (
                  <Text style={styles.skull}>💀</Text>
                )}
              </View>
            </View>
          </TouchableOpacity>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    gap: SPACING.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    gap: SPACING.md,
  },
  rowSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryGlow,
  },
  rowHighlight: {
    borderColor: COLORS.gold,
    backgroundColor: 'rgba(255,210,63,0.12)',
  },
  rowTurn: {
    borderColor: COLORS.accent,
    backgroundColor: COLORS.accentGlow,
  },
  rowDisabled: {
    opacity: 0.4,
  },
  avatarWrap: {
    position: 'relative',
  },
  turnDot: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.accent,
    borderWidth: 2,
    borderColor: COLORS.bg,
  },
  name: {
    flex: 1,
    color: COLORS.textPrimary,
    fontSize: 17,
    fontWeight: '700',
  },
  nameActive: {
    color: '#fff',
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  votePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgElevated,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
  },
  voteNum: {
    color: COLORS.primary,
    fontWeight: '900',
    fontSize: 15,
  },
  voteLabel: {
    color: COLORS.textMuted,
    fontSize: 12,
  },
  checkmark: {
    color: COLORS.primary,
    fontSize: 20,
    fontWeight: '900',
  },
  skull: {
    fontSize: 20,
  },
});
