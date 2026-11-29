import { PENALTY } from './constants';

/**
 * Can `card` be played right now?
 * This is the ONE place that decides legality, used by the reducer, the UI (to
 * highlight cards) and the bot (to list its options).
 *
 * @param {{id: string, rank: string, suit: string}} card the card we want to play
 * @param {{id: string, rank: string, suit: string}} top the top card of the discard pile
 * @param {string|null} demandedSuit suit named after a Jack (null if none active)
 * @param {{type: string, amount?: number}|null} penalty penalty facing the current player
 * @returns {boolean}
 */
export function isCardPlayable(card, top, demandedSuit, penalty) {
  // 1) A pending penalty overrides everything: only the matching "answer" card is allowed.
  //    Jacks and the 7 of Hearts are NOT allowed here (see DESIGN_DECISIONS.md).
  if (penalty) {
    if (penalty.type === PENALTY.DRAW2) return card.rank === '2';
    if (penalty.type === PENALTY.ACE) return card.rank === 'A' && card.id !== 'AS';
    if (penalty.type === PENALTY.SKIP) return card.rank === '8';
  }

  // 2) Wild cards: Jack and 7 of Hearts can be played on anything.
  if (card.rank === 'J' || card.id === '7H') return true;

  // 3) After a Jack, the named suit replaces the top card's suit and rank matching is off.
  if (demandedSuit) return card.suit === demandedSuit;

  // 4) Normal play: match the suit OR the value of the top card.
  return card.suit === top.suit || card.rank === top.rank;
}

/**
 * Filters a hand down to the cards that can be played this turn.
 * @param {Array} hand
 * @param {object} top top discard card
 * @param {string|null} demandedSuit
 * @param {object|null} penalty
 * @returns {Array}
 */
export function getPlayableCards(hand, top, demandedSuit, penalty) {
  return hand.filter((card) => isCardPlayable(card, top, demandedSuit, penalty));
}
