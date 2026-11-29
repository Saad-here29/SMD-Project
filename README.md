# 502 Card Game

A mobile version of the card game **502** built with **React Native (Expo)** for the course
*Software for Mobile Devices*. Play on one phone against 1 to 5 computer opponents.

The game rules follow the reference game (https://502-game.vercel.app/). The interface and
experience are an original design ("Midnight Slate").

## Features

- Full 502 rules: Jack (wild, names a suit), 7 of Hearts (ends the round), stacking 2s, Ace of
  Spades (draw 5, passed on with other Aces), 8 skip, penalties-first, last-card penalty,
  reshuffling, scoring and elimination at 502.
- 1 to 5 computer opponents with a simple rule-based strategy.
- Round summary, game over screen with final standings, restart and play again.
- Animations (Reanimated) and haptic feedback.
- **Bonus:** results saved to Cloud Firestore and a History screen with details.
- 90 Jest unit tests for the rules, the bot and the saved data.

## Screenshots

| Home | Game | Penalty |
|---|---|---|
| _add screenshot_ | _add screenshot_ | _add screenshot_ |

| Round summary | Game over | History |
|---|---|---|
| _add screenshot_ | _add screenshot_ | _add screenshot_ |

## Tech stack

- Expo SDK 58, React Native 0.88, React 19
- Expo Router (navigation)
- `react-native-reanimated` (animations), `expo-haptics`
- Firebase JS SDK + Cloud Firestore
- AsyncStorage (saved name)
- Jest (tests)
- Plain JavaScript with JSDoc comments

## How to run

**Requirements:** Node.js, and the **Expo Go** app on your phone (same Wi-Fi as your computer).

```bash
git clone https://github.com/Saad-here29/SMD-Project.git
cd SMD-Project
npm install
copy .env.example .env    # Windows (use cp on Mac/Linux), then fill in your Firebase values (docs/FIREBASE.md)
npx expo start -c
```

Scan the QR code with Expo Go (Android) or the Camera app (iPhone). If it will not connect, use
`npx expo start --tunnel`.

The game works without Firebase; only saving and the History screen need it.

## Run the tests

```bash
npm test
```

## Documentation

| File | Contents |
|---|---|
| [docs/GAME_RULES.md](docs/GAME_RULES.md) | The rules in plain English and every ambiguous point with the decision taken |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Folder structure, data flow, bot loop (with diagrams) |
| [docs/FILE_GUIDE.md](docs/FILE_GUIDE.md) | Every file and every dependency |
| [docs/FUNCTIONS.md](docs/FUNCTIONS.md) | The important functions with examples |
| [docs/GAME_FLOW.md](docs/GAME_FLOW.md) | Game lifecycle and the state shape |
| [docs/DESIGN_DECISIONS.md](docs/DESIGN_DECISIONS.md) | Why each technical and design choice was made |
| [docs/FIREBASE.md](docs/FIREBASE.md) | Firebase setup, data model, rules, saving and reading |
| [docs/VIVA_PREP.md](docs/VIVA_PREP.md) | Likely viva questions and a demo script |

## Project structure

```
app/        screens (Expo Router)
src/engine  game rules, bot (plain JavaScript)
src/state   reducer + context
src/        components, services, theme, utils
__tests__/  Jest tests
docs/       documentation
```
