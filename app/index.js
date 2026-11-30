import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import Button from '../src/components/Button';
import PlayingCard from '../src/components/PlayingCard';
import ScreenBackground from '../src/components/ScreenBackground';
import { cardFromId } from '../src/engine/cards';
import { loadSettings, saveSettings } from '../src/services/storage';
import { useGame } from '../src/state/GameContext';
import { colors, fonts, radius } from '../src/theme';
import { tapFeedback } from '../src/utils/haptics';

const MIN_OPPONENTS = 1;
const MAX_OPPONENTS = 5;
const MAX_NAME_LENGTH = 14;
const FAN_CARD_WIDTH = 58;

// The three cards fanned above the logo: Ace of Spades, 7 of Hearts, King of Diamonds
// (the two most dangerous cards in the game, and a King).
const FAN = [
  { card: cardFromId('AS'), rotate: '-14deg', x: 22, y: 8 },
  { card: cardFromId('7H'), rotate: '0deg', x: 0, y: -4 },
  { card: cardFromId('KD'), rotate: '14deg', x: -22, y: 8 },
];

/** Home screen: choose a name and the number of opponents, then start. */
export default function Home() {
  const router = useRouter();
  const { settings, act } = useGame();
  const [name, setName] = useState(settings.playerName);
  const [opponents, setOpponents] = useState(settings.opponents);

  // Load the saved name / opponent count once, when the app opens.
  useEffect(() => {
    loadSettings().then((saved) => {
      if (saved.playerName) setName(saved.playerName);
      if (saved.opponents >= MIN_OPPONENTS && saved.opponents <= MAX_OPPONENTS) setOpponents(saved.opponents);
    });
  }, []);

  const changeOpponents = (delta) => {
    const next = Math.min(MAX_OPPONENTS, Math.max(MIN_OPPONENTS, opponents + delta));
    if (next !== opponents) tapFeedback();
    setOpponents(next);
  };

  const startGame = () => {
    const playerName = name.trim() || 'You';
    saveSettings({ playerName, opponents });
    act('start', { settings: { playerName, opponents } });
    router.push('/game');
  };

  return (
    <ScreenBackground>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Animated.View entering={FadeInDown.duration(600)} style={styles.hero}>
            {/* Fan of three cards */}
            <View style={styles.fan}>
              {FAN.map(({ card, rotate, x, y }) => (
                <View
                  key={card.id}
                  style={[styles.fanCard, { transform: [{ translateX: x }, { translateY: y }, { rotate }] }]}
                >
                  <PlayingCard card={card} width={FAN_CARD_WIDTH} />
                </View>
              ))}
            </View>

            <Text style={styles.logo}>502</Text>

            {/* Ornament: line - diamond - line */}
            <View style={styles.ornament}>
              <View style={styles.line} />
              <Text style={styles.diamond}>◆</Text>
              <View style={styles.line} />
            </View>
            <Text style={styles.tagline}>The card game of survival</Text>
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(250).duration(500)} style={styles.panel}>
            <Text style={styles.label}>Your name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Enter your name"
              placeholderTextColor={colors.textMuted}
              maxLength={MAX_NAME_LENGTH}
              style={styles.input}
              accessibilityLabel="Your name"
            />

            <Text style={[styles.label, styles.labelGap]}>Opponents</Text>
            <View style={styles.stepper}>
              <StepButton label="−" onPress={() => changeOpponents(-1)} disabled={opponents <= MIN_OPPONENTS} />
              <View style={styles.countBox}>
                <Text style={styles.count} accessibilityLabel={`${opponents} opponents`}>
                  {opponents}
                </Text>
                <Text style={styles.countCaption}>computer {opponents === 1 ? 'player' : 'players'}</Text>
              </View>
              <StepButton label="+" onPress={() => changeOpponents(1)} disabled={opponents >= MAX_OPPONENTS} />
            </View>
          </Animated.View>

          <Button title="Start Game" onPress={startGame} style={styles.btn} />
          <Button title="History" variant="secondary" onPress={() => router.push('/history')} style={styles.btn} />
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenBackground>
  );
}

/** Round − / + button for the opponent count. */
function StepButton({ label, onPress, disabled }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label === '+' ? 'More opponents' : 'Fewer opponents'}
      style={({ pressed }) => [styles.step, pressed && styles.stepPressed, disabled && styles.stepDisabled]}
    >
      <Text style={styles.stepText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', padding: 24, maxWidth: 520, width: '100%', alignSelf: 'center' },
  hero: { alignItems: 'center', marginBottom: 24 },
  fan: { height: 108, width: 200, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  fanCard: { position: 'absolute' },
  logo: {
    color: colors.gold,
    fontSize: 80,
    fontFamily: fonts.serif,
    fontWeight: '700',
    letterSpacing: 6,
    textShadowColor: 'rgba(217, 178, 106, 0.45)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 18,
  },
  ornament: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 2 },
  line: { width: 56, height: 1, backgroundColor: colors.goldLine },
  diamond: { color: colors.gold, fontSize: 12 },
  tagline: { color: colors.textMuted, fontSize: 14, letterSpacing: 2, marginTop: 8, textTransform: 'uppercase' },
  panel: {
    backgroundColor: 'rgba(23, 28, 38, 0.92)',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.goldLine,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  label: { color: colors.gold, fontSize: 12, textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 8, fontWeight: '700' },
  labelGap: { marginTop: 20 },
  input: {
    backgroundColor: colors.surfaceHigh,
    color: colors.text,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 17,
  },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  step: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceHigh,
    borderWidth: 1,
    borderColor: colors.goldLine,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepPressed: { borderColor: colors.gold },
  stepDisabled: { opacity: 0.35 },
  stepText: { color: colors.gold, fontSize: 28, lineHeight: 32 },
  countBox: { alignItems: 'center' },
  count: { color: colors.text, fontSize: 40, fontFamily: fonts.serif, fontWeight: '700', lineHeight: 46 },
  countCaption: { color: colors.textMuted, fontSize: 11, letterSpacing: 0.5 },
  btn: { marginBottom: 12 },
});
