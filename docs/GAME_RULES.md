# Game Rules (502)

These are the rules the app implements. They follow the reference site's **standard rules**
(`/rules` page, "Updated 6 November 2026"). Where the site is unclear, this document says what
decision was taken and where in the code it lives.

## 1. The goal

Get rid of all your cards before the others. Cards left in your hand turn into penalty points.
Points carry over from round to round. Anyone who reaches **502 or more is out**. The last
player left wins the game.

## 2. Players and the deck

- 1 human + **1 to 5 computer players** (so 2 to 6 players in total).
- One standard 52-card deck, **no jokers**.
- Play always moves in one direction (no reverse).

## 3. Starting a round

1. Deal **7 cards** to every player still in the game.
2. Turn the next card face up. It starts the discard pile. The rest is the draw pile.
3. If that card is a **2, a Jack, any Ace or the 7 of Hearts**, put it at the **bottom** of the
   deck and turn another one. The starting card has no effect (even an 8).
4. **Who starts:** round 1 = the human. Later rounds = the player with the **fewest points in the
   previous round** (tie: the lowest seat number).

Code: `startRound()` in `src/engine/game.js`, `isBadStartCard()` in `src/engine/cards.js`.

## 4. A turn: do exactly ONE of these

| Action | Detail |
|---|---|
| **Play a card** | It must match the top discard card by **suit or value**. |
| **Draw one card** | The turn ends at once. You cannot play the drawn card until your next turn. Allowed even if you hold a playable card. |

Code: `isCardPlayable()` in `src/engine/rules.js`, `playCard()` and `drawCard()` in `game.js`.

## 5. Special cards

| Card | Effect | Can the next player answer? |
|---|---|---|
| **Jack** (any suit) | Wild. Playable on anything. You **name a suit**. | They must play that suit, or another Jack, or the 7 of Hearts, or draw. |
| **7 of Hearts** | Wild. **Ends the round immediately**; you win the round. Cards left in your hand still count against you. | No. |
| **2** (any suit) | Next player must draw 2. | Play another 2: the total grows (2, 4, 6, 8...). The first player who cannot or will not stack draws everything and their turn ends. |
| **Ace of Spades** | Next player must draw 5. | Play any **other** Ace to pass it on. The penalty stays **5** and never grows. |
| **8** (any suit) | Next player is skipped. | If they hold an 8 they may play it and the skip moves on. Otherwise they lose the turn **without drawing**. |
| **A♥ A♦ A♣** | No effect on their own. Only used to pass on an Ace of Spades penalty. | |

### Penalties come first

While a 2-penalty, Ace-penalty or skip is waiting, you may **only** answer with the matching card
(a 2, an Ace or an 8) or **accept** the penalty. **Jacks and the 7 of Hearts cannot be played**
then. After the penalty is accepted, the top card's effect is spent and normal matching resumes.

Code: the penalty branch at the top of `isCardPlayable()`; `acceptPenalty()` in `game.js`.

## 6. When the draw pile is empty

All discards **except the top card** are shuffled into a new draw pile (`reshuffleIfNeeded()`).
If there are still no cards, the player simply passes. The game never crashes.

## 7. End of a round

The round ends the moment a player **plays their last card** or **plays the 7 of Hearts**.
If the last card was a 2 or the Ace of Spades, the next player must **still draw the penalty**
(without a chance to answer it) before scoring.

## 8. Scoring (points for each card left in your hand)

| Cards | Points |
|---|---|
| 7♥ and A♠ | 100 each |
| any 2, any 8, any Jack | 30 each |
| A♥, A♦, A♣ | 20 each |
| 10, Q, K | 10 each |
| 3, 4, 5, 6, 9 and the other 7s | 5 each |

A player who empties their hand scores 0. A player who wins with the 7 of Hearts still counts
the cards left in their hand. Example from the site: A♠ + J♦ + 4♣ = 100 + 30 + 5 = **135**.

Code: `cardPoints()` and `handPoints()` in `src/engine/cards.js`.

## 9. Elimination and winning

After each round:

1. Players with a total of **502 or more are eliminated** (several can go out together).
2. **Exception:** the round's winner is not eliminated in that round (even if a 7♥ finish pushed
   them over 502). They are checked again after the next round.
3. **Tie-break:** if every remaining player is over 502 in the same round, the **lowest total wins**.
   If only one player is still under 502, that player wins.
4. The game ends when one player is left.

If the **human is eliminated**, the game ends for them as a loss. The remaining computer players
finish the game in the background (`simulateToEnd()`) so we can show a winner and final standings.

Code: `endRound()` in `src/engine/game.js`.

## 10. Ambiguous points and the decision taken

The site leaves some situations open. These are the decisions, so any examiner question has an answer.

| # | Question | Decision | Why |
|---|---|---|---|
| 1 | Can the 7♥ end the round while a penalty is pending? | **No.** | The site says a Jack or 7♥ "cannot cancel a pending penalty". Decided by the project brief. |
| 2 | Who starts a later round: "fewest points" or "last round's winner"? | **Fewest points** in the previous round; tie goes to the lowest seat. | The two statements agree almost always (the winner usually has 0 points). When a 7♥ winner holds cards the site is silent, so the stated rule wins. |
| 3 | Does a round winner who is over 502 count as "crossed" in the tie-break? | **Yes.** The game-end checks (only one player under 502 / everyone over 502) run **first**; the winner's protection only applies if the game is not decided. | Keeps one clear order of checks; documented in `endRound()`. |
| 4 | Last card is the Ace of Spades **passed on** by another Ace: does the next player draw? | **Yes**, they draw the 5. | The passed Ace carries the penalty. |
| 5 | Last card is an 8 or a Jack. | No extra effect; round simply ends. | The site only describes a final 2 or A♠. |
| 6 | Penalty larger than the cards that exist. | Draw as many as exist, then continue. | Never crash. |
| 7 | Draw pile empty and only one discard card. | The player passes. | Matches the site's reshuffle rule with nothing to shuffle. |
| 8 | Everyone is stuck (no cards to draw, nobody can play). | After every active player passes in a row, the round ends. The player with the **fewest hand points** wins it. | Prevents an endless game. Very rare. |
| 9 | Can I draw voluntarily while a penalty is pending? | **No.** You answer it or accept it. | The site says only the matching card type or accepting is allowed. |
| 10 | Can an 8 answer a 2-penalty? | **No.** A 2 answers a 2, an Ace answers an Ace penalty, an 8 answers a skip. | "Matching card type" in the site's wording. |
| 11 | Does the 7♥ obey a Jack's suit demand? | **No**, it is wild and can always be played (when no penalty is pending). | The site lists it as wild; the Jack row even says the next player may answer with the 7♥. |
| 12 | What is "On the 9 of Clubs you may play any Club or any 9"? | Just an example of normal suit-or-value matching. | Nothing special is implemented for the 9♣. |
| 13 | The site's example says Hina "still counts the 8 cards left in her hand", but the example only supports 10. | The app follows the written rules, not that number. | The example's card count cannot be derived from its text. |

## 11. Optional variants of the site that are NOT used

The site's `/house-rules` page lists optional variants. This app uses the **standard** rules:

- A Jack names a **suit only** (not a value).
- Aces do **not** stack. The Ace of Spades penalty stays 5.
- A Jack or 7♥ cannot cancel a penalty.
- You cannot play a card after drawing in the same turn.
- A 7♥ winner still counts the cards in their hand (does not score 0).
