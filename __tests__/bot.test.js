import { cardFromId } from '../src/engine/cards';
import { botTurn, chooseSuit, decide, shouldPlaySevenOfHearts } from '../src/engine/bot';
import { createGame } from '../src/engine/game';
import { simulateRound, simulateToEnd } from '../src/engine/simulate';
import { seededRng, setup } from './helpers';

const hand = (...ids) => ids.map(cardFromId);

describe('bot decisions', () => {
  test('answers a 2-penalty with a 2 when it has one', () => {
    const s = setup({
      hands: [['9H'], ['KC', '2S']],
      top: '2H',
      penalty: { type: 'draw2', amount: 2 },
      current: 1,
    });
    expect(decide(s)).toEqual({ action: 'play', cardId: '2S' });
  });

  test('accepts a penalty it cannot answer', () => {
    const s = setup({
      hands: [['9H'], ['KC', '7H', 'JS']],
      top: '2H',
      penalty: { type: 'draw2', amount: 2 },
      current: 1,
    });
    expect(decide(s)).toEqual({ action: 'accept' });
  });

  test('passes an Ace of Spades penalty on with another Ace', () => {
    const s = setup({
      hands: [['9H'], ['AD', 'KC']],
      top: 'AS',
      penalty: { type: 'ace', amount: 5 },
      current: 1,
    });
    expect(decide(s)).toEqual({ action: 'play', cardId: 'AD' });
  });

  test('plays the highest-point legal card first', () => {
    const s = setup({ hands: [['9H'], ['5H', 'KH', '3H', '9S']], top: '8H', current: 1 });
    expect(decide(s)).toEqual({ action: 'play', cardId: 'KH' });
  });

  test('draws when nothing is playable', () => {
    const s = setup({ hands: [['9H'], ['5S', 'KS']], top: '8H', current: 1 });
    expect(decide(s)).toEqual({ action: 'draw' });
  });

  test('keeps the 7 of Hearts while it still holds many points', () => {
    expect(shouldPlaySevenOfHearts(hand('7H', 'KC', 'QD', 'JS'))).toBe(false); // 50 left
    const s = setup({ hands: [['9H'], ['7H', 'KC', 'QC', 'JS']], top: '3S', current: 1 });
    // The Jack is played instead; Clubs is the suit it holds most of (KC, QC).
    expect(decide(s)).toEqual({ action: 'play', cardId: 'JS', suit: 'C' });
  });

  test('plays the 7 of Hearts when little is left (it wins the round)', () => {
    expect(shouldPlaySevenOfHearts(hand('7H', '4C'))).toBe(true);
    const s = setup({ hands: [['9H'], ['7H', '4C']], top: '3S', current: 1 });
    expect(decide(s)).toEqual({ action: 'play', cardId: '7H' });
  });

  test('dumps the 7 of Hearts when the whole hand is dangerously heavy', () => {
    expect(shouldPlaySevenOfHearts(hand('7H', 'AS', '2C'))).toBe(true);
  });

  test('names the suit it holds most of after a Jack', () => {
    expect(chooseSuit(hand('2D', '5D', '9D', 'KC', 'QS'))).toBe('D');
    const s = setup({ hands: [['9H'], ['JC', '4D', '6D', '7S']], top: '3S', current: 1 });
    expect(decide(s)).toEqual({ action: 'play', cardId: 'JC', suit: 'D' });
  });

  test('is deterministic: same state gives the same decision', () => {
    const s = setup({ hands: [['9H'], ['5H', 'KH', '3H']], top: '8H', current: 1 });
    expect(decide(s)).toEqual(decide(s));
  });
});

describe('bot-only simulation', () => {
  test('a round always ends, and cards are never lost or duplicated', () => {
    for (let seed = 1; seed <= 25; seed++) {
      const rng = seededRng(seed);
      let s = createGame({ playerName: 'Bot0', opponents: 1 + (seed % 5) }, rng);
      let steps = 0;
      while (s.phase === 'playing' && steps < 3000) {
        const total =
          s.drawPile.length +
          s.discardPile.length +
          s.players.reduce((n, p) => n + p.hand.length, 0);
        const ids = new Set([
          ...s.drawPile.map((c) => c.id),
          ...s.discardPile.map((c) => c.id),
          ...s.players.flatMap((p) => p.hand.map((c) => c.id)),
        ]);
        expect(total).toBe(52);
        expect(ids.size).toBe(52);
        s = botTurn(s, rng);
        steps++;
      }
      expect(s.phase).not.toBe('playing');
    }
  });

  test('full games always finish with exactly one winner', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const rng = seededRng(seed * 13);
      const start = createGame({ playerName: 'Bot0', opponents: 1 + (seed % 5) }, rng);
      const end = simulateToEnd(start, rng);
      expect(end.phase).toBe('gameOver');
      expect(end.gameWinner).not.toBeNull();
      expect(end.players[end.gameWinner].eliminated).toBe(false);
      expect(end.players.filter((p) => !p.eliminated)).toHaveLength(1);
    }
  });

  test('simulateRound stops at the end of a single round', () => {
    const rng = seededRng(3);
    const end = simulateRound(createGame({ playerName: 'A', opponents: 3 }, rng), rng);
    expect(['roundOver', 'gameOver']).toContain(end.phase);
    expect(end.roundHistory).toHaveLength(1);
  });
});
