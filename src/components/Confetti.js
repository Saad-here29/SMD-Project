import { useEffect } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { colors } from '../theme';

const PIECE_COUNT = 18;
const SHAPES = ['★', '◆', '♠', '♥', '♦', '♣'];

/** One falling, spinning piece. Position and timing come from its index (no randomness in render). */
function Piece({ index, screenWidth, screenHeight }) {
  const fall = useSharedValue(-40);

  useEffect(() => {
    fall.value = withDelay(
      (index % 6) * 250,
      withRepeat(
        withTiming(screenHeight + 40, { duration: 2800 + (index % 5) * 300, easing: Easing.linear }),
        -1, // forever
      ),
    );
  }, [fall, index, screenHeight]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: fall.value }, { rotate: `${fall.value * 0.7}deg` }],
  }));

  return (
    <Animated.Text
      style={[
        styles.piece,
        { left: ((index * 53) % 100) / 100 * (screenWidth - 24), fontSize: 14 + (index % 4) * 4 },
        { color: index % 3 === 0 ? colors.gold : index % 3 === 1 ? '#F1D9A3' : '#B8924A' },
        style,
      ]}
    >
      {SHAPES[index % SHAPES.length]}
    </Animated.Text>
  );
}

/** Gold celebration shown on the "You won!" screen. Skipped when the phone asks for reduced motion. */
export default function Confetti() {
  const { width, height } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  if (reduceMotion) return null;
  return (
    <Animated.View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {Array.from({ length: PIECE_COUNT }).map((_, i) => (
        <Piece key={i} index={i} screenWidth={width} screenHeight={height} />
      ))}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  piece: { position: 'absolute', top: 0 },
});
