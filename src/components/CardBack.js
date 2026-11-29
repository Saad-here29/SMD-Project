import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme';

/**
 * The back of a card (draw pile and opponents' hands).
 * @param {{width?: number}} props
 */
export default function CardBack({ width = 40 }) {
  const height = Math.round(width * 1.42);
  return (
    <View style={[styles.back, { width, height, borderRadius: width * 0.14 }]}>
      <View style={[styles.inner, { borderRadius: width * 0.09 }]}>
        <Text style={[styles.mark, { fontSize: width * 0.34 }]}>502</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  back: {
    backgroundColor: colors.surfaceHigh,
    borderWidth: 1,
    borderColor: colors.gold,
    padding: 3,
  },
  inner: {
    flex: 1,
    borderWidth: 1,
    borderColor: 'rgba(217,178,106,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mark: { color: colors.gold, fontFamily: fonts.serif, fontWeight: '700' },
});
