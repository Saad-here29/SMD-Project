import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../src/components/Button';
import ScreenBackground from '../src/components/ScreenBackground';
import { ELIMINATION_SCORE } from '../src/engine/constants';
import { useGame } from '../src/state/GameContext';
import { colors, fonts, radius } from '../src/theme';

/** After every round: points this round, running totals, who got eliminated. */
export default function RoundSummary() {
  const router = useRouter();
  const { game, act } = useGame();

  useEffect(() => {
    if (!game) router.replace('/');
  }, [game, router]);
  if (!game) return <SafeAreaView style={styles.safe} />;

  const last = game.roundHistory[game.roundHistory.length - 1];
  const gameOver = game.phase === 'gameOver';
  const humanOut = game.players[0].eliminated;

  const onContinue = () => {
    if (gameOver) {
      router.replace('/game-over');
    } else if (humanOut) {
      act('finish'); // human is out: finish the game bot vs bot, then show results
      router.replace('/game-over');
    } else {
      act('nextRound');
      router.replace('/game');
    }
  };

  const buttonTitle = gameOver ? 'See final result' : humanOut ? 'See final result' : 'Next Round';

  return (
    <ScreenBackground>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.kicker}>◆ Round summary ◆</Text>
        <Text style={styles.title}>Round {last.round} complete</Text>
        <Text style={styles.sub}>
          {game.players[last.winner].isHuman ? 'You' : game.players[last.winner].name} ended the round
        </Text>

        <View style={styles.table}>
          <View style={[styles.row, styles.head]}>
            <Text style={[styles.cell, styles.nameCell, styles.headText]}>Player</Text>
            <Text style={[styles.cell, styles.headText]}>Round</Text>
            <Text style={[styles.cell, styles.headText]}>Total</Text>
          </View>
          {game.players.map((p, i) => {
            const outNow = last.eliminated.includes(p.id);
            return (
              <Animated.View
                key={p.id}
                entering={FadeInDown.delay(150 + i * 90).duration(400)}
                style={[styles.row, p.eliminated && !outNow && styles.faded]}
              >
                <View style={[styles.cell, styles.nameCell]}>
                  <Text style={styles.name} numberOfLines={1}>
                    {p.name}
                    {p.id === last.winner ? '  ★' : ''}
                  </Text>
                  {outNow && <Text style={styles.outTag}>Eliminated</Text>}
                  {p.eliminated && !outNow && <Text style={styles.mutedTag}>Out earlier</Text>}
                </View>
                <Text style={styles.cell}>{p.eliminated && !outNow ? '–' : `+${last.points[p.id]}`}</Text>
                <Text style={[styles.cell, styles.total, p.total >= ELIMINATION_SCORE && styles.over]}>{p.total}</Text>
              </Animated.View>
            );
          })}
        </View>
        <Text style={styles.note}>Reach {ELIMINATION_SCORE} points and you are out. ★ = round winner</Text>

        {humanOut && !gameOver && (
          <Text style={styles.humanOut}>You have been eliminated. The remaining players will finish the game.</Text>
        )}
        <Button title={buttonTitle} onPress={onContinue} style={styles.btn} />
      </ScrollView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 24, maxWidth: 560, width: '100%', alignSelf: 'center' },
  kicker: { color: colors.gold, textAlign: 'center', fontSize: 12, letterSpacing: 3, textTransform: 'uppercase', marginBottom: 6 },
  title: { color: colors.text, fontSize: 32, fontFamily: fonts.serif, textAlign: 'center' },
  sub: { color: colors.textMuted, textAlign: 'center', marginTop: 4, marginBottom: 20 },
  table: {
    backgroundColor: 'rgba(23, 28, 38, 0.92)',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.goldLine,
    overflow: 'hidden',
  },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 14, borderTopWidth: 1, borderTopColor: colors.border },
  head: { backgroundColor: colors.surfaceHigh, borderTopWidth: 0 },
  headText: { color: colors.textMuted, fontSize: 12, textTransform: 'uppercase', letterSpacing: 1 },
  cell: { flex: 1, color: colors.text, textAlign: 'right', fontSize: 16 },
  nameCell: { flex: 2, textAlign: 'left' },
  name: { color: colors.text, fontSize: 16, fontWeight: '600' },
  total: { fontWeight: '700' },
  over: { color: colors.danger },
  outTag: { color: colors.danger, fontSize: 12, marginTop: 2 },
  mutedTag: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  faded: { opacity: 0.45 },
  note: { color: colors.textMuted, fontSize: 12, textAlign: 'center', marginTop: 12 },
  humanOut: { color: colors.danger, textAlign: 'center', marginTop: 16 },
  btn: { marginTop: 24 },
});
