import { RANKS, SUITS, SUIT_NAMES, SUIT_SYMBOLS } from '../engine/constants';

/** "7H" card -> "7♥" */
export function shortCard(card) {
  return `${card.rank}${SUIT_SYMBOLS[card.suit]}`;
}

/** Sorts a hand by suit then rank so it is easy to read. Returns a new array. */
export function sortHand(hand) {
  return [...hand].sort(
    (a, b) => SUITS.indexOf(a.suit) - SUITS.indexOf(b.suit) || RANKS.indexOf(a.rank) - RANKS.indexOf(b.rank),
  );
}

/**
 * One-line description of the last thing that happened, shown under the table.
 * @param {object|null} event game.lastEvent
 * @param {Array} players game.players
 * @returns {string}
 */
export function describeEvent(event, players) {
  if (!event) return '';
  const who = event.player !== undefined ? players[event.player].name : '';
  switch (event.type) {
    case 'deal':
      return 'Cards dealt';
    case 'play':
      return event.chosenSuit
        ? `${who} played ${shortCard(event.card)} and chose ${SUIT_NAMES[event.chosenSuit]}`
        : `${who} played ${shortCard(event.card)}`;
    case 'draw':
      return event.count ? `${who} drew a card` : `${who} had nothing to draw`;
    case 'penalty':
      return event.kind === 'skip' ? `${who} was skipped` : `${who} drew ${event.count} cards`;
    default:
      return '';
  }
}
