import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../../src/components/Button';
import { fetchGames } from '../../src/services/gamesService';
import { colors, fonts, radius } from '../../src/theme';
import { formatDate } from '../../src/utils/format';

/** History: past games from Firestore, newest first. Shows loading, empty and error states. */
export default function History() {
  const router = useRouter();
  const [games, setGames] = useState([]);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setStatus('loading');
    try {
      setGames(await fetchGames());
      setStatus('ready');
    } catch {
      setStatus('error'); // offline, rules not published, or Firebase not set up
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>History</Text>
        <Button title="Back" variant="ghost" onPress={() => router.back()} style={styles.back} />
      </View>

      {status === 'loading' && (
        <View style={styles.center}>
          <ActivityIndicator color={colors.gold} size="large" />
          <Text style={styles.muted}>Loading your games…</Text>
        </View>
      )}

      {status === 'error' && (
        <View style={styles.center}>
          <Text style={styles.errorTitle}>Couldn't load history</Text>
          <Text style={styles.muted}>Check your internet connection and try again.</Text>
          <Button title="Retry" onPress={() => load()} style={styles.retry} />
        </View>
      )}

      {status === 'ready' && (
        <FlatList
          data={games}
          keyExtractor={(g) => g.id}
          contentContainerStyle={styles.list}
          refreshing={refreshing}
          onRefresh={() => load(true)}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.errorTitle}>No games yet</Text>
              <Text style={styles.muted}>Finish a game and it will appear here.</Text>
            </View>
          }
          renderItem={({ item }) => <GameRow game={item} onPress={() => router.push(`/history/${item.id}`)} />}
        />
      )}
    </SafeAreaView>
  );
}

/** One row in the list. */
function GameRow({ game, onPress }) {
  const won = game.result === 'won';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${won ? 'Won' : 'Lost'} game, ${formatDate(game.createdAt)}`}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
    >
      <View style={styles.rowTop}>
        <Text style={styles.date}>{formatDate(game.createdAt)}</Text>
        <View style={[styles.badge, won ? styles.badgeWon : styles.badgeLost]}>
          <Text style={[styles.badgeText, won ? styles.textWon : styles.textLost]}>{won ? 'WON' : 'LOST'}</Text>
        </View>
      </View>
      <Text style={styles.meta}>
        Score {game.finalScore} · {game.rounds} {game.rounds === 1 ? 'round' : 'rounds'} · {game.opponents}{' '}
        {game.opponents === 1 ? 'opponent' : 'opponents'}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 8 },
  title: { color: colors.text, fontSize: 30, fontFamily: fonts.serif },
  back: { minHeight: 44 },
  list: { padding: 16, gap: 10, flexGrow: 1, maxWidth: 560, width: '100%', alignSelf: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 10 },
  muted: { color: colors.textMuted, textAlign: 'center' },
  errorTitle: { color: colors.text, fontSize: 20, fontFamily: fonts.serif },
  retry: { marginTop: 8, alignSelf: 'stretch' },
  row: { backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: 14 },
  rowPressed: { borderColor: colors.gold },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  date: { color: colors.text, fontSize: 16, fontWeight: '600' },
  meta: { color: colors.textMuted, marginTop: 6, fontSize: 13 },
  badge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: radius.pill },
  badgeWon: { backgroundColor: 'rgba(111,191,142,0.16)' },
  badgeLost: { backgroundColor: 'rgba(229,103,90,0.16)' },
  badgeText: { fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  textWon: { color: colors.success },
  textLost: { color: colors.danger },
});
