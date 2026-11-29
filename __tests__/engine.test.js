import { cardFromId, cardPoints, createDeck, handPoints } from '../src/engine/cards';
import {
  acceptPenalty,
  createGame,
  drawCard,
  getPlayableForCurrent,
  getStandings,
  playCard,
  startRound,
} from '../src/engine/game';
import { seededRng, setup } from './helpers';

const ids = (cards) => cards.map((c) => c.id);

describe('deck and dealing', () => {
  test('deck has 52 unique cards', () => {
    const deck = createDeck();
    expect(deck).toHaveLength(52);
    expect(new Set(ids(deck)).size).toBe(52);
  });

  test('every player gets 7 cards, one card starts the discard pile', () => {
    const s = createGame({ playerName: 'A', opponents: 3 }, seededRng(3));
    s.players.forEach((p) => expect(p.hand).toHaveLength(7));
    expect(s.discardPile).toHaveLength(1);
    expect(s.drawPile).toHaveLength(52 - 4 * 7 - 1);
  });

  test('the start card is never a 2, Jack, Ace or 7 of Hearts (many shuffles)', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const s = createGame({ playerName: 'A', opponents: 5 }, seededRng(seed));
      const top = s.discardPile[0];
      expect(['2', 'J', 'A']).not.toContain(top.rank);
      expect(top.id).not.toBe('7H');
    }
  });

  test('human starts round 1', () => {
    expect(createGame({ playerName: 'A', opponents: 2 }, seededRng(1)).current).toBe(0);
  });
});

describe('valid moves', () => {
  test('can play the same suit or the same value', () => {
    const s = setup({ hands: [['5H', '9S', 'KC'], ['3D']], top: '8H' });
    expect(ids(getPlayableForCurrent(s))).toEqual(['5H']);
    const s2 = setup({ hands: [['8S', '9S'], ['3D']], top: '8H' });
    expect(ids(getPlayableForCurrent(s2))).toEqual(['8S']);
  });

  test('an invalid card is refused (same state returned)', () => {
    const s = setup({ hands: [['9S', 'KC'], ['3D']], top: '8H' });
    expect(playCard(s, '9S')).toBe(s);
  });

  test('a valid play moves the card and passes the turn', () => {
    const s = setup({ hands: [['5H', 'KC'], ['3D']], top: '8H' });
    const n = playCard(s, '5H');
    expect(ids(n.players[0].hand)).toEqual(['KC']);
    expect(n.discardPile.at(-1).id).toBe('5H');
    expect(n.current).toBe(1);
  });

  test('the original state is never changed (pure function)', () => {
    const s = setup({ hands: [['5H', 'KC'], ['3D']], top: '8H' });
    playCard(s, '5H');
    expect(s.players[0].hand).toHaveLength(2);
    expect(s.current).toBe(0);
  });
});

describe('drawing', () => {
  test('draw takes one card, ends the turn, even when a card is playable', () => {
    const s = setup({ hands: [['5H', 'KC'], ['3D']], top: '8H', drawPile: ['2S', '9D'] });
    const n = drawCard(s);
    expect(n.players[0].hand).toHaveLength(3);
    expect(n.players[0].hand.at(-1).id).toBe('9D');
    expect(n.current).toBe(1);
  });

  test('cannot draw voluntarily while a penalty is pending', () => {
    const s = setup({
      hands: [['5H'], ['3D']],
      top: '2H',
      penalty: { type: 'draw2', amount: 2 },
    });
    expect(drawCard(s)).toBe(s);
  });
});

describe('Jack', () => {
  test('is playable on anything and needs a suit', () => {
    const s = setup({ hands: [['JS', 'KC'], ['3D']], top: '8H' });
    expect(playCard(s, 'JS')).toBe(s); // no suit chosen -> refused
    const n = playCard(s, 'JS', 'D');
    expect(n.demandedSuit).toBe('D');
    expect(n.current).toBe(1);
  });

  test('next player must follow the named suit, or play a Jack / 7 of Hearts', () => {
    const s = setup({
      hands: [['JS', 'KC'], ['3D', '3H', 'JC', '7H', 'AD']],
      top: '8H',
    });
    const n = playCard(s, 'JS', 'D');
    expect(ids(getPlayableForCurrent(n)).sort()).toEqual(['3D', '7H', 'AD', 'JC'].sort());
  });

  test('the demand disappears once a card is played', () => {
    const s = setup({ hands: [['JS', 'KC'], ['3D', '5C']], top: '8H' });
    const n = playCard(playCard(s, 'JS', 'D'), '3D');
    expect(n.demandedSuit).toBeNull();
  });
});

