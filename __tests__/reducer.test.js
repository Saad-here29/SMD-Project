import { gameReducer, initialState } from '../src/state/gameReducer';
import { describeEvent, sortHand } from '../src/utils/cardText';
import { cardFromId } from '../src/engine/cards';

const start = () =>
  gameReducer(initialState, {
    type: 'start',
    seed: 11,
    now: 1000,
    settings: { playerName: 'Saad', opponents: 2 },
  });

describe('gameReducer', () => {
  test('start creates a game with the chosen settings', () => {
    const s = start();
    expect(s.game.players).toHaveLength(3);
    expect(s.game.players[0].name).toBe('Saad');
    expect(s.settings.opponents).toBe(2);
    expect(s.startedAt).toBe(1000);
  });

  test('same seed gives the same game (pure reducer)', () => {
    expect(start().game.players[0].hand).toEqual(start().game.players[0].hand);
  });

  test('actions before a game exists are ignored', () => {
    expect(gameReducer(initialState, { type: 'draw', seed: 1 })).toBe(initialState);
  });

  test('draw gives the human one card and passes the turn', () => {
    const s = gameReducer(start(), { type: 'draw', seed: 2 });
    expect(s.game.players[0].hand).toHaveLength(8);
    expect(s.game.current).toBe(1);
  });

  test('bot action plays for the current player', () => {
    let s = gameReducer(start(), { type: 'draw', seed: 2 });
    const before = s.game.players[1].hand.length;
    s = gameReducer(s, { type: 'bot', seed: 3 });
    expect(s.game.players[1].hand.length).not.toBe(before); // it played (-1) or drew (+1)
    expect(s.game.current).not.toBe(1);
  });

  test('finish plays the game to the end', () => {
    const s = gameReducer(start(), { type: 'finish', seed: 5 });
    expect(s.game.phase).toBe('gameOver');
  });

  test('quit clears the game', () => {
    expect(gameReducer(start(), { type: 'quit' }).game).toBeNull();
  });
});

describe('card text helpers', () => {
  test('sortHand groups by suit then rank', () => {
    const sorted = sortHand(['KH', '3S', '9H', 'AS'].map(cardFromId)).map((c) => c.id);
    expect(sorted).toEqual(['AS', '3S', '9H', 'KH']);
  });

  test('describeEvent describes a played Jack', () => {
    const players = [{ name: 'Saad' }];
    const text = describeEvent({ type: 'play', player: 0, card: cardFromId('JD'), chosenSuit: 'S' }, players);
    expect(text).toBe('Saad played J♦ and chose Spades');
  });
});
