import { Platform } from 'react-native';

/*
 * THEME: "Midnight Slate".
 * One calm dark base and ONE accent colour (soft gold). Red is used only for hearts,
 * diamonds and warnings. Every screen imports its colours from here so the look stays
 * consistent and can be changed in one place.
 */
export const colors = {
  bg: '#0F1218', // screen background (near-black blue-grey)
  surface: '#171C26', // panels and cards of UI
  surfaceHigh: '#1F2633', // raised panels, buttons
  border: '#2A3342',
  bgTop: '#171E2E', // top of the screen gradient
  bgBottom: '#0A0D12', // bottom of the screen gradient
  gold: '#D9B26A', // the single accent colour
  goldLight: '#EFD398', // highlight end of gold gradients
  goldDark: '#B48A46', // shadow end of gold gradients
  goldSoft: 'rgba(217, 178, 106, 0.16)',
  goldLine: 'rgba(217, 178, 106, 0.30)', // thin gold borders
  text: '#E8EAF0',
  textMuted: '#8B94A7',
  cardFace: '#F4EFE3', // ivory card
  suitRed: '#B83A2E', // hearts, diamonds on ivory
  suitDark: '#1B1F27', // spades, clubs on ivory
  danger: '#E5675A',
  success: '#6FBF8E',
  overlay: 'rgba(5, 7, 10, 0.72)',
};

export const radius = { sm: 8, md: 12, lg: 18, pill: 999 };

// System serif for titles and card numbers (no extra font download needed, works in Expo Go).
export const fonts = {
  serif: Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' }),
  sans: Platform.select({ ios: 'System', android: 'sans-serif', default: 'System' }),
};

export const BOT_DELAY_MS = 700; // pause before each computer move so the player can follow
