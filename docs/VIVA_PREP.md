# Viva Preparation

Short answers to say out loud, and a 2-minute demo script.

## A. The project in one breath

"This is the card game 502 built with React Native and Expo. You play against 1 to 5 computer
players. The rules match the reference website. The game logic is plain JavaScript in `src/engine`,
the screens are in `app/`, and finished games are saved to Firebase Firestore so a History screen
can list them."

## B. Likely questions (about 30)

### React Native basics

1. **What is React Native?**
   A framework to build real mobile apps with JavaScript and React. `View` and `Text` become native Android/iOS components.

2. **What is Expo? Why not plain React Native?**
   Expo is a toolkit on top of React Native. I can run the app on my phone with Expo Go without installing Android Studio.

3. **What is a component?**
   A function that returns UI. Example: `PlayingCard` draws one card from a `card` prop.

4. **What are props and state?**
   Props are inputs passed in (like `width` to `PlayingCard`). State is data that changes over time and makes the screen redraw (like the game object).

5. **Which React Native components did you use?**
   `View`, `Text`, `Pressable`, `ScrollView`, `FlatList`, `TextInput`, `Modal`, `ActivityIndicator`, `StyleSheet`, `KeyboardAvoidingView`.

6. **How did you make it responsive?**
   `useWindowDimensions` gives the screen width. Card size is `width / 6` clamped to 52-76 px, seats are sized from the width, and `SafeAreaView` handles notches.

7. **How does navigation work?**
   Expo Router. Each file in `app/` is a screen: `index.js` is Home, `game.js` is `/game`, and `history/[id].js` takes an id from the URL.

### Hooks

8. **Which hooks did you use and why?**
   - `useState`: local UI state (paused, suit picker, load status).
   - `useEffect`: the bot timer, redirects, loading data.
   - `useRef`: the tap lock and "save only once".
   - `useMemo`: the set of playable card ids.
   - `useCallback`: stable functions for `load` and `save`.
   - `useReducer` (in the provider): the game state.
   - `useContext` (inside `useGame`): reads the shared state.

9. **What does the dependency array of `useEffect` do?**
   The effect re-runs only when something in the array changes. The bot effect depends on `game`, so it re-runs after every move.

10. **Why do you return a cleanup function in `useEffect`?**
    `clearTimeout(timer)`, so a bot move is cancelled if the player pauses or the screen closes.

### State and architecture

11. **Why `useReducer` and not Redux?**
    The state is one object with a few actions. A reducer is built into React; Redux would be extra code for no gain.

12. **Why do you also use Context?**
    Expo Router creates each screen separately. Context lets every screen read the same game state.

13. **Explain what happens when I tap a card.**
    Tap → `onCardPress` checks it is my turn and the card is playable → `act('play')` → `dispatch` → `gameReducer` → `playCard` in the engine → new state → React re-renders.

14. **Why is the engine separate from the UI?**
    So the rules can be tested alone (90 Jest tests) and the UI cannot break them.

15. **What is a pure function?**
    Same input gives the same output with no side effects. The engine copies the state instead of editing it. Randomness comes in through a seed.

16. **Why must state be copied, not edited?**
    React detects changes by comparing objects. A new object means "redraw".

### The rules in code

17. **Where is the rule for which cards are playable?**
    `isCardPlayable` in `src/engine/rules.js`. A pending penalty is checked first, then wild cards, then a Jack's suit demand, then suit-or-value matching.

18. **How do 2s stack?**
    In `playCard`, if a draw2 penalty was already pending, the new amount is the old amount + 2.

19. **How does the Ace of Spades work?**
    It sets `{type:'ace', amount:5}`. Another Ace keeps the same penalty and passes it on. Aces do not add up.

20. **How is an 8 skip handled?**
    It sets `{type:'skip'}`. The next player may only play an 8 or accept, and accepting loses the turn without drawing.

