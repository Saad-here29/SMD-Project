import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { colors } from '../theme';
import CardBack from './CardBack';

const STACK_OFFSET = 4; // how far each card layer is shifted to look like a thick pile

/**
 * The draw pile, drawn as a small stack of card backs. The top card "pops"
 * (shrinks then springs back) each time a card leaves the pile.
 * @param {{count: number, width: number, onPress: Function}} props
 */
export default function DrawPile({ count, width, onPress }) {
  const scale = useSharedValue(1);

  useEffect(() => {
    scale.value = withSequence(withTiming(0.92, { duration: 80 }), withSpring(1, { damping: 8 }));
  }, [count, scale]);

  const popStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const height = Math.round(width * 1.42);
  const layers = count > 12 ? 2 : count > 2 ? 1 : 0; // fewer cards = thinner pile

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Draw pile, ${count} cards`}
      style={styles.pile}
    >
      <View style={{ width: width + layers * STACK_OFFSET, height: height + layers * STACK_OFFSET }}>
        {Array.from({ length: layers }).map((_, i) => (
          <View
            key={i}
            style={[styles.layer, { left: i * STACK_OFFSET, top: i * STACK_OFFSET }]}
          >
            <CardBack width={width} />
          </View>
        ))}
        <Animated.View style={[styles.layer, { left: layers * STACK_OFFSET, top: layers * STACK_OFFSET }, popStyle]}>
          {count > 0 ? <CardBack width={width} /> : <View style={[styles.empty, { width, height }]} />}
        </Animated.View>
      </View>
      <Text style={styles.label}>Draw · {count}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pile: { alignItems: 'center' },
  layer: { position: 'absolute' },
  empty: { borderRadius: 10, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.goldLine },
  label: { color: colors.textMuted, fontSize: 12, marginTop: 6 },
});
