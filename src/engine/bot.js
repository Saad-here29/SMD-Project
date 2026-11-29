import { SUITS } from './constants';
import { cardPoints, handPoints } from './cards';
import { acceptPenalty, drawCard, getPlayableForCurrent, playCard } from './game';

/*
 * COMPUTER OPPONENT - a simple "rules of thumb" bot. There is no randomness here:
 * the same situation always gives the same decision (only the shuffle is random).
 *
 * Priorities, in order:
 *  1. A penalty is pending -> answer it if we hold an answer card, otherwise accept it.
 *  2. Otherwise play the legal card worth the MOST points (get rid of dangerous cards first).
 *  3. Keep the 7 of Hearts until it is useful (see shouldPlaySevenOfHearts).
 *  4. After a Jack, name the suit we hold the most of.
 *  5. Nothing sensible to play -> draw.
 */

/** Do not end the round with the 7 of Hearts while we still hold more than this many points. */
const SEVEN_HEARTS_MAX_LEFTOVER = 40;
/** ...unless our whole hand is this heavy (e.g. 7 of Hearts + Ace of Spades): then end it now.
 *  (The 7 of Hearts alone is already worth 100, so this must be well above that.) */
const SEVEN_HEARTS_PANIC_POINTS = 200;

/**
 * The 7 of Hearts ends the round, but our leftover cards still count against us.
 * So it is only worth playing when little is left, or when holding it is dangerous.
 * @param {Array} hand the bot's whole hand (including the 7 of Hearts)
 * @returns {boolean}
 */
export function shouldPlaySevenOfHearts(hand) {
  const rest = hand.filter((c) => c.id !== '7H');
  return handPoints(rest) <= SEVEN_HEARTS_MAX_LEFTOVER || handPoints(hand) >= SEVEN_HEARTS_PANIC_POINTS;
}

/**
 * Suit the bot holds most of (used when it plays a Jack). Ties follow the SUITS order.
 * @param {Array} cardsLeft the hand AFTER the Jack is removed
 * @returns {string} 'S' | 'H' | 'D' | 'C'
 */
export function chooseSuit(cardsLeft) {
  const counts = { S: 0, H: 0, D: 0, C: 0 };
  cardsLeft.forEach((c) => {
    counts[c.suit] += 1;
  });
  return SUITS.reduce((best, suit) => (counts[suit] > counts[best] ? suit : best), SUITS[0]);
}

/**
 * Decides what the CURRENT player (a bot) should do.
 * @param {object} state game state
 * @returns {{action: 'play', cardId: string, suit?: string} | {action: 'draw'} | {action: 'accept'}}
 */
export function decide(state) {
  const hand = state.players[state.current].hand;
  const legal = getPlayableForCurrent(state);

  // 1) Penalty pending: answer with a card if we can, else take it.
  if (state.penalty) {
    if (legal.length === 0) return { action: 'accept' };
    // Any answer card is fine; prefer the highest points so we shed the heaviest one.
    const answer = [...legal].sort(byPointsThenId)[0];
    return { action: 'play', cardId: answer.id };
  }

  // 2) + 3) Normal turn: candidates are the legal cards, minus a 7 of Hearts we want to keep.
  const candidates = legal.filter((c) => c.id !== '7H' || shouldPlaySevenOfHearts(hand));
  if (candidates.length === 0) return { action: 'draw' };

  const choice = [...candidates].sort(byPointsThenId)[0];
  if (choice.rank === 'J') {
    const rest = hand.filter((c) => c.id !== choice.id);
    return { action: 'play', cardId: choice.id, suit: chooseSuit(rest) };
  }
  return { action: 'play', cardId: choice.id };
}

/** Highest points first; the id breaks ties so the bot is fully predictable. */
function byPointsThenId(a, b) {
  return cardPoints(b) - cardPoints(a) || a.id.localeCompare(b.id);
}

/**
 * Carries out a decision using the engine functions.
 * @param {object} state
 * @param {object} decision result of decide()
 * @param {() => number} [rng]
 * @returns {object} new state
 */
export function applyDecision(state, decision, rng = Math.random) {
  if (decision.action === 'play') return playCard(state, decision.cardId, decision.suit, rng);
  if (decision.action === 'accept') return acceptPenalty(state, rng);
  return drawCard(state, rng);
}

/**
 * One full bot turn: decide + apply.
 * @param {object} state
 * @param {() => number} [rng]
 * @returns {object} new state
 */
export function botTurn(state, rng = Math.random) {
  return applyDecision(state, decide(state), rng);
}