21. **How does the Jack work?**
    The UI asks for a suit first, then `playCard` stores it in `demandedSuit`. Any card played afterwards clears it.

22. **What if the draw pile is empty?**
    `reshuffleIfNeeded` keeps the top card and shuffles the other discards into the draw pile. If nothing exists, the player just passes.

23. **How does the last-card penalty work?**
    In `playCard`, if the hand is empty and the card created a draw penalty, the next player draws it with `drawCards` before `endRound` scores.

24. **How is elimination decided?**
    `endRound` adds hand points to totals. If nobody is under 502, the lowest total wins. If one player is under 502, they win. Otherwise everyone at 502+ is eliminated except the round winner.

25. **What happens when the human is eliminated?**
    The Round Summary button calls `finish`, which runs `simulateToEnd` (bot-vs-bot) so there is a winner and standings.

### The bot

26. **How does the bot decide?**
    `decide()` in `bot.js`: answer a penalty if possible, otherwise play the highest-point legal card, keep the 7♥ until little is left in the hand, name its most common suit after a Jack, otherwise draw. No randomness.

27. **How do you make the bot "wait"?**
    A `useEffect` sets a 700 ms `setTimeout` before dispatching the bot action; the cleanup cancels it.

### Animation, Firebase, testing

28. **Which animation library and where?**
    `react-native-reanimated` (in `package.json`). Used for card deal-in (`FadeInDown`), discard slide-in (`ZoomIn`), card lift (`withSpring`), draw-pile pop, penalty shake (`withSequence`) and win confetti.

29. **How do you call Firebase?**
    `saveGame` uses `addDoc` with `serverTimestamp()`. `fetchGames` uses `query`, `orderBy('createdAt','desc')`, `limit(50)` and `getDocs`. Config comes from `EXPO_PUBLIC_` variables in `.env`.

30. **What if the internet is down?**
    Firestore waits forever offline, so I added a 10-second timeout. Saving shows a red "Couldn't save" message with Try again; History shows an error state with Retry. The game never crashes.

31. **How did you test the game?**
    90 Jest tests: every special card, stacking, skips, penalty-only answers, the last-card penalty, reshuffle, all scoring values, elimination, the round-winner exception, the tie-break, the bot, and bot-only full games.

32. **How do you stop double taps or tapping during a bot turn?**
    `humanTurn` is false on a bot's turn, and a `useRef` tap lock ignores taps within 350 ms.

33. **Is your UI a copy of the website?**
    No. Rules are the same, but the design (Midnight Slate: dark with a gold accent, serif titles, my own layout) is my own.

34. **What would you improve?**
    Firebase login so each user sees only their games; stronger bot strategy; sound effects; tablet layout.

## C. Two-minute demo script

| Time | Do | Say |
|---|---|---|
| 0:00 | Show `package.json` | "Expo, Expo Router, Reanimated for animation, Firebase, AsyncStorage, Haptics, Jest." |
| 0:15 | Home: type name, set 3 opponents, tap Start | "The name is saved on the phone with AsyncStorage." |
| 0:30 | Game: point at the piles and hand | "Opponents on top, piles in the middle, my hand at the bottom. Gold-lifted cards are playable." |
| 0:45 | Tap an unplayable card, then play a card | "Invalid taps are blocked with a warning vibration." |
| 1:00 | Let a bot play | "Each computer move waits 700 ms so I can follow it." |
| 1:10 | Show a penalty banner / suit picker if one appears | "Penalties come first: only a matching card or accept." |
| 1:25 | Open pause menu | "Resume, Restart or Quit." |
| 1:35 | Round summary → Game Over | "Scores carry over, 502 eliminates, and the result is saved to Firestore." |
| 1:50 | Open History, tap a game | "Newest first; loading, empty and error states are handled." |
| 2:00 | Run `npm test` if asked | "90 passing tests for the rules." |

**Tip:** if no special card shows up during the demo, say which card would trigger it and point to
`isCardPlayable` in `src/engine/rules.js`.
