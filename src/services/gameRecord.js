import { getStandings } from '../engine/game';

/**
 * Turns a finished game into the plain object we store in Firestore ("games" collection).
 * `createdAt` is added later by the server (serverTimestamp) so the time is trustworthy.
 * Kept separate from the Firebase code so it can be unit-tested without a network.
 *
 * @param {object} game engine state with phase 'gameOver'
 * @param {{playerName: string, opponents: number}} settings
 * @param {number} startedAt ms timestamp when the game began
 * @param {number} now ms timestamp when the game ended
 * @returns {object}
 */
export function buildGameRecord(game, settings, startedAt, now) {
  const human = game.players[0];
  return {
    playerName: human.name,
    result: game.gameWinner === 0 ? 'won' : 'lost',
    finalScore: human.total,
    rounds: game.round,
    opponents: settings.opponents,
    standings: getStandings(game).map((s) => ({
      name: s.name,
      total: s.total,
      eliminatedInRound: s.eliminatedInRound, // null for the winner
    })),
    durationSeconds: Math.max(0, Math.round((now - (startedAt ?? now)) / 1000)),
  };
}
