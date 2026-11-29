import { RANKS, SUITS } from './constants';

/**
 * Builds one card object from its id, e.g. "7H" -> { id: "7H", rank: "7", suit: "H" }.
 * The id is rank + suit letter. "10" is two characters, so we take the LAST char as the suit.
 * @param {string} id
 * @returns {{id: string, rank: string, suit: string}}
 */
export function cardFromId(id) {
  return { id, rank: id.slice(0, -1), suit: id.slice(-1) };
}

/**
 * Creates a fresh, ordered 52-card deck (no jokers).
 * @returns {Array<{id: string, rank: string, suit: string}>}
 */
export function createDeck() {
  const deck = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push(cardFromId(rank + suit));
    }
  }
  return deck;
}

/**
 * Fisher-Yates shuffle. Returns a NEW array and never changes the input.
 * `rng` is injectable so tests can use a fixed, repeatable "random" number generator.
 * @param {Array} items
 * @param {() => number} [rng=Math.random] returns a number in [0, 1)
 * @returns {Array}
 */
export function shuffle(items, rng = Math.random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Penalty points for ONE card left in a hand (scoring table of the 502 rules).
 * @param {{id: string, rank: string}} card
 * @returns {number}
 */
export function cardPoints(card) {
  if (card.id === '7H' || card.id === 'AS') return 100;
  if (card.rank === '2' || card.rank === '8' || card.rank === 'J') return 30;
  if (card.rank === 'A') return 20; // the other three Aces
  if (card.rank === '10' || card.rank === 'Q' || card.rank === 'K') return 10;
  return 5; // 3, 4, 5, 6, 9 and the 7s that are not the 7 of Hearts
}

/**
 * Total penalty points for a whole hand. An empty hand is 0.
 * @param {Array} hand
 * @returns {number}
 */
export function handPoints(hand) {
  return hand.reduce((sum, card) => sum + cardPoints(card), 0);
}

/**
 * Cards that must never START the discard pile (they have special effects).
 * @param {{id: string, rank: string}} card
 * @returns {boolean}
 */
export function isBadStartCard(card) {
  return card.rank === '2' || card.rank === 'J' || card.rank === 'A' || card.id === '7H';
}
