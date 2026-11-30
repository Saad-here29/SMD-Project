import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../src/components/Button';
import Confetti from '../src/components/Confetti';
import ScreenBackground from '../src/components/ScreenBackground';
import { getStandings } from '../src/engine/game';
import { buildGameRecord } from '../src/services/gameRecord';
import { saveGame } from '../src/services/gamesService';
import { useGame } from '../src/state/GameContext';
import { colors, fonts, radius } from '../src/theme';
import { errorFeedback, successFeedback } from '../src/utils/haptics';

/** Final screen: win / lose, standings, Play Again and Home. */
export default function GameOver() {
  const router = useRouter();
  const { game, settings, startedAt, act } = useGame();
  const won = game?.gameWinner === 0;
  const [saveStatus, setSaveStatus] = useState('saving'); // 'saving' | 'saved' | 'failed'
  const saveStarted = useRef(false); // makes sure we save only ONCE per game

  /** Sends the result to Firestore. Failure only shows a small message; it never blocks the screen. */
  const save = useCallback(async () => {
    setSaveStatus('saving');
    const record = buildGameRecord(game, settings, startedAt, Date.now());
    const result = await saveGame(record);
    setSaveStatus(result.ok ? 'saved' : 'failed');
  }, [game, settings, startedAt]);

  useEffect(() => {
    if (!game) {
      router.replace('/');
      return;
    }
    (won ? successFeedback : errorFeedback)();
    if (!saveStarted.current) {
      saveStarted.current = true;
      save();
    }
  }, [game, won, router, save]);

  if (!game) return <SafeAreaView style={styles.safe} />;
  const standings = getStandings(game);

  const playAgain = () => {
    act('start', { settings }); // same name and opponent count
    router.replace('/game');
  };
  const goHome = () => {
    act('quit');
    router.replace('/');
  };

  return (
    <ScreenBackground>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.emblem, won ? styles.emblemWon : styles.emblemLost]}>{won ? '♛' : '♠'}</Text>
        <Animated.Text
          entering={ZoomIn.springify().damping(10).duration(700)}
          style={[styles.result, won ? styles.won : styles.lost]}
        >
          {won ? 'You won!' : 'You lost'}
        </Animated.Text>
        <Text style={styles.sub}>
          {won ? 'The last player standing.' : `${game.players[game.gameWinner].name} won the game.`} · {game.round}{' '}
          {game.round === 1 ? 'round' : 'rounds'}
        </Text>

        <View style={styles.table}>
          {standings.map((s, i) => (
            <Animated.View
              key={s.name}
              entering={FadeInDown.delay(400 + i * 100).duration(400)}
              style={[styles.row, i === 0 && styles.first]}
            >
              <Text style={styles.rank}>{i + 1}</Text>
              <View style={styles.nameBox}>
                <Text style={styles.name}>
                  {s.isHuman ? `${s.name} (you)` : s.name}
                  {s.isWinner ? '  ★' : ''}
                </Text>
                <Text style={styles.detail}>
                  {s.isWinner ? 'Winner' : `Out in round ${s.eliminatedInRound}`}
                </Text>
              </View>
              <Text style={styles.total}>{s.total}</Text>
            </Animated.View>
          ))}
        </View>

        <View style={styles.saveBox} accessibilityLiveRegion="polite">
          {saveStatus === 'saving' && <Text style={styles.saveText}>Saving result…</Text>}
          {saveStatus === 'saved' && <Text style={[styles.saveText, styles.saveOk]}>Result saved to history</Text>}
          {saveStatus === 'failed' && (
            <>
              <Text style={[styles.saveText, styles.saveFail]}>Couldn't save this game (offline?)</Text>
              <Button title="Try again" variant="ghost" onPress={save} style={styles.retry} />
            </>
          )}
        </View>

        <Button title="Play Again" onPress={playAgain} style={styles.btn} />
        <Button title="Home" variant="secondary" onPress={goHome} style={styles.btn} />
      </ScrollView>
      {won && <Confetti />}
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 24, maxWidth: 560, width: '100%', alignSelf: 'center' },
  emblem: { fontSize: 64, textAlign: 'center', fontFamily: fonts.serif },
  emblemWon: { color: colors.gold, textShadowColor: 'rgba(217, 178, 106, 0.5)', textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 16 },
  emblemLost: { color: 'rgba(232, 234, 240, 0.35)' },
  result: { fontSize: 48, fontFamily: fonts.serif, textAlign: 'center', fontWeight: '700' },
  won: { color: colors.gold },
  lost: { color: colors.text },
  sub: { color: colors.textMuted, textAlign: 'center', marginTop: 4, marginBottom: 20 },
  table: { backgroundColor: 'rgba(23, 28, 38, 0.92)', borderRadius: radius.lg, borderWidth: 1, borderColor: colors.goldLine, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', padding: 14, borderTopWidth: 1, borderTopColor: colors.border },
  first: { backgroundColor: colors.goldSoft, borderTopWidth: 0 },
  rank: { color: colors.gold, fontSize: 20, fontFamily: fonts.serif, width: 32 },
  nameBox: { flex: 1 },
  name: { color: colors.text, fontSize: 16, fontWeight: '600' },
  detail: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  total: { color: colors.text, fontSize: 20, fontWeight: '700' },
  btn: { marginTop: 12 },
  saveBox: { alignItems: 'center', marginTop: 16, minHeight: 24 },
  saveText: { color: colors.textMuted, fontSize: 13 },
  saveOk: { color: colors.success },
  saveFail: { color: colors.danger },
  retry: { minHeight: 40 },
});
