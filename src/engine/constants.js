// Fixed numbers used by the game rules. Keeping them here means no "magic numbers"
// are scattered through the code, and changing a rule only needs one edit.

export const HAND_SIZE = 7; // cards dealt to each player at the start of a round
export const ELIMINATION_SCORE = 502; // reach this total and you are out
export const ACE_PENALTY = 5; // cards drawn because of the Ace of Spades
export const DRAW2_PENALTY = 2; // cards added by each 2

// Suit codes: S = Spades, H = Hearts, D = Diamonds, C = Clubs
export const SUITS = ['S', 'H', 'D', 'C'];
export const SUIT_SYMBOLS = { S: '♠', H: '♥', D: '♦', C: '♣' };
export const SUIT_NAMES = { S: 'Spades', H: 'Hearts', D: 'Diamonds', C: 'Clubs' };
export const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

// Names given to the computer players (seat 1, 2, 3 ...)
export const BOT_NAMES = ['Rustam', 'Hina', 'Zain', 'Ayesha', 'Bilal'];

// Penalty types a player can be facing at the start of their turn
export const PENALTY = { DRAW2: 'draw2', ACE: 'ace', SKIP: 'skip' };

// Game phases
export const PHASE = { PLAYING: 'playing', ROUND_OVER: 'roundOver', GAME_OVER: 'gameOver' };