describe('7 of Hearts', () => {
  test('wild: ends the round at once, winner counts the cards left in hand', () => {
    const s = setup({ hands: [['7H', 'KC', '2S'], ['3D'], ['4D']], top: '8H' });
    const n = playCard(s, '7H');
    expect(n.phase).toBe('roundOver');
    expect(n.roundWinner).toBe(0);
    expect(n.players[0].roundPoints).toBe(10 + 30); // K=10, 2=30
    expect(n.players[1].roundPoints).toBe(5);
  });

  test('cannot be played while a penalty is pending', () => {
    const s = setup({
      hands: [['7H', '2S'], ['3D']],
      top: '2H',
      penalty: { type: 'draw2', amount: 2 },
    });
    expect(playCard(s, '7H')).toBe(s);
    expect(ids(getPlayableForCurrent(s))).toEqual(['2S']);
  });
});

describe('2s (draw penalty and stacking)', () => {
  test('next player must answer with a 2 or draw', () => {
    const s = setup({ hands: [['2H', 'KC'], ['2S', '9H', 'JD', '7H']], top: '8H' });
    const n = playCard(s, '2H');
    expect(n.penalty).toEqual({ type: 'draw2', amount: 2 });
    expect(ids(getPlayableForCurrent(n))).toEqual(['2S']); // not the 9H, Jack or 7H
  });

  test('2s stack: 2, 4, 6', () => {
    const s = setup({
      hands: [['2H', 'KC'], ['2S', '9H'], ['2D', '9S'], ['5S']],
      top: '8H',
    });
    let n = playCard(s, '2H');
    n = playCard(n, '2S');
    expect(n.penalty.amount).toBe(4);
    n = playCard(n, '2D');
    expect(n.penalty.amount).toBe(6);
  });

  test('the first player who cannot stack draws the total and the turn ends', () => {
    const s = setup({
      hands: [['2H', 'KC'], ['2S', '9H'], ['9S', 'KS'], ['5S']],
      top: '8H',
      drawPile: ['3C', '4C', '5C', '6C', '9C', '3D'],
    });
    let n = playCard(s, '2H');
    n = playCard(n, '2S');
    n = acceptPenalty(n); // player 2 draws 4
    expect(n.players[2].hand).toHaveLength(2 + 4);
    expect(n.penalty).toBeNull();
    expect(n.current).toBe(3); // their turn ended
  });

  test('after the penalty is accepted normal matching resumes (top 2 is spent)', () => {
    const s = setup({ hands: [['2H', 'KC'], ['9S', 'KS'], ['2S', '5H']], top: '8H' });
    let n = playCard(s, '2H');
    n = acceptPenalty(n);
    // player 2 may now play a 2S (matches the value) as a normal card, no stacking
    expect(n.current).toBe(2);
    expect(ids(getPlayableForCurrent(n))).toEqual(['2S', '5H']);
  });
});

describe('Ace of Spades and other Aces', () => {
  test('Ace of Spades gives a 5-card penalty', () => {
    const s = setup({ hands: [['AS', 'KS'], ['3D']], top: '8S', drawPile: Array(8).fill('3C') });
    const n = playCard(s, 'AS');
    expect(n.penalty).toEqual({ type: 'ace', amount: 5 });
    expect(acceptPenalty(n).players[1].hand).toHaveLength(1 + 5);
  });

  test('can be passed on with another Ace and the penalty stays 5', () => {
    const s = setup({
      hands: [['AS', 'KS'], ['AH', '2S', '3D'], ['AD', '9C']],
      top: '8S',
    });
    let n = playCard(s, 'AS');
    expect(ids(getPlayableForCurrent(n))).toEqual(['AH']); // 2S is not an answer
    n = playCard(n, 'AH');
    expect(n.penalty).toEqual({ type: 'ace', amount: 5 });
    n = playCard(n, 'AD');
    expect(n.penalty.amount).toBe(5);
  });

  test('A of Hearts / Diamonds / Clubs have no effect on their own', () => {
    const s = setup({ hands: [['AH', 'KS'], ['3D']], top: '8H' });
    const n = playCard(s, 'AH');
    expect(n.penalty).toBeNull();
    expect(n.current).toBe(1);
  });
});

