import { useEffect } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { colors } from '../theme';
import CardBack from './CardBack';

/**
 * The draw pile. It "pops" (shrinks then springs back) each time a card leaves it.
 * @param {{count: number, width: number, onPress: Function}} props
 */
export default function DrawPile({ count, width, onPress }) {
  const scale = useSharedValue(1);

  useEffect(() => {
    scale.value = withSequence(withTiming(0.92, { duration: 80 }), withSpring(1, { damping: 8 }));
  }, [count, scale]);

  const popStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Draw pile, ${count} cards`}
      style={styles.pile}
    >
      <Animated.View style={popStyle}>
        <CardBack width={width} />
      </Animated.View>
      <Text style={styles.label}>Draw · {count}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pile: { alignItems: 'center' },
  label: { color: colors.textMuted, fontSize: 12, marginTop: 6 },
});
