import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius } from '../theme';
import CardBack from './CardBack';

const MAX_VISIBLE_BACKS = 5; // draw at most this many mini cards (the number shows the real count)

/**
 * One computer opponent: round avatar with their initial, name, fanned card backs,
 * card count and running total. The player whose turn it is gets a glowing gold frame.
 * @param {{player: object, isCurrent: boolean, width: number}} props
 */
export default function OpponentSeat({ player, isCurrent, width }) {
  const shown = Math.min(player.hand.length, MAX_VISIBLE_BACKS);
  return (
    <View
      accessibilityLabel={`${player.name}, ${player.hand.length} cards, ${player.total} points`}
      style={[styles.seat, { width }, isCurrent && styles.current, player.eliminated && styles.out]}
    >
      <View style={styles.header}>
        <View style={[styles.avatar, isCurrent && styles.avatarActive]}>
          <Text style={[styles.initial, isCurrent && styles.initialActive]}>{player.name.charAt(0)}</Text>
        </View>
        <Text style={styles.name} numberOfLines={1}>
          {player.name}
        </Text>
      </View>
      <View style={styles.fan}>
        {Array.from({ length: shown }).map((_, i) => (
          <View key={i} style={{ marginLeft: i === 0 ? 0 : -18 }}>
            <CardBack width={28} />
          </View>
        ))}
      </View>
      <View style={styles.footer}>
        <Text style={styles.info}>{player.eliminated ? 'Out' : `${player.hand.length} cards`}</Text>
        <View style={styles.pointsChip}>
          <Text style={styles.points}>{player.total} pts</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  seat: {
    alignItems: 'center',
    backgroundColor: 'rgba(23, 28, 38, 0.88)',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 8,
    paddingHorizontal: 6,
  },
  current: {
    borderColor: colors.gold,
    backgroundColor: colors.goldSoft,
    shadowColor: colors.gold,
    shadowOpacity: 0.55,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
    elevation: 6,
  },
  out: { opacity: 0.4 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 6, maxWidth: '100%' },
  avatar: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.surfaceHigh,
    borderWidth: 1,
    borderColor: colors.goldLine,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  avatarActive: { backgroundColor: colors.gold, borderColor: colors.goldLight },
  initial: { color: colors.gold, fontSize: 12, fontWeight: '800', fontFamily: fonts.serif },
  initialActive: { color: '#1A1409' },
  name: { color: colors.text, fontWeight: '700', fontSize: 13, flexShrink: 1 },
  fan: { flexDirection: 'row', height: 40, alignItems: 'center', justifyContent: 'center' },
  footer: { flexDirection: 'row', alignItems: 'center', marginTop: 6, gap: 6 },
  info: { color: colors.textMuted, fontSize: 11 },
  pointsChip: {
    backgroundColor: 'rgba(217,178,106,0.14)',
    borderRadius: radius.pill,
    paddingHorizontal: 7,
    paddingVertical: 1,
  },
  points: { color: colors.gold, fontSize: 11, fontWeight: '700' },
});
