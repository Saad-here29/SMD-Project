import { useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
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
 * Banner shown while a penalty is pending. It SHAKES whenever the penalty appears
 * or grows (e.g. 2 -> 4). On the human's turn it also has the accept button.
 * @param {{penalty: object, humanTurn: boolean, onAccept: Function}} props
 */
export default function PenaltyBanner({ penalty, humanTurn, onAccept }) {
  const shift = useSharedValue(0);
  const reduceMotion = useReducedMotion(); // respect the phone's "reduce motion" setting

  useEffect(() => {
    if (reduceMotion) return;
    // left, then 4 quick back-and-forth wobbles, then settle in the middle
    shift.value = withSequence(
      withTiming(-8, { duration: 60 }),
      withRepeat(withTiming(8, { duration: 90 }), 4, true),
      withTiming(0, { duration: 60 }),
    );
  }, [penalty.type, penalty.amount, reduceMotion, shift]);

  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shift.value }] }));
  const acceptLabel = penalty.type === PENALTY.SKIP ? 'Skip my turn' : `Draw ${penalty.amount} cards`;

  return (
    <Animated.View style={[styles.banner, shakeStyle]} accessibilityLiveRegion="polite">
      <Text style={styles.text}>{penaltyMessage(penalty)}</Text>
      {humanTurn && <Button title={acceptLabel} variant="secondary" onPress={onAccept} style={styles.btn} />}
    </Animated.View>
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
