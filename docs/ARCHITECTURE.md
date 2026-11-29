# Architecture

## 1. The big idea

The app has **three layers**. Each layer only talks to the one below it.

```mermaid
flowchart TB
  subgraph UI["UI layer (React Native)"]
    S["Screens in app/ <br/> Home, Game, Round Summary, Game Over, History"]
    C["Components in src/components/ <br/> PlayingCard, OpponentSeat, ..."]
  end
  subgraph STATE["State layer"]
    CTX["GameContext (shares state)"]
    RED["gameReducer (useReducer)"]
  end
  subgraph ENGINE["Game engine (plain JavaScript, no React)"]
    G["game.js <br/> turns, special cards, scoring"]
    R["rules.js <br/> is this card playable?"]
    B["bot.js <br/> computer opponent"]
    SIM["simulate.js <br/> finish a game bot-vs-bot"]
  end
  subgraph SERVICES["Services"]
    FB["Firebase Firestore <br/> save + read history"]
    ST["AsyncStorage <br/> saved name"]
  end
  S --> CTX --> RED --> G
  RED --> B
  RED --> SIM
  G --> R
  B --> R
  S --> C
  S --> FB
  S --> ST
```

**Why this split?** The rules of the game never import React. That means:

- the rules can be tested with Jest in milliseconds (90 tests);
- the UI cannot accidentally break a rule;
- an examiner asking "where is rule X?" always gets the answer "in `src/engine/`".

## 2. Folder structure

```
SMD-Project/
├── app/                  Screens. Expo Router turns each file into a route.
│   ├── _layout.js        Root layout: provides the game state to all screens
│   ├── index.js          Home screen            (route "/")
│   ├── game.js           Game table             ("/game")
│   ├── round-summary.js  After every round      ("/round-summary")
│   ├── game-over.js      Final result + save    ("/game-over")
│   └── history/          index.js = list ("/history"), [id].js = details ("/history/abc")
├── src/
│   ├── engine/           THE GAME RULES (no React): cards, rules, game, bot, simulate, random
│   ├── state/            useReducer + Context that connect the UI to the engine
│   ├── components/       Reusable UI pieces
│   ├── services/         Firebase, local storage, the record saved to Firestore
│   ├── theme/            Colours, spacing, fonts (the "Midnight Slate" design)
│   └── utils/            Small helpers: haptics, card text, date formatting
├── __tests__/            Jest tests
├── docs/                 This documentation
├── assets/               App icon and splash images
├── app.json              Expo app settings
├── babel.config.js       JavaScript compiler settings
├── package.json          Dependencies and scripts
└── .env.example          Template for the Firebase settings
```

## 3. Data flow: from a tap to the screen

```mermaid
sequenceDiagram
  participant U as Player
  participant S as game.js (screen)
  participant C as GameContext
  participant R as gameReducer
  participant E as engine (playCard)
  U->>S: taps a card
  S->>S: is it my turn? is the card playable? (tap lock)
  S->>C: act('play', { cardId })
  C->>R: dispatch({ type:'play', cardId, seed })
  R->>E: playCard(game, cardId, suit, rng)
  E-->>R: NEW game state (old one untouched)
  R-->>C: new state
  C-->>S: React re-renders with the new state
  S-->>U: card slides onto the discard pile
```

In words: **tap → dispatch → reducer → engine → new state → re-render.**

Two important details:

1. **The engine never edits the old state.** `playCard` copies the state, changes the copy, and
   returns it. React sees a new object and redraws. Invalid moves return the *same* object, so
   the UI can simply ignore them.
2. **The reducer is pure.** Randomness (shuffling) would make it unpredictable, so every action
   carries a `seed` number. The reducer turns it into a random-number function
   (`rngFromSeed`). Same state + same action = same result, which makes it testable.

## 4. How the computer's turn loop works

The bot loop lives in `app/game.js` as a `useEffect`:

```mermaid
flowchart TD
  A["game state changes"] --> B{"phase = playing and current player is a computer and not paused?"}
  B -- no --> Z["do nothing"]
  B -- yes --> C["wait 700 ms (BOT_DELAY_MS)"]
  C --> D["dispatch bot action"]
  D --> E["botTurn(): decide() then playCard / drawCard / acceptPenalty"]
  E --> F["new state"]
  F --> A
```

- Each bot move changes `game`, which re-runs the effect for the next player. That is why no
  `while` loop is needed.
- When the player pauses, `paused` becomes true, the condition fails and the timer is cleared.
- While a bot is thinking, taps from the human are ignored (`humanTurn` is false). A 350 ms tap
  lock also ignores double taps.
- When the round ends, the same effect waits 1.2 seconds and moves to the Round Summary.

## 5. Screens and navigation

```mermaid
flowchart LR
  H["Home"] -->|Start Game| G["Game"]
  H -->|History| HL["History list"] --> HD["Game details"]
  G -->|round ends| RS["Round Summary"]
  RS -->|Next Round| G
  RS -->|game decided or you are out| GO["Game Over"]
  GO -->|Play Again| G
  GO -->|Home| H
  G -->|pause: Quit| H
```

`router.replace` is used between game screens so the back stack does not fill up, and the
swipe-back gesture is disabled on the three game screens.

## 6. Saving to Firebase

On the Game Over screen, `buildGameRecord()` makes a plain object and `saveGame()` stores it in
the Firestore collection `games`. If it fails, a small red message appears. The game is never
blocked. Details: `docs/FIREBASE.md`.
