# Design Decisions

Why each choice was made, and what the alternative was.

## Part 1: Technical decisions

| Decision | Chosen | Alternative | Why |
|---|---|---|---|
| App framework | **Expo** | Bare React Native | Runs on a real phone in Expo Go with one QR code. No Android Studio or Xcode needed. All packages used work in Expo Go. |
| Navigation | **Expo Router** (file-based) | React Navigation set up by hand | A file in `app/` is a screen, so the folder *is* the navigation map, easy to explain. Expo Router is built on React Navigation, so nothing is lost. |
| State | **`useReducer`** (+ Context to share it) | Redux, or many `useState` calls | The game has many actions on one state object. A reducer keeps every change in one place. Redux would add a library and boilerplate for no benefit. Context is only the "pipe" that lets all screens read the same state, because Expo Router builds each screen separately. |
| Language | **Plain JavaScript** + JSDoc comments | TypeScript | Simpler to explain line by line in a viva. JSDoc comments still document inputs and outputs. |
| Database (bonus) | **Cloud Firestore** | Realtime Database | Documents and queries (`orderBy createdAt desc, limit 50`) match "a list of games" naturally. Realtime Database is a big JSON tree and sorting is weaker. |
| Animation | **react-native-reanimated** | The built-in `Animated` API | The teacher's animation-site link was not given, so Reanimated was chosen. It has ready-made entering animations (`FadeInDown`, `ZoomIn`) and springs, so animations are a few lines. It also respects the phone's "reduce motion" setting. It is a real dependency and is used in the game screen, Home, Round Summary, Game Over and four components. |
| Game logic | **A pure engine separate from the UI** | Rules written inside the screens | The engine has no React. It can be tested alone (90 tests), the UI cannot break a rule, and "where is rule X?" has one answer. |
| Testing | **Plain Jest** (`babel-preset-expo`) | `jest-expo` preset | The engine is pure JavaScript, so React Native mocks are not needed. Fewer moving parts. |
| Randomness | **A seed inside each action** | `Math.random()` inside the reducer | Keeps the reducer pure and tests repeatable. |
| Immutability | Each engine function returns a **new** state | Editing the state in place | React redraws only when it sees a new object. Also avoids hidden bugs. |
| Hardware feedback | `expo-haptics` | None | The brief asked for haptics. Warning vibration on invalid taps, success/error on the result. |
| Saved settings | AsyncStorage | Firebase | The name is only needed on this phone; no network needed. |

### Choices inside the engine

- **One legality function** (`isCardPlayable`) is used by the reducer, the UI highlights and the bot, so they can never disagree.
- **Penalties are one object** (`{type, amount}`) instead of separate flags. The check "is a penalty pending?" is a single `if`.
- **Invalid moves return the same state object.** The UI does not need try/catch.
- **Safety limits** (draw loop guard, stalemate detection, `MAX_TURNS_PER_ROUND`, `MAX_ROUNDS`) make sure the app can never freeze.

## Part 2: The computer opponent

A simple, explainable rule-of-thumb bot. There is no randomness other than the shuffle.

1. **Penalty pending?** Answer it with a matching card if it has one (highest points first), otherwise accept it.
2. **Otherwise** play the legal card worth the most points. Rationale: points in hand are what hurt in scoring, so shed dangerous cards first.
3. **Keep the 7♥** until it is useful: play it when the rest of the hand is worth 40 points or less (ending the round costs little), or when the whole hand is worth 200+ (holding the 7♥ plus the A♠ is too dangerous).
4. **After a Jack** name the suit it holds the most of, so it can keep playing.
5. **Nothing playable** → draw.

*Why not smarter?* Every line must be explainable. A heuristic can be described in 30 seconds and
tested exactly (see `bot.test.js`). Alternatives such as Monte Carlo search would be harder to
explain and slower on a phone.

*Why a 700 ms delay?* So the human can follow what happened. It is one constant (`BOT_DELAY_MS`).

## Part 3: UI and UX decisions

### Theme: "Midnight Slate"

A calm, premium look: one dark base and **one** accent. It is deliberately **not** a green casino
felt and does not copy the reference website.

| Role | Colour |
|---|---|
| Background | `#0F1218` (near-black blue-grey) |
| Panels | `#171C26`, raised `#1F2633`, borders `#2A3342` |
| Accent (the only bright colour) | Soft gold `#D9B26A` |
| Card face | Ivory `#F4EFE3` with muted red `#B83A2E` and charcoal `#1B1F27` suits |
| Warning | Soft red `#E5675A` (penalties, errors) |
| Success | Green `#6FBF8E` (saved, WON) |

Why: dark with one gold accent reads as elegant, makes the ivory cards stand out, and is easy on
the eyes. Red is kept for hearts, diamonds and warnings, so it keeps its meaning.

**Finishing touches:** a soft dark gradient behind every screen with two faint corner suit symbols;
a gold gradient on the main button; thin gold outlines (`goldLine`) on panels; cards with corner
indexes like real cards and a glowing gold outline when playable; card backs with a ringed "502";
a stacked draw pile; a rounded "mat" under the two piles; and an initial-letter avatar on each
opponent that lights up on their turn. These are visual only. No game logic is involved.

### Typography
A **serif** (Georgia on iOS, the system serif on Android) for the big "502", titles and card
numbers, giving a classic playing-card feel. A clean **sans-serif** for interface text. System
fonts mean no font download and no loading flicker.

### Layout
- Opponents on top, piles in the middle, your hand at the bottom within thumb reach.
- The playable cards **lift and get a gold outline**; unplayable cards are **dimmed**, so the player never has to guess.
- Card width is calculated from the screen width (`width / 6`, clamped to 52 to 76 px), so it works on small and large phones.
- The hand scrolls sideways and cards overlap, so even 20+ cards fit.
- Safe areas are respected on every screen (`SafeAreaView`).
- Content on wide screens is limited to about 560 px so tablets are not stretched.

### Animations
Subtle, never flashy; each one has a meaning:

| Animation | Meaning |
|---|---|
| Cards deal in with a stagger | "Your cards were dealt" |
| Playable cards spring up | "You can play these" |
| New card springs onto the discard pile | "Something was played" |
| Draw pile pops | "A card left the pile" |
| Penalty banner shakes | "Danger" |
| Gold confetti on the win screen | Celebration |

### Accessibility
- Every button and card has an `accessibilityLabel` ("7 of Hearts, playable").
- The penalty banner is a live region, so screen readers announce it.
- Touch targets are at least 44 to 52 px.
- State is never shown by colour alone: playable also means lifted and outlined; penalties have text.
- Shake and confetti are skipped when the phone's **reduce motion** setting is on.
- Haptics give feedback for people who cannot watch the screen closely.

### Protection against invalid actions
- Taps are ignored while a bot is playing (`humanTurn` is false).
- A 350 ms tap lock ignores double taps.
- Tapping a card that cannot be played gives a warning vibration and does nothing.
- The engine itself refuses illegal moves, so even a UI bug cannot create an illegal state.
- The Android back button opens the pause menu instead of leaving the game.

## Part 4: Other documented choices

- **Human eliminated:** the remaining players finish the game bot-vs-bot (`simulateToEnd`) so the player still sees a winner and final standings. Simpler than ending the game with no winner, and still follows the rules.
- **Round winner exception vs. tie-break order:** see `GAME_RULES.md` section 10.
- **Firestore without login:** acceptable for a course project; documented limits in `FIREBASE.md`.
