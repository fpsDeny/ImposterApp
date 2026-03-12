// ─────────────────────────────────────────────────────────────
//  APP.JS  — Root component, state machine, screen router
//  Game states: LOBBY → ROLE_REVEAL → CLUE_ROUND →
//               VOTING → VOTE_RESULTS → IMPOSTOR_GUESS → GAME_OVER
// ─────────────────────────────────────────────────────────────

import React, { useState, useCallback } from 'react';
import { StatusBar, View, StyleSheet, AppRegistry } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { GAME_STATES, initRound, generateGameCode } from './src/utils/gameEngine';
import { COLORS } from './src/utils/theme';

// Screens
import LobbyScreen        from './src/screens/LobbyScreen';
import RoleRevealScreen   from './src/screens/RoleRevealScreen';
import ClueRoundScreen    from './src/screens/ClueRoundScreen';
import VotingScreen       from './src/screens/VotingScreen';
import VoteResultsScreen  from './src/screens/VoteResultsScreen';
import ImpostorGuessScreen from './src/screens/ImpostorGuessScreen';
import GameOverScreen     from './src/screens/GameOverScreen';

export default function App() {
  const [game, setGame] = useState(null);

  // ── Start a new game from lobby ────────────────────────────
  const handleStartGame = useCallback((players) => {
    const newGame = initRound({
      code: generateGameCode(),
      players,
      round: 0,
    });
    setGame(newGame);
  }, []);

  // ── Generic game state update ──────────────────────────────
  const handleGameUpdate = useCallback((updatedGame) => {
    setGame(updatedGame);
  }, []);

  // ── Play Again — keep same players, new round ──────────────
  const handlePlayAgain = useCallback(() => {
    if (!game) return;
    const newGame = initRound({
      ...game,
      players: game.players, // same people
    });
    setGame(newGame);
  }, [game]);

  // ── Return to main menu ────────────────────────────────────
  const handleMainMenu = useCallback(() => {
    setGame(null);
  }, []);

  // ── Route to correct screen ────────────────────────────────
  const renderScreen = () => {
    if (!game) {
      return <LobbyScreen onStartGame={handleStartGame} />;
    }

    switch (game.state) {
      case GAME_STATES.ROLE_REVEAL:
        return (
          <RoleRevealScreen
            game={game}
            onGameUpdate={handleGameUpdate}
          />
        );

      case GAME_STATES.CLUE_ROUND:
        return (
          <ClueRoundScreen
            game={game}
            onGameUpdate={handleGameUpdate}
          />
        );

      case GAME_STATES.VOTING:
        return (
          <VotingScreen
            game={game}
            onGameUpdate={handleGameUpdate}
          />
        );

      case GAME_STATES.VOTE_RESULTS:
        return (
          <VoteResultsScreen
            game={game}
            onGameUpdate={handleGameUpdate}
          />
        );

      case GAME_STATES.IMPOSTOR_GUESS:
        return (
          <ImpostorGuessScreen
            game={game}
            onGameUpdate={handleGameUpdate}
          />
        );

      case GAME_STATES.GAME_OVER:
        return (
          <GameOverScreen
            game={game}
            onPlayAgain={handlePlayAgain}
            onMainMenu={handleMainMenu}
          />
        );

      default:
        return <LobbyScreen onStartGame={handleStartGame} />;
    }
  };

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <SafeAreaProvider>
        <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />
        <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
          {renderScreen()}
        </SafeAreaView>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
});

AppRegistry.registerComponent('main', () => App);