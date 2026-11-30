# Functions Reference

The important functions, with inputs, outputs, who calls them and a small example.
Card ids look like `"7H"` (rank + suit letter). A "card" is `{ id, rank, suit }`.

## Engine: `src/engine/cards.js`

| Function | Input | Output | Called from |
|---|---|---|---|
| `cardFromId(id)` | `"7H"` | `{id:"7H", rank:"7", suit:"H"}` | `createDeck`, tests |
| `createDeck()` | nothing | 52 ordered cards | `startRound` |
| `shuffle(items, rng)` | an array, a random function | a **new** shuffled array | `startRound`, `reshuffleIfNeeded` |
| `cardPoints(card)` | a card | 100 / 30 / 20 / 10 / 5 | `handPoints` |
| `handPoints(hand)` | array of cards | total points | `endRound`, bot |
| `isBadStartCard(card)` | a card | true for 2, Jack, any Ace, 7♥ | `startRound` |

```js
cardPoints(cardFromId('AS'))                    // 100
handPoints(['AS','JD','4C'].map(cardFromId))    // 135
```

## Engine: `src/engine/rules.js`

**`isCardPlayable(card, top, demandedSuit, penalty)`** returns true/false. Order of checks:

1. A penalty is pending → only a 2 (for a 2-penalty), a non-spade Ace (Ace-penalty) or an 8 (skip).
2. Jack or 7♥ → always playable.
3. A Jack's suit is demanded → the card must be that suit.
4. Otherwise → same suit **or** same rank as the top card.

Called from `playCard`, `getPlayableCards`, and through them the UI and the bot.

```js
isCardPlayable(card('5H'), card('8H'), null, null)  // true  (same suit)
isCardPlayable(card('JS'), card('2H'), null, {type:'draw2', amount:2}) // false (penalty first)
```

**`getPlayableCards(hand, top, demandedSuit, penalty)`** filters a hand with the function above.

## Engine: `src/engine/game.js`

| Function | Input | Output | Notes |
|---|---|---|---|
| `createGame({playerName, opponents}, rng)` | settings | game state | Builds players and calls `startRound`. Called by the reducer (`start`). |
| `startRound(state, rng)` | state | new state | Shuffle, deal 7 each, flip a neutral start card, pick the first player. |
| `getTopCard(state)` | state | the top discard card | UI and bot. |
| `getPlayableForCurrent(state)` | state | playable cards of the current player | UI highlights and the bot. |
| `playCard(state, cardId, chosenSuit, rng)` | state, card id, suit for a Jack | new state (the **same** object if the move is invalid) | Applies the card's effect; handles the 7♥ and going out. |
| `drawCard(state, rng)` | state | new state | One card, turn ends. Ignored if a penalty is pending. |
| `acceptPenalty(state, rng)` | state | new state | Draws the penalty cards (or loses the turn for a skip). |
| `nextActiveIndex(players, from)` | players, index | index of the next non-eliminated player | Turn order. |
| `getStandings(state)` | state | sorted list for the final table and the saved record | Game Over screen, `buildGameRecord`. |

Private helpers inside `game.js`:

- `copyState` copies the state so the old one is never modified.
- `drawCards(s, player, count, rng)` gives cards, reshuffling if needed, and stops if no cards remain.
- `reshuffleIfNeeded` keeps the top discard and shuffles the rest into the draw pile.
- `finishTurnWithoutPlay` ends a draw / accept turn and detects a stalemate.
- `endRound(s, winner)` scores, eliminates, and decides if the game is over.

```js
let g = createGame({ playerName: 'Saad', opponents: 2 });
g = drawCard(g);        // human draws; g.current is now 1
g = playCard(g, '5H');  // only works if 5H is legal, otherwise returns g unchanged
```

## Engine: `src/engine/bot.js`

| Function | Meaning |
|---|---|
| `decide(state)` | Returns `{action:'play', cardId, suit?}`, `{action:'draw'}` or `{action:'accept'}`. See the strategy in `DESIGN_DECISIONS.md`. |
| `shouldPlaySevenOfHearts(hand)` | True when the other cards are worth 40 points or less, or the whole hand is worth 200 or more. |
| `chooseSuit(cardsLeft)` | The suit the bot holds most of. Ties follow the order S, H, D, C. |
| `applyDecision(state, decision, rng)` | Runs the decision through the engine. |
| `botTurn(state, rng)` | `decide` + `applyDecision`. Called by the reducer (`bot`). |

## Engine: `src/engine/simulate.js`

