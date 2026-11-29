import { botTurn } from '../engine/bot';
import { acceptPenalty, createGame, drawCard, playCard, startRound } from '../engine/game';
import { rngFromSeed } from '../engine/random';
import { simulateToEnd } from '../engine/simulate';

/*
 * The reducer is the bridge between the UI and the engine:
 *   tap -> dispatch(action) -> gameReducer -> engine function -> new state -> re-render
 * It contains NO game rules itself; it only calls the engine.
 * Actions that need randomness carry a `seed`, which keeps the reducer pure.
 */

export const initialState = {
  game: null, // the engine state (null = no game in progress)
  settings: { playerName: '', opponents: 3 },
  startedAt: null, // timestamp (ms) when the game began, for the duration
};

/**
 * @param {object} state { game, settings, startedAt }
 * @param {{type: string, seed?: number}} action
 * @returns {object} new state
 */
export function gameReducer(state, action) {
  // Every action except these two needs a running game.
  if (!state.game && action.type !== 'start' && action.type !== 'settings') return state;

  const rng = rngFromSeed(action.seed);
  switch (action.type) {
    case 'settings': // remember name / opponent count chosen on the Home screen
      return { ...state, settings: { ...state.settings, ...action.settings } };

    case 'start': {
      const settings = { ...state.settings, ...action.settings };
      return { game: createGame(settings, rng), settings, startedAt: action.now };
    }

    case 'play': // human plays a card (action.suit is the Jack's chosen suit)
      return { ...state, game: playCard(state.game, action.cardId, action.suit, rng) };

    case 'draw':
      return { ...state, game: drawCard(state.game, rng) };

    case 'accept': // take the pending penalty
      return { ...state, game: acceptPenalty(state.game, rng) };

    case 'bot': // one computer move
      return { ...state, game: botTurn(state.game, rng) };

    case 'nextRound':
      return { ...state, game: startRound(state.game, rng) };

    case 'finish': // human is out: play the rest of the game bot vs bot
      return { ...state, game: simulateToEnd(state.game, rng) };

    case 'quit':
      return { ...state, game: null, startedAt: null };

    default:
      return state;
  }
}
