import { createGame } from '../src/engine/game';
import { simulateToEnd } from '../src/engine/simulate';
import { buildGameRecord } from '../src/services/gameRecord';
import { formatDate, formatDuration } from '../src/utils/format';
import { seededRng } from './helpers';

describe('buildGameRecord (the document saved to Firestore)', () => {
  const rng = seededRng(21);
  const finished = simulateToEnd(createGame({ playerName: 'Saad', opponents: 3 }, rng), rng);
  const record = buildGameRecord(finished, { playerName: 'Saad', opponents: 3 }, 1000, 126000);

  test('has every field the Firestore security rules require', () => {
    ['playerName', 'result', 'finalScore', 'rounds', 'opponents', 'standings', 'durationSeconds'].forEach((key) =>
      expect(record).toHaveProperty(key),
    );
    expect(['won', 'lost']).toContain(record.result);
  });

  test('copies the player, score, rounds and opponents', () => {
    expect(record.playerName).toBe('Saad');
    expect(record.finalScore).toBe(finished.players[0].total);
    expect(record.rounds).toBe(finished.round);
    expect(record.opponents).toBe(3);
  });

  test('result matches who won, and standings list everyone', () => {
    expect(record.result).toBe(finished.gameWinner === 0 ? 'won' : 'lost');
    expect(record.standings).toHaveLength(4);
    expect(record.standings[0].eliminatedInRound).toBeNull(); // the winner is first
  });

  test('duration is in whole seconds', () => {
    expect(record.durationSeconds).toBe(125);
  });

  test('contains no undefined values (Firestore rejects them)', () => {
    expect(JSON.stringify(record)).not.toContain('undefined');
    record.standings.forEach((s) => expect(s.eliminatedInRound).not.toBeUndefined());
  });
});

describe('format helpers', () => {
  test('formatDate', () => {
    expect(formatDate(new Date(2026, 10, 29, 16, 5))).toBe('29 Nov 2026, 16:05');
    expect(formatDate(null)).toBe('Just now');
  });
  test('formatDuration', () => {
    expect(formatDuration(125)).toBe('2m 5s');
    expect(formatDuration(42)).toBe('42s');
  });
});