- `simulateRound(state, rng)`: plays the current round with bot decisions. Stops after 3000 turns at most.
- `simulateToEnd(state, rng)`: plays whole rounds until `phase === 'gameOver'` (at most 300 rounds). Called by the reducer (`finish`) when the human is eliminated.

## Engine: `src/engine/random.js`

- `rngFromSeed(seed)` returns a function giving numbers in [0, 1) that is always the same for the same seed.
- `newSeed()` returns a fresh random seed. It is the only place real randomness enters.

## State: `src/state/`

- `gameReducer(state, action)` handles the actions listed in `GAME_FLOW.md`.
- `GameProvider({children})` holds the reducer and offers `act(type, extra)`, which dispatches `{type, seed: newSeed(), now: Date.now(), ...extra}`.
- `useGame()` returns `{ game, settings, startedAt, act }`.

```js
const { game, act } = useGame();
act('play', { cardId: '5H' });      // human plays 5♥
act('play', { cardId: 'JS', suit: 'D' });  // Jack naming Diamonds
```

## Services

| Function | Input | Output | Called from |
|---|---|---|---|
| `buildGameRecord(game, settings, startedAt, now)` | finished game, settings, two timestamps | the plain object saved in Firestore | `game-over.js` |
| `saveGame(record)` | the record | `{ok:true}` or `{ok:false, error}`. **Never throws.** | `game-over.js` |
| `fetchGames()` | nothing | array of games, newest first. Throws on failure. | `history/index.js` |
| `fetchGame(id)` | document id | one game or `null`. Throws on failure. | `history/[id].js` |
| `getDb()` | nothing | the Firestore instance, or `null` if `.env` is incomplete | services |
| `loadSettings()` / `saveSettings(s)` | settings | saved or loaded name and opponent count | `index.js` |

## Components (`src/components/`)

Each component is a function that receives **props** and returns UI.

| Component | Props | Used by |
|---|---|---|
| `ScreenBackground` | `children` | every screen (gradient background + safe area) |
| `Button` | `title`, `onPress`, `variant` (`primary`/`secondary`/`ghost`), `disabled`, `style` | all screens, modals |
| `PlayingCard` | `card`, `width`, `playable`, `dimmed`, `onPress` | `game.js` (hand and discard pile) |
| `CardBack` | `width` | `DrawPile`, `OpponentSeat` |
| `DrawPile` | `count`, `width`, `onPress` | `game.js` |
| `OpponentSeat` | `player`, `isCurrent`, `width` | `game.js` |
| `PenaltyBanner` | `penalty`, `humanTurn`, `onAccept` | `game.js` |
| `penaltyMessage(penalty)` | a penalty object → text such as `"Draw 4 or play a 2"` | `PenaltyBanner` |
| `SuitPicker` | `visible`, `onPick(suit)`, `onCancel` | `game.js` (after a Jack) |
| `PauseMenu` | `visible`, `onResume`, `onRestart`, `onQuit` | `game.js` |
| `Confetti` | none | `game-over.js` (only when you win) |

## Screens (`app/`)

| Screen (default export) | File | What it does |
|---|---|---|
| `RootLayout` | `_layout.js` | Wraps the app in `GameProvider`; sets the stack options. |
| `Home` | `index.js` | Name, opponent stepper, Start Game, History. |
| `GameScreen` | `game.js` | The table and the bot loop. |
| `RoundSummary` | `round-summary.js` | Round points, totals, eliminations; Next Round or See final result. |
| `GameOver` | `game-over.js` | Result, standings, saves the game, Play Again / Home. |
| `History` | `history/index.js` | List of saved games. |
| `GameDetails` | `history/[id].js` | One saved game. |

## Utilities

- `tapFeedback()`, `warnFeedback()`, `successFeedback()`, `errorFeedback()`: vibrate (silently ignored if unsupported).
- `shortCard(card)` → `"7♥"`; `sortHand(hand)` → sorted copy; `describeEvent(event, players)` → `"Hina played 8♥"`.
- `formatDate(date)` → `"29 Nov 2026, 16:38"`; `formatDuration(125)` → `"2m 5s"`.

## Screen functions worth knowing (`app/game.js`)

- `guarded(fn)` runs `fn` only on the human's turn and only once per 350 ms (ignores double taps).
- `onCardPress(card)`: unplayable card → warning vibration; Jack → open the suit picker; otherwise dispatch `play`.
- `onPickSuit(suit)`: dispatches the Jack with the chosen suit.
- `onDrawPile()`: draws, or accepts the penalty if one is pending.
- The bot `useEffect`: waits 700 ms then dispatches `bot` (see `ARCHITECTURE.md`).
