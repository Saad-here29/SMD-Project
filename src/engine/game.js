import {
  ACE_PENALTY,
  BOT_NAMES,
  DRAW2_PENALTY,
  ELIMINATION_SCORE,
  HAND_SIZE,
  PENALTY,
  PHASE,
  SUITS,
} from './constants';
import { createDeck, handPoints, isBadStartCard, shuffle } from './cards';
import { getPlayableCards, isCardPlayable } from './rules';

/*
 * GAME ENGINE - pure functions, no React.
 * Every function takes the current state and returns a NEW state (the old one is
 * never edited). That is what lets React notice a change and re-render, and it
 * also makes the engine easy to unit-test.
 *
 * State shape (full explanation in docs/GAME_FLOW.md):
 *  players[]      { id, name, isHuman, hand[], total, roundPoints, eliminated, eliminatedInRound }
 *  drawPile[]     cards to draw from (next card = last element)
 *  discardPile[]  played cards (top card = last element)
 *  current        index of the player whose turn it is
 *  demandedSuit   suit named after a Jack, or null
 *  penalty        { type: 'draw2'|'ace'|'skip', amount? } facing the current player, or null
 *  phase          'playing' | 'roundOver' | 'gameOver'
 *  round          round number starting at 1
 *  roundWinner    index of the player who ended the round
 *  gameWinner     index of the overall winner (only when phase = 'gameOver')
 *  passStreak     how many turns in a row nobody could draw (used to detect a stalemate)
 *  lastEvent      small description of the last action (the UI uses it for animations/log)
 *  roundHistory[] one entry per finished round
 */

/** Copies the state one level deep so we can safely modify the copy. */
function copyState(state) {
  return {
    ...state,
    players: state.players.map((p) => ({ ...p, hand: [...p.hand] })),
    drawPile: [...state.drawPile],
    discardPile: [...state.discardPile],
    roundHistory: [...state.roundHistory],
  };
}

/** Players still in the game. */
function activePlayers(state) {
  return state.players.filter((p) => !p.eliminated);
}

/**
 * Index of the next player who is still in the game (play goes one way only).
 * @param {Array} players
 * @param {number} from index to start counting after
 * @returns {number}
 */
export function nextActiveIndex(players, from) {
  let i = from;
  do {
    i = (i + 1) % players.length;
  } while (players[i].eliminated);
  return i;
}

/** The top card of the discard pile. */
export function getTopCard(state) {
  return state.discardPile[state.discardPile.length - 1];
}

/**
 * When the draw pile is empty: keep the top card and shuffle the rest of the
 * discards into a new draw pile. Does nothing if there is nothing to reshuffle.
 * (Modifies the copy `s` that the caller already made.)
 */
function reshuffleIfNeeded(s, rng) {
  if (s.drawPile.length > 0 || s.discardPile.length <= 1) return;
  const top = s.discardPile[s.discardPile.length - 1];
  const rest = s.discardPile.slice(0, -1);
  s.drawPile = shuffle(rest, rng);
  s.discardPile = [top];
}

/**
 * Gives `count` cards to a player. If the deck and discards run dry we give as
 * many as we can and stop - the game never crashes.
 * @returns {number} how many cards were really drawn
 */
function drawCards(s, playerIndex, count, rng) {
  let drawn = 0;
  for (let i = 0; i < count; i++) {
    reshuffleIfNeeded(s, rng);
    if (s.drawPile.length === 0) break;
    s.players[playerIndex].hand.push(s.drawPile.pop());
    drawn++;
  }
  return drawn;
}

/**
 * Creates a new game and deals round 1.
 * @param {{playerName: string, opponents: number}} settings opponents is 1-5
 * @param {() => number} [rng]
 * @returns {object} state
 */
export function createGame({ playerName, opponents }, rng = Math.random) {
  const players = [{ id: 0, name: playerName || 'You', isHuman: true }];
  for (let i = 0; i < opponents; i++) {
    players.push({ id: i + 1, name: BOT_NAMES[i], isHuman: false });
  }
  const state = {
    players: players.map((p) => ({
      ...p,
      hand: [],
      total: 0,
      roundPoints: 0,
      eliminated: false,
      eliminatedInRound: null,
    })),
    drawPile: [],
    discardPile: [],
    current: 0,
    demandedSuit: null,
    penalty: null,
    phase: PHASE.PLAYING,
    round: 0,
    roundWinner: null,
    gameWinner: null,
    passStreak: 0,
    lastEvent: null,
    roundHistory: [],
  };
  return startRound(state, rng);
}

/**
 * Starts the next round: shuffles, deals 7 cards each, flips a neutral start card
 * and chooses who plays first.
 * @param {object} state
 * @param {() => number} [rng]
 * @returns {object} new state
 */
