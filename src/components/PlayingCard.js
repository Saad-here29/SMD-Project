import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { SUIT_NAMES, SUIT_SYMBOLS } from '../engine/constants';
import { colors, fonts } from '../theme';

const LIFT_PX = -12; // how far a playable card rises above the others
const ROYALS = ['J', 'Q', 'K']; // face cards get a thin inner frame

/**
 * A face-up playing card with corner indexes (top-left and an upside-down copy
 * bottom-right, like a real card) and a big suit symbol in the middle.
 * Sizes scale from `width` so it works on any phone.
 * @param {{card: object, width?: number, playable?: boolean, dimmed?: boolean, onPress?: Function}} props
 *  - playable: springs upward with a glowing gold outline (the player can play it now)
 *  - dimmed: faded (it cannot be played now)
 */
export default function PlayingCard({ card, width = 64, playable = false, dimmed = false, onPress }) {
  const height = Math.round(width * 1.42);
  const ink = card.suit === 'H' || card.suit === 'D' ? colors.suitRed : colors.suitDark;
  const symbol = SUIT_SYMBOLS[card.suit];
  const isRoyal = ROYALS.includes(card.rank);

  // Smoothly lifts the card when it becomes playable and lowers it when it is not.
  const lift = useSharedValue(0);
  useEffect(() => {
    lift.value = withSpring(playable ? LIFT_PX : 0, { damping: 14, stiffness: 180 });
  }, [playable, lift]);
  const liftStyle = useAnimatedStyle(() => ({ transform: [{ translateY: lift.value }] }));

  /** The rank + small suit stacked together (used for both corners). */
  const index = (
    <View style={styles.index}>
      <Text style={[styles.rank, { color: ink, fontSize: width * 0.27 }]}>{card.rank}</Text>
      <Text style={[styles.smallSuit, { color: ink, fontSize: width * 0.2 }]}>{symbol}</Text>
    </View>
  );

  const face = (
    <View
      style={[
        styles.card,
        { width, height, borderRadius: width * 0.14 },
        playable && styles.playable,
        dimmed && styles.dimmed,
      ]}
    >
      {isRoyal && <View style={[styles.frame, { borderColor: ink, borderRadius: width * 0.08 }]} />}
      <View style={styles.cornerTL}>{index}</View>
      <View style={styles.center}>
        <Text style={[styles.bigSuit, { color: ink, fontSize: width * (isRoyal ? 0.5 : 0.56) }]}>{symbol}</Text>
      </View>
      <View style={styles.cornerBR}>{index}</View>
    </View>
  );

  if (!onPress) return face;
  return (
    <Animated.View style={liftStyle}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${card.rank} of ${SUIT_NAMES[card.suit]}${playable ? ', playable' : ''}`}
      >
        {face}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.cardFace,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.18)',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5,
  },
  playable: {
    borderWidth: 2,
    borderColor: colors.gold,
    shadowColor: colors.gold,
    shadowOpacity: 0.85,
    shadowRadius: 9,
  },
  dimmed: { opacity: 0.45 },
  frame: { position: 'absolute', top: 5, left: 5, right: 5, bottom: 5, borderWidth: 1, opacity: 0.22 },
  cornerTL: { position: 'absolute', top: 3, left: 4 },
  cornerBR: { position: 'absolute', bottom: 3, right: 4, transform: [{ rotate: '180deg' }] },
  index: { alignItems: 'center' },
  rank: { fontFamily: fonts.serif, fontWeight: '700' },
  smallSuit: { marginTop: -2 },
  center: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  bigSuit: { opacity: 0.92 },
});
