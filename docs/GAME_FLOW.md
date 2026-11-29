# Game Flow and State

## 1. Lifecycle, step by step

```mermaid
stateDiagram-v2
  [*] --> Home
  Home --> Playing: Start Game (createGame -> startRound)
  Playing --> Playing: a turn (play / draw / accept penalty)
  Playing --> RoundOver: last card played, or 7 of Hearts
  RoundOver --> Playing: Next Round (startRound)
  RoundOver --> GameOver: only one player left / tie-break / human out
  GameOver --> Playing: Play Again
  GameOver --> Home: Home
```

1. **Start.** Home calls `act('start')`. The reducer runs `createGame()`: it builds the players
   (human = seat 0, bots after) and deals round 1.
2. **Deal** (`startRound`): shuffle 52 cards, give 7 to each active player, flip a start card
   (special cards go to the bottom and we flip again), choose who plays first.
3. **Turns.** The current player does one of:
   - `playCard` (must be legal, Jack needs a suit),
   - `drawCard` (only when no penalty is pending),
   - `acceptPenalty` (only when a penalty is pending).
4. **Special cards** are handled inside `playCard`:
   - 2 sets `penalty = {type:'draw2', amount}` (adds 2 if one was already pending),
   - Ace of Spades sets `{type:'ace', amount:5}`; another Ace passes the same penalty on,
   - 8 sets `{type:'skip'}`,
   - Jack sets `demandedSuit`,
   - 7 of Hearts ends the round immediately.
5. **Round end.** Triggered by an empty hand or the 7 of Hearts. If the last card created a draw
   penalty, the next player draws it first. Then `endRound()` runs.
6. **Scoring.** `handPoints()` is added to each active player's `total`.
7. **Elimination / game over.** Checks run in this order:
   1. nobody under 502 → lowest total wins (tie-break);
   2. exactly one player under 502 → they win;
   3. otherwise everyone at 502+ is eliminated, except this round's winner.
8. **Round Summary** shows points, totals and eliminations. Then either **Next Round**, or
   **See final result** when the game is decided or the human is out.
9. **Human eliminated:** `simulateToEnd()` plays the remaining rounds bot-vs-bot (with safety
   limits) so there is a winner and final standings.
10. **Game Over:** shows the result and standings, then saves the record to Firestore.

## 2. The state object (`game`)

Created by `createGame()`. Every engine function takes it and returns a **new** one.

| Field | Type | Meaning |
|---|---|---|
| `players` | array | One entry per player (see below). Seat 0 is always the human. |
| `drawPile` | array of cards | Cards to draw from. The next card is the **last** element. |
| `discardPile` | array of cards | Played cards. The top card is the **last** element. |
| `current` | number | Index of the player whose turn it is. |
| `demandedSuit` | `'S'│'H'│'D'│'C'│null` | Suit named by the last Jack. Cleared when any card is played. |
| `penalty` | object or null | `{type:'draw2', amount}`, `{type:'ace', amount}` or `{type:'skip'}`, facing the **current** player. |
| `phase` | string | `'playing'`, `'roundOver'` or `'gameOver'`. |
| `round` | number | Round number, starting at 1. |
| `roundWinner` | number or null | Seat that ended the last round. |
| `gameWinner` | number or null | Seat that won the whole game (only when `phase = 'gameOver'`). |
| `passStreak` | number | Turns in a row where nobody could draw. Used to detect a stalemate. |
| `lastEvent` | object or null | What just happened (`play`, `draw`, `penalty`, `deal`, `roundEnd`). The UI uses it for the one-line log under the table. |
| `roundHistory` | array | One entry per finished round: `{round, winner, points[], totals[], eliminated[]}`. |

### One player

| Field | Meaning |
|---|---|
| `id` | Seat number (0 = human). |
| `name` | Display name. |
| `isHuman` | true for seat 0. |
| `hand` | Array of cards held. |
| `total` | Running points across rounds. |
| `roundPoints` | Points from the last finished round. |
| `eliminated` | true once out. |
| `eliminatedInRound` | Round number when they went out, or null. |

### One card

```js
{ id: '7H', rank: '7', suit: 'H' }   // id = rank + suit letter; "10" is two characters
```

Suit letters: `S` spades, `H` hearts, `D` diamonds, `C` clubs.

### The reducer's outer state (`src/state/gameReducer.js`)

```js
{ game: <the object above or null>, settings: { playerName, opponents }, startedAt: <ms timestamp> }
```

`startedAt` is only used to compute `durationSeconds` for the saved record.

## 3. Reducer actions

| Action | What it does |
|---|---|
| `settings` | Remembers the name / opponent count. |
| `start` | New game (`createGame`). |
| `play` | Human plays a card (`cardId`, optional `suit` for a Jack). |
| `draw` | Human draws a card. |
| `accept` | Human accepts the pending penalty. |
| `bot` | One computer move (`botTurn`). |
| `nextRound` | `startRound` for the next round. |
| `finish` | `simulateToEnd` (human is out). |
| `quit` | Clears the game. |
