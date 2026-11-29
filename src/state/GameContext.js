import { createContext, useCallback, useContext, useMemo, useReducer } from 'react';
import { newSeed } from '../engine/random';
import { gameReducer, initialState } from './gameReducer';

/*
 * A React Context makes the game state available to every screen (Home, Game,
 * Round Summary, Game Over) because Expo Router creates each screen separately.
 * The state itself is still managed by ONE useReducer.
 */
const GameContext = createContext(null);

export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(gameReducer, initialState);

  /** Dispatches an action with a fresh random seed (and the time for 'start'). */
  const act = useCallback(
    (type, extra = {}) => dispatch({ type, seed: newSeed(), now: Date.now(), ...extra }),
    [],
  );

  const value = useMemo(
    () => ({
      game: state.game,
      settings: state.settings,
      startedAt: state.startedAt,
      act,
    }),
    [state, act],
  );
  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

/** Hook used by screens: const { game, settings, act } = useGame(); */
export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside <GameProvider>');
  return ctx;
}
