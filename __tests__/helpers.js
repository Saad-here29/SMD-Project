import { cardFromId } from '../src/engine/cards';
import { createGame } from '../src/engine/game';

import { rngFromSeed } from '../src/engine/random';

/** Repeatable "random" numbers for tests (same generator the app uses). */
export const seededRng = (seed = 1) => rngFromSeed(seed);

/**
 * Builds an exact situation for a test.
 * @param {object} o
 * @param {string[][]} o.hands card ids for each player, e.g. [['5H'], ['2C']]
 * @param {string} o.top id of the top discard card
 * @param {object} [o.penalty]
 * @param {string} [o.demandedSuit]
 * @param {string[]} [o.drawPile] ids; the LAST id is drawn first
 * @param {number} [o.current]
 * @param {number[]} [o.totals] running totals per player
 */
export function setup({
  hands,
  top,
  penalty = null,
  demandedSuit = null,
  drawPile = ['3C', '4C', '5C', '6C', '9C', '3D', '4D', '5D', '6D', '9D'],
  current = 0,
  totals,
}) {
  const state = createGame({ playerName: 'Tester', opponents: hands.length - 1 }, seededRng(7));
  state.players.forEach((p, i) => {
    p.hand = hands[i].map(cardFromId);
    p.total = totals ? totals[i] : 0;
  });
  state.discardPile = [cardFromId(top)];
  state.drawPile = drawPile.map(cardFromId);
  state.penalty = penalty;
  state.demandedSuit = demandedSuit;
  state.current = current;
  return state;
}

