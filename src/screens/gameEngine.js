// ─────────────────────────────────────────────────────────────
//  GAME ENGINE  — pure state transitions, no UI deps
//  Supports 3 clue rounds before voting
// ─────────────────────────────────────────────────────────────

import { pickRandom } from './wordDatabase';

// ── State machine ──────────────────────────────────────────
export const GAME_STATES = {
  LOBBY:          'LOBBY',
  ROLE_REVEAL:    'ROLE_REVEAL',
  CLUE_ROUND:     'CLUE_ROUND',
  VOTING:         'VOTING',
  VOTE_RESULTS:   'VOTE_RESULTS',
  IMPOSTOR_GUESS: 'IMPOSTOR_GUESS',
  GAME_OVER:      'GAME_OVER',
};

// ── Avatar colours ─────────────────────────────────────────
const AVATAR_COLORS = [
  '#FF3366','#FF6B35','#FFD23F','#06D6A0',
  '#118AB2','#A855F7','#EC4899','#14B8A6',
  '#F59E0B','#EF4444','#8B5CF6','#10B981',
];

export function generateGameCode() {
  return Math.random().toString(36).substring(2, 7).toUpperCase();
}

export function createPlayer(name) {
  return {
    id: Math.random().toString(36).substring(2, 9),
    name: name.trim(),
    color: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
    isImpostor: false,
    clues: [],        // one entry per clue round: ['round1clue', 'round2clue', ...]
    votedFor: null,
    votesReceived: 0,
  };
}

// Assign roles & pick word, returns updated game object
export function initRound(game) {
  const { category, word } = pickRandom();
  const players = game.players.map(p => ({
    ...p,
    isImpostor: false,
    clues: [],
    votedFor: null,
    votesReceived: 0,
  }));

  // Pick impostor
  const impostorIdx = Math.floor(Math.random() * players.length);
  players[impostorIdx] = { ...players[impostorIdx], isImpostor: true };

  return {
    ...game,
    players,
    category,
    word,
    state: GAME_STATES.ROLE_REVEAL,
    currentPlayerIndex: 0,
    revealIndex: 0,         // which player is currently seeing their role card
    clueRound: 1,           // current clue round (1, 2, or 3)
    totalClueRounds: 3,
    votes: {},
    impostorGuess: null,
    winner: null,
    round: (game.round || 0) + 1,
  };
}

// Submit a clue for the current player, advance turn or round
export function submitClue(game, clue) {
  // Save clue for this player at this round index
  const players = game.players.map((p, i) => {
    if (i !== game.currentPlayerIndex) return p;
    const clues = [...(p.clues || [])];
    clues[game.clueRound - 1] = clue.trim();
    return { ...p, clues };
  });

  const nextIdx = game.currentPlayerIndex + 1;
  const allPlayersClued = nextIdx >= players.length;

  // Still players left in this clue round
  if (!allPlayersClued) {
    return { ...game, players, currentPlayerIndex: nextIdx };
  }

  // This clue round is done — check if more rounds remain
  const nextClueRound = game.clueRound + 1;
  const allRoundsDone = nextClueRound > game.totalClueRounds;

  if (allRoundsDone) {
    // All 3 rounds finished -> go to voting
    return {
      ...game,
      players,
      currentPlayerIndex: 0,
      state: GAME_STATES.VOTING,
    };
  }

  // More rounds remain — pass back through reveal so everyone sees their word again
  return {
    ...game,
    players,
    currentPlayerIndex: 0,
    revealIndex: 0,
    clueRound: nextClueRound,
    state: GAME_STATES.ROLE_REVEAL,
  };
}

// Cast a vote: voterId -> suspectId
export function castVote(game, voterId, suspectId) {
  const votes = { ...game.votes, [voterId]: suspectId };
  const players = game.players;
  const totalVoters = players.length;
  const totalVotes = Object.keys(votes).length;

  if (totalVotes < totalVoters) {
    return { ...game, votes };
  }

  // Tally votes
  const tally = {};
  Object.values(votes).forEach(id => { tally[id] = (tally[id] || 0) + 1; });
  const maxVotes = Math.max(...Object.values(tally));
  const mostVoted = players.find(p => tally[p.id] === maxVotes);
  const updatedPlayers = players.map(p => ({ ...p, votesReceived: tally[p.id] || 0 }));

  return {
    ...game,
    votes,
    players: updatedPlayers,
    mostVotedId: mostVoted?.id ?? null,
    state: GAME_STATES.VOTE_RESULTS,
  };
}

// After vote reveal — decide next state
export function resolveVote(game) {
  const impostor = game.players.find(p => p.isImpostor);
  const caughtImpostor = game.mostVotedId === impostor.id;

  if (caughtImpostor) {
    return { ...game, state: GAME_STATES.IMPOSTOR_GUESS };
  } else {
    return { ...game, winner: 'IMPOSTOR', state: GAME_STATES.GAME_OVER };
  }
}

// Impostor submits their word guess
export function submitImpostorGuess(game, guess) {
  const correct = guess.trim().toLowerCase() === game.word.toLowerCase();
  const winner = correct ? 'IMPOSTOR' : 'CIVILIANS';
  return {
    ...game,
    impostorGuess: guess.trim(),
    winner,
    state: GAME_STATES.GAME_OVER,
  };
}

// Move role reveal to next player; when all done -> start clue round
export function advanceReveal(game) {
  const next = game.revealIndex + 1;
  if (next >= game.players.length) {
    return { ...game, state: GAME_STATES.CLUE_ROUND, revealIndex: 0 };
  }
  return { ...game, revealIndex: next };
}

export function getImpostor(game) {
  return game.players.find(p => p.isImpostor);
}

export function getCurrentPlayer(game) {
  return game.players[game.currentPlayerIndex];
}
