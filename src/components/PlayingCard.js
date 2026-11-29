import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { SUIT_NAMES, SUIT_SYMBOLS } from '../engine/constants';
import { colors, fonts } from '../theme';

const LIFT_PX = -12; // how far a playable card rises above the others

/**
 * A face-up playing card. Sizes scale from `width` so it works on any phone.
 * @param {{card: object, width?: number, playable?: boolean, dimmed?: boolean, onPress?: Function}} props
 *  - playable: springs upward with a gold outline (the player can play it now)
 *  - dimmed: faded (it cannot be played now)
 */
export default function PlayingCard({ card, width = 64, playable = false, dimmed = false, onPress }) {
  const height = Math.round(width * 1.42);
  const ink = card.suit === 'H' || card.suit === 'D' ? colors.suitRed : colors.suitDark;
  const symbol = SUIT_SYMBOLS[card.suit];

  // Smoothly lifts the card when it becomes playable and lowers it when it is not.
  const lift = useSharedValue(0);
  useEffect(() => {
    lift.value = withSpring(playable ? LIFT_PX : 0, { damping: 14, stiffness: 180 });
  }, [playable, lift]);
  const liftStyle = useAnimatedStyle(() => ({ transform: [{ translateY: lift.value }] }));

  const face = (
    <View
      style={[
        styles.card,
        { width, height, borderRadius: width * 0.14 },
        playable && styles.playable,
        dimmed && styles.dimmed,
      ]}
    >
      <Text style={[styles.corner, { color: ink, fontSize: width * 0.3 }]}>{card.rank}</Text>
      <Text style={[styles.cornerSuit, { color: ink, fontSize: width * 0.24 }]}>{symbol}</Text>
      <Text style={[styles.centerSuit, { color: ink, fontSize: width * 0.55 }]}>{symbol}</Text>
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
    borderColor: 'rgba(0,0,0,0.15)',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  playable: { borderWidth: 2, borderColor: colors.gold },
  dimmed: { opacity: 0.45 },
  corner: { position: 'absolute', top: 4, left: 6, fontFamily: fonts.serif, fontWeight: '700' },
  cornerSuit: { position: 'absolute', top: '26%', left: 6 },
  centerSuit: { position: 'absolute', bottom: 2, alignSelf: 'center', right: 6 },
});
