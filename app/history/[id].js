import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../../src/components/Button';
import { fetchGame } from '../../src/services/gamesService';
import { colors, fonts, radius } from '../../src/theme';
import { formatDate, formatDuration } from '../../src/utils/format';

/** Details of one saved game: summary numbers and final standings. */
export default function GameDetails() {
  const router = useRouter();
  const { id } = useLocalSearchParams(); // the [id] part of the URL
  const [game, setGame] = useState(null);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'missing' | 'error'

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      const result = await fetchGame(String(id));
      setGame(result);
      setStatus(result ? 'ready' : 'missing');
    } catch {
      setStatus('error');
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const won = game?.result === 'won';

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <Button title="← Back" variant="ghost" onPress={() => router.back()} style={styles.back} />

        {status === 'loading' && <ActivityIndicator color={colors.gold} size="large" style={styles.gap} />}

        {status === 'error' && (
          <View style={styles.center}>
            <Text style={styles.heading}>Couldn't load this game</Text>
            <Text style={styles.muted}>Check your internet connection and try again.</Text>
            <Button title="Retry" onPress={load} style={styles.gap} />
          </View>
        )}

        {status === 'missing' && <Text style={[styles.muted, styles.gap]}>This game no longer exists.</Text>}

        {status === 'ready' && (
          <>
            <Text style={[styles.result, won ? styles.won : styles.lost]}>{won ? 'Won' : 'Lost'}</Text>
            <Text style={styles.muted}>{formatDate(game.createdAt)}</Text>

            <View style={styles.stats}>
              <Stat label="Your score" value={game.finalScore} />
              <Stat label="Rounds" value={game.rounds} />
              <Stat label="Opponents" value={game.opponents} />
              <Stat label="Time" value={formatDuration(game.durationSeconds)} />
            </View>

            <Text style={styles.sectionTitle}>Final standings</Text>
            <View style={styles.table}>
              {game.standings.map((s, i) => (
                <View key={`${s.name}-${i}`} style={[styles.row, i === 0 && styles.first]}>
                  <Text style={styles.rank}>{i + 1}</Text>
                  <View style={styles.nameBox}>
                    <Text style={styles.name}>{s.name}</Text>
                    <Text style={styles.detail}>
                      {s.eliminatedInRound === null ? 'Winner' : `Out in round ${s.eliminatedInRound}`}
                    </Text>
                  </View>
                  <Text style={styles.total}>{s.total}</Text>
                </View>
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

/** A small labelled number box. */
function Stat({ label, value }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, maxWidth: 560, width: '100%', alignSelf: 'center' },
  back: { alignSelf: 'flex-start', minHeight: 44, paddingHorizontal: 0 },
  center: { alignItems: 'center', gap: 8, marginTop: 40 },
  gap: { marginTop: 24 },
  heading: { color: colors.text, fontSize: 20, fontFamily: fonts.serif },
  muted: { color: colors.textMuted, textAlign: 'center' },
  result: { fontSize: 44, fontFamily: fonts.serif, fontWeight: '700', textAlign: 'center' },
  won: { color: colors.gold },
  lost: { color: colors.text },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginVertical: 20 },
  stat: { flexGrow: 1, flexBasis: '45%', backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: 14, alignItems: 'center' },
  statValue: { color: colors.text, fontSize: 24, fontWeight: '700' },
  statLabel: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  sectionTitle: { color: colors.textMuted, fontSize: 13, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 },
  table: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', padding: 14, borderTopWidth: 1, borderTopColor: colors.border },
  first: { backgroundColor: colors.goldSoft, borderTopWidth: 0 },
  rank: { color: colors.gold, fontSize: 20, fontFamily: fonts.serif, width: 32 },
  nameBox: { flex: 1 },
  name: { color: colors.text, fontSize: 16, fontWeight: '600' },
  detail: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  total: { color: colors.text, fontSize: 20, fontWeight: '700' },
});
