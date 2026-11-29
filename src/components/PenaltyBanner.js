import { StyleSheet, Text, View } from 'react-native';
import { PENALTY } from '../engine/constants';
import { colors, radius } from '../theme';
import Button from './Button';

/** Text shown for the player who is facing the penalty. */
export function penaltyMessage(penalty) {
  if (penalty.type === PENALTY.DRAW2) return `Draw ${penalty.amount} or play a 2`;
  if (penalty.type === PENALTY.ACE) return `Draw ${penalty.amount} or play another Ace`;
  return 'Skipped! Play an 8 to pass it on';
}

/**
 * Banner shown while a penalty is pending. On the human's turn it also has the
 * button that accepts the penalty.
 * @param {{penalty: object, humanTurn: boolean, onAccept: Function}} props
 */
export default function PenaltyBanner({ penalty, humanTurn, onAccept }) {
  const acceptLabel =
    penalty.type === PENALTY.SKIP ? 'Skip my turn' : `Draw ${penalty.amount} cards`;
  return (
    <View style={styles.banner} accessibilityLiveRegion="polite">
      <Text style={styles.text}>{penaltyMessage(penalty)}</Text>
      {humanTurn && <Button title={acceptLabel} variant="secondary" onPress={onAccept} style={styles.btn} />}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: 'rgba(229, 103, 90, 0.14)',
    borderColor: colors.danger,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: 10,
    alignItems: 'center',
  },
  text: { color: colors.danger, fontWeight: '700', fontSize: 15, textAlign: 'center' },
  btn: { marginTop: 8, minHeight: 44, alignSelf: 'stretch' },
});