export function startRound(state, rng = Math.random) {
  const s = copyState(state);
  s.round += 1;
  s.phase = PHASE.PLAYING;
  s.penalty = null;
  s.demandedSuit = null;
  s.passStreak = 0;
  s.roundWinner = null;
  s.lastEvent = { type: 'deal' };

  // Who starts? Round 1: the human (seat 0). Later: fewest points last round, tie -> lowest seat.
  if (s.round === 1) {
    s.current = 0;
  } else {
    let best = null;
    s.players.forEach((p, i) => {
      if (p.eliminated) return;
      if (best === null || p.roundPoints < s.players[best].roundPoints) best = i;
    });
    s.current = best;
  }

  const deck = shuffle(createDeck(), rng);
  s.players.forEach((p) => {
    p.hand = [];
  });
  // Deal 7 cards each, one at a time around the table (like real dealing).
  for (let n = 0; n < HAND_SIZE; n++) {
    s.players.forEach((p) => {
      if (!p.eliminated) p.hand.push(deck.pop());
    });
  }

  // Flip the start card. If it is a special card (2, J, A, 7H) it goes to the BOTTOM
  // of the deck (index 0, because the "top" of our array is the end) and we flip again.
  // The loop is capped so it can never run forever.
  let start = deck.pop();
  let guard = deck.length;
  while (isBadStartCard(start) && guard-- > 0) {
    deck.unshift(start);
    start = deck.pop();
  }
  s.discardPile = [start];
  s.drawPile = deck;
  return s;
}

/**
 * Cards the CURRENT player may play right now (used by the UI and the bot).
 * @param {object} state
 * @returns {Array}
 */
export function getPlayableForCurrent(state) {
  if (state.phase !== PHASE.PLAYING) return [];
  const hand = state.players[state.current].hand;
  return getPlayableCards(hand, getTopCard(state), state.demandedSuit, state.penalty);
}

/**
 * Plays one card from the current player's hand.
 * Invalid moves return the SAME state object, so the UI can simply ignore them.
 * @param {object} state
 * @param {string} cardId e.g. "7H"
 * @param {string} [chosenSuit] required for a Jack ('S'|'H'|'D'|'C')
 * @param {() => number} [rng] used only if a last-card penalty needs a reshuffle
 * @returns {object} new state
 */
export function playCard(state, cardId, chosenSuit, rng = Math.random) {
  if (state.phase !== PHASE.PLAYING) return state;
  const player = state.players[state.current];
  const card = player.hand.find((c) => c.id === cardId);
  if (!card) return state;
  if (!isCardPlayable(card, getTopCard(state), state.demandedSuit, state.penalty)) return state;
  if (card.rank === 'J' && !SUITS.includes(chosenSuit)) return state;

  const s = copyState(state);
  const me = s.current;
  s.players[me].hand = s.players[me].hand.filter((c) => c.id !== cardId);
  s.discardPile.push(card);
  s.passStreak = 0;
  s.demandedSuit = null; // a Jack's demand only lasts until the next card is played
  s.lastEvent = { type: 'play', player: me, card, chosenSuit: chosenSuit || null };

  // The 7 of Hearts ends the round straight away; the player's leftover cards still count.
  if (card.id === '7H') return endRound(s, me);

  // Work out the effect of the card. `incoming` is the penalty that was facing me.
  const incoming = state.penalty;
  let penalty = null;
  if (card.rank === '2') {
    const already = incoming && incoming.type === PENALTY.DRAW2 ? incoming.amount : 0;
    penalty = { type: PENALTY.DRAW2, amount: already + DRAW2_PENALTY }; // stack: 2, 4, 6...
  } else if (card.id === 'AS') {
    penalty = { type: PENALTY.ACE, amount: ACE_PENALTY };
  } else if (card.rank === 'A' && incoming && incoming.type === PENALTY.ACE) {
    penalty = { type: PENALTY.ACE, amount: incoming.amount }; // passed on, never grows
  } else if (card.rank === '8') {
    penalty = { type: PENALTY.SKIP }; // passes on if the next player also has an 8
  } else if (card.rank === 'J') {
    s.demandedSuit = chosenSuit;
  }
  s.penalty = penalty;

  const next = nextActiveIndex(s.players, me);

  // Emptied the hand -> round over. A pending draw penalty (2 or Ace) still hits the next
  // player first - they are not allowed to answer it. A skip has no effect after the end.
  if (s.players[me].hand.length === 0) {
    if (penalty && penalty.type !== PENALTY.SKIP) {
      drawCards(s, next, penalty.amount, rng);
    }
    s.penalty = null;
    return endRound(s, me);
  }

  s.current = next;
  return s;
}

/**
 * Draws ONE card voluntarily. The turn ends and the drawn card cannot be played now.
 * Not allowed while a penalty is pending (you must answer it or accept it).
 * @param {object} state
 * @param {() => number} [rng] used only if the draw pile must be reshuffled
 * @returns {object} new state
 */