describe('8 (skip)', () => {
  test('next player loses the turn WITHOUT drawing', () => {
    const s = setup({ hands: [['8H', 'KS'], ['9S', 'KD'], ['3D']], top: '5H' });
    let n = playCard(s, '8H');
    expect(n.penalty).toEqual({ type: 'skip' });
    n = acceptPenalty(n);
    expect(n.players[1].hand).toHaveLength(2); // nothing drawn
    expect(n.current).toBe(2);
    expect(n.penalty).toBeNull();
  });

  test('can be passed on with another 8, and only an 8 answers it', () => {
    const s = setup({ hands: [['8H', 'KS'], ['8S', '9S'], ['3D']], top: '5H' });
    let n = playCard(s, '8H');
    expect(ids(getPlayableForCurrent(n))).toEqual(['8S']);
    n = playCard(n, '8S');
    expect(n.current).toBe(2);
    expect(n.penalty).toEqual({ type: 'skip' });
  });

  test('a starting 8 has no effect (no penalty after dealing)', () => {
    for (let seed = 1; seed <= 100; seed++) {
      expect(createGame({ playerName: 'A', opponents: 2 }, seededRng(seed)).penalty).toBeNull();
    }
  });
});

describe('going out', () => {
  test('emptying the hand ends the round, winner scores 0', () => {
    const s = setup({ hands: [['5H'], ['KC'], ['2D']], top: '9H' });
    const n = playCard(s, '5H');
    expect(n.phase).toBe('roundOver');
    expect(n.players.map((p) => p.roundPoints)).toEqual([0, 10, 30]);
    expect(n.players.map((p) => p.total)).toEqual([0, 10, 30]);
  });

  test('last card a 2: the next player still draws the penalty before scoring', () => {
    const s = setup({ hands: [['2H'], ['KC'], ['4S']], top: '9H', drawPile: ['3C', '5C', '6C'] });
    const n = playCard(s, '2H');
    expect(n.phase).toBe('roundOver');
    expect(n.players[1].hand).toHaveLength(3); // K + 2 drawn
    expect(n.players[1].roundPoints).toBe(10 + 5 + 5);
  });

  test('last card the Ace of Spades: next player draws 5 before scoring', () => {
    const s = setup({
      hands: [['AS'], ['KC'], ['4S']],
      top: '9S',
      drawPile: Array(6).fill('3C'),
    });
    const n = playCard(s, 'AS');
    expect(n.players[1].hand).toHaveLength(6);
    expect(n.players[1].roundPoints).toBe(10 + 25);
  });

  test('last card an 8 or a Jack: no extra effect', () => {
    const s = setup({ hands: [['8H'], ['KC']], top: '9H' });
    const n = playCard(s, '8H');
    expect(n.players[1].hand).toHaveLength(1);
    expect(n.penalty).toBeNull();
  });
});

describe('empty draw pile', () => {
  test('discards except the top card are reshuffled into the draw pile', () => {
    const s = setup({ hands: [['KC'], ['3D']], top: '8H', drawPile: [] });
    s.discardPile = ['2S', '4S', '6S', '8H'].map(cardFromId);
    const n = drawCard(s, seededRng(5));
    expect(n.discardPile.map((c) => c.id)).toEqual(['8H']);
    expect(n.players[0].hand).toHaveLength(2);
    expect(n.drawPile).toHaveLength(2); // 3 recycled - 1 drawn
  });

  test('nothing to draw anywhere: the player just passes, no crash', () => {
    const s = setup({ hands: [['KC'], ['3D'], ['4D']], top: '8H', drawPile: [] });
    const n = drawCard(s);
    expect(n.players[0].hand).toHaveLength(1);
    expect(n.current).toBe(1);
  });

  test('a penalty bigger than the cards left draws what exists', () => {
    const s = setup({
      hands: [['KC'], ['3D']],
      top: '2H',
      penalty: { type: 'draw2', amount: 6 },
      drawPile: ['5C'],
      current: 1,
    });
    const n = acceptPenalty(s);
    expect(n.players[1].hand).toHaveLength(2);
  });

  test('if every player is stuck, the round ends instead of looping forever', () => {
    let s = setup({ hands: [['KC'], ['3D']], top: '8H', drawPile: [] });
    s = drawCard(s);
    s = drawCard(s);
    expect(s.phase).not.toBe('playing');
  });
});

