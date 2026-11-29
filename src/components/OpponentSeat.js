import { StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '../theme';
import CardBack from './CardBack';

const MAX_VISIBLE_BACKS = 5; // draw at most this many mini cards (the number shows the real count)

/**
 * One computer opponent: name, fanned card backs, card count and running total.
 * @param {{player: object, isCurrent: boolean, width: number}} props
 */
export default function OpponentSeat({ player, isCurrent, width }) {
  const shown = Math.min(player.hand.length, MAX_VISIBLE_BACKS);
  return (
    <View
      accessibilityLabel={`${player.name}, ${player.hand.length} cards, ${player.total} points`}
      style={[styles.seat, { width }, isCurrent && styles.current, player.eliminated && styles.out]}
    >
      <Text style={styles.name} numberOfLines={1}>
        {player.name}
      </Text>
      <View style={styles.fan}>
        {Array.from({ length: shown }).map((_, i) => (
          <View key={i} style={{ marginLeft: i === 0 ? 0 : -18 }}>
            <CardBack width={28} />
          </View>
        ))}
      </View>
      <Text style={styles.info}>
        {player.eliminated ? 'Out' : `${player.hand.length} cards`} · {player.total} pts
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  seat: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 8,
    paddingHorizontal: 6,
  },
  current: { borderColor: colors.gold, backgroundColor: colors.goldSoft },
  out: { opacity: 0.4 },
  name: { color: colors.text, fontWeight: '700', fontSize: 13, marginBottom: 6 },
  fan: { flexDirection: 'row', height: 40, alignItems: 'center', justifyContent: 'center' },
  info: { color: colors.textMuted, fontSize: 11, marginTop: 6 },
});