export function drawCard(state, rng = Math.random) {
  if (state.phase !== PHASE.PLAYING || state.penalty) return state;
  const s = copyState(state);
  const me = s.current;
  const drawn = drawCards(s, me, 1, rng);
  s.lastEvent = { type: 'draw', player: me, count: drawn };
  return finishTurnWithoutPlay(s, me, drawn);
}

/**
 * Accepts the pending penalty: draws the cards (2s / Ace) or loses the turn (skip).
 * The turn ends and the card's effect is spent.
 * @param {object} state
 * @param {() => number} [rng]
 * @returns {object} new state
 */
export function acceptPenalty(state, rng = Math.random) {
  if (state.phase !== PHASE.PLAYING || !state.penalty) return state;
  const s = copyState(state);
  const me = s.current;
  const { type, amount } = s.penalty;
  let drawn = 0;
  if (type !== PENALTY.SKIP) drawn = drawCards(s, me, amount, rng);
  s.lastEvent = { type: 'penalty', player: me, kind: type, count: drawn };
  s.penalty = null;
  // A skipped player did not "fail to draw" - only count a stalemate step for real draws.
  return finishTurnWithoutPlay(s, me, type === PENALTY.SKIP ? 1 : drawn);
}

/**
 * Shared ending for draw / accept: moves to the next player and detects a stalemate
 * (everyone in a row unable to draw because no cards exist anywhere).
 */
function finishTurnWithoutPlay(s, me, drawn) {
  s.passStreak = drawn > 0 ? 0 : s.passStreak + 1;
  if (s.passStreak >= activePlayers(s).length) {
    // Nobody can do anything. Rare; end the round, fewest hand points wins it.
    let best = s.current;
    let bestPts = Infinity;
    s.players.forEach((p, i) => {
      if (p.eliminated) return;
      const pts = handPoints(p.hand);
      if (pts < bestPts) {
        best = i;
        bestPts = pts;
      }
    });
    return endRound(s, best);
  }
  s.current = nextActiveIndex(s.players, me);
  return s;
}

/**
 * Scores the round, applies eliminations and decides whether the whole game is over.
 * `s` is already a private copy, so we edit it directly.
 * @param {object} s
 * @param {number} winnerIndex player who ended the round
 * @returns {object} new state
 */
function endRound(s, winnerIndex) {
  s.roundWinner = winnerIndex;
  s.players.forEach((p) => {
    if (p.eliminated) return;
    p.roundPoints = handPoints(p.hand); // an empty hand is 0
    p.total += p.roundPoints;
  });

  const alive = activePlayers(s);
  const under = alive.filter((p) => p.total < ELIMINATION_SCORE);
  const newlyOut = [];

  if (under.length === 0) {
    // Tie-break: everyone crossed 502 together -> the LOWEST total wins.
    // Ties on total go to the round winner, then the lowest seat.
    const sorted = [...alive].sort(
      (a, b) =>
        a.total - b.total ||
        (b.id === winnerIndex) - (a.id === winnerIndex) ||
        a.id - b.id,
    );
    s.gameWinner = sorted[0].id;
  } else if (under.length === 1) {
    s.gameWinner = under[0].id; // the only player left under 502
  }

  alive.forEach((p) => {
    // The round winner is protected this round, unless the game is already decided.
    const protectedWinner = p.id === winnerIndex && s.gameWinner === null;
    if (p.total >= ELIMINATION_SCORE && !protectedWinner && p.id !== s.gameWinner) {
      p.eliminated = true;
      p.eliminatedInRound = s.round;
      newlyOut.push(p.id);
    }
  });

  s.roundHistory.push({
    round: s.round,
    winner: winnerIndex,
    points: s.players.map((p) => p.roundPoints),
    totals: s.players.map((p) => p.total),
    eliminated: newlyOut,
  });
  s.phase = s.gameWinner === null ? PHASE.ROUND_OVER : PHASE.GAME_OVER;
  s.lastEvent = { type: 'roundEnd', winner: winnerIndex };
  return s;
}

/**
 * Final standings, best first: the winner, then the others by how late they were
 * eliminated (later = better), then by lowest total.
 * @param {object} state
 * @returns {Array<{name: string, total: number, eliminatedInRound: number|null, isHuman: boolean, isWinner: boolean}>}
 */
export function getStandings(state) {
  return state.players
    .map((p) => ({
      name: p.name,
      total: p.total,
      eliminatedInRound: p.eliminatedInRound,
      isHuman: p.isHuman,
      isWinner: p.id === state.gameWinner,
    }))
    .sort((a, b) => {
      if (a.isWinner !== b.isWinner) return a.isWinner ? -1 : 1;
      const ar = a.eliminatedInRound ?? Infinity;
      const br = b.eliminatedInRound ?? Infinity;
      return br - ar || a.total - b.total;
    });
}