describe('scoring values', () => {
  const pts = (id) => cardPoints(cardFromId(id));
  test.each([
    ['7H', 100], ['AS', 100],
    ['2C', 30], ['8D', 30], ['JH', 30],
    ['AH', 20], ['AD', 20], ['AC', 20],
    ['10S', 10], ['QH', 10], ['KD', 10],
    ['3C', 5], ['4C', 5], ['5C', 5], ['6C', 5], ['9C', 5], ['7S', 5], ['7D', 5], ['7C', 5],
  ])('%s is worth %i', (id, expected) => {
    expect(pts(id)).toBe(expected);
  });

  test('a hand adds up (example from the rules: A♠ + J♦ + 4♣ = 135)', () => {
    expect(handPoints(['AS', 'JD', '4C'].map(cardFromId))).toBe(135);
  });

  test('a whole deck adds up to 855 points per the table', () => {
    const total = handPoints(createDeck());
    // 7H+AS=200, 2/8/J: 12*30=360, 3 Aces=60, 10/Q/K: 12*10=120, rest: 5 * (3,4,5,6,9 x4 =20 + three 7s) = 115
    expect(total).toBe(200 + 360 + 60 + 120 + 115);
  });
});

describe('elimination and winning', () => {
  test('players at 502 or more are eliminated; several can go out together', () => {
    const s = setup({
      hands: [['5H'], ['AS', '2C'], ['7H', 'KC'], ['3D']],
      top: '9H',
      totals: [100, 400, 450, 100],
    });
    const n = playCard(s, '5H');
    expect(n.players.map((p) => p.eliminated)).toEqual([false, true, true, false]);
    expect(n.players[1].eliminatedInRound).toBe(1);
    expect(n.phase).toBe('roundOver'); // 2 players still under 502 -> game goes on
  });

  test('the round winner is not eliminated that round even if over 502', () => {
    // Player 0 wins with the 7 of Hearts but holds A♠ (100) with total 450 -> 550.
    const s = setup({
      hands: [['7H', 'AS'], ['3D'], ['4D']],
      top: '9H',
      totals: [450, 100, 100],
    });
    const n = playCard(s, '7H');
    expect(n.players[0].total).toBe(550);
    expect(n.players[0].eliminated).toBe(false);
    expect(n.phase).toBe('roundOver');
  });

  test('...but they are checked again after the next round', () => {
    const s = setup({
      hands: [['7H', 'AS'], ['3D'], ['4D']],
      top: '9H',
      totals: [450, 100, 100],
    });
    let n = playCard(s, '7H');
    n = startRound(n, seededRng(2));
    // Fresh hands: give player 1 a quick win, player 0 keeps cards -> over 502 and out
    n.players[0].hand = [cardFromId('2C')];
    n.players[1].hand = [cardFromId('5H')];
    n.players[2].hand = [cardFromId('4D')];
    n.discardPile = [cardFromId('9H')];
    n.current = 1;
    n = playCard(n, '5H');
    expect(n.players[0].eliminated).toBe(true);
  });

  test('if only one player is under 502, that player wins the game', () => {
    const s = setup({
      hands: [['5H'], ['AS', '2C'], ['7H', 'KC']],
      top: '9H',
      totals: [100, 400, 450],
    });
    const n = playCard(s, '5H');
    expect(n.phase).toBe('gameOver');
    expect(n.gameWinner).toBe(0);
  });

  test('tie-break: everyone over 502 in the same round -> the lowest total wins', () => {
    const s = setup({
      hands: [['7H', 'AS'], ['AS', '2C'], ['AS', '2D', '8C']],
      top: '9H',
      totals: [480, 480, 480],
    });
    const n = playCard(s, '7H'); // totals: 580, 610, 640
    expect(n.phase).toBe('gameOver');
    expect(n.gameWinner).toBe(0);
    expect(getStandings(n)[0].isWinner).toBe(true);
  });

  test('next round: fewest points last round starts (tie -> lowest seat)', () => {
    const s = setup({ hands: [['5H'], ['KC'], ['4S']], top: '9H' });
    let n = playCard(s, '5H'); // points 0, 10, 5
    n = startRound(n, seededRng(4));
    expect(n.current).toBe(0);

    const t = setup({ hands: [['7H', '2C'], ['4C'], ['4S']], top: '9H' });
    // player 0 wins with 7H holding 30 pts; players 1 and 2 hold 5 each -> tie, seat 1 starts
    let m = playCard(t, '7H');
    m = startRound(m, seededRng(4));
    expect(m.current).toBe(1);
  });

  test('eliminated players get no cards in the next round', () => {
    const s = setup({
      hands: [['5H'], ['AS', '2C'], ['3D'], ['4D']],
      top: '9H',
      totals: [100, 480, 100, 100],
    });
    let n = playCard(s, '5H');
    n = startRound(n, seededRng(9));
    expect(n.players[1].hand).toHaveLength(0);
    expect(n.players[0].hand).toHaveLength(7);
  });
});
