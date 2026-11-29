import { PHASE } from './constants';
import { botTurn } from './bot';
import { startRound } from './game';

// Safety limits so a bug could never freeze the app in an endless loop.
const MAX_TURNS_PER_ROUND = 3000;
const MAX_ROUNDS = 300;

/**
 * Plays the current round to its end using bot decisions for EVERY player.
 * @param {object} state a state in the 'playing' phase
 * @param {() => number} [rng]
 * @returns {object} state in 'roundOver' or 'gameOver'
 */
export function simulateRound(state, rng = Math.random) {
  let s = state;
  let turns = 0;
  while (s.phase === PHASE.PLAYING && turns < MAX_TURNS_PER_ROUND) {
    s = botTurn(s, rng);
    turns++;
  }
  return s;
}

/**
 * Fast-forwards a whole game to its end, bot against bot.
 * Used when the human is eliminated: we still want a final winner and standings
 * (design choice documented in DESIGN_DECISIONS.md).
 * @param {object} state any state
 * @param {() => number} [rng]
 * @returns {object} state with phase 'gameOver'
 */
export function simulateToEnd(state, rng = Math.random) {
  let s = state;
  let rounds = 0;
  while (s.phase !== PHASE.GAME_OVER && rounds < MAX_ROUNDS) {
    if (s.phase === PHASE.ROUND_OVER) s = startRound(s, rng);
    s = simulateRound(s, rng);
    rounds++;
  }
  return s;
}
