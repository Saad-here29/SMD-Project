import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../src/components/Button';
import { loadSettings, saveSettings } from '../src/services/storage';
import { useGame } from '../src/state/GameContext';
import { colors, fonts, radius } from '../src/theme';
import { tapFeedback } from '../src/utils/haptics';

const MIN_OPPONENTS = 1;
const MAX_OPPONENTS = 5;
const MAX_NAME_LENGTH = 14;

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
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Animated.View entering={FadeInDown.duration(600)} style={styles.hero}>
            <Text style={styles.logo}>502</Text>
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
              <Text style={styles.count} accessibilityLabel={`${opponents} opponents`}>
                {opponents}
              </Text>
              <StepButton label="+" onPress={() => changeOpponents(1)} disabled={opponents >= MAX_OPPONENTS} />
            </View>
          </Animated.View>

          <Button title="Start Game" onPress={startGame} style={styles.btn} />
          <Button title="History" variant="secondary" onPress={() => router.push('/history')} style={styles.btn} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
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
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { flexGrow: 1, justifyContent: 'center', padding: 24, maxWidth: 520, width: '100%', alignSelf: 'center' },
  hero: { alignItems: 'center', marginBottom: 28 },
  logo: { color: colors.gold, fontSize: 84, fontFamily: fonts.serif, fontWeight: '700', letterSpacing: 4 },
  tagline: { color: colors.textMuted, fontSize: 15, letterSpacing: 1 },
  panel: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
    marginBottom: 20,
  },
  label: { color: colors.textMuted, fontSize: 13, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 },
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
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepPressed: { borderColor: colors.gold },
  stepDisabled: { opacity: 0.35 },
  stepText: { color: colors.gold, fontSize: 28, lineHeight: 32 },
  count: { color: colors.text, fontSize: 40, fontFamily: fonts.serif, fontWeight: '700' },
  btn: { marginBottom: 12 },
});
