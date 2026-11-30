import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme';

/**
 * The back of a card (draw pile and opponents' hands): dark with a gold frame,
 * four small diamonds in the corners and a ringed "502" in the middle.
 * @param {{width?: number}} props
 */
export default function CardBack({ width = 40 }) {
  const height = Math.round(width * 1.42);
  const corner = { fontSize: width * 0.15 };
  return (
    <View style={[styles.back, { width, height, borderRadius: width * 0.14 }]}>
      <View style={[styles.inner, { borderRadius: width * 0.09 }]}>
        <Text style={[styles.diamond, corner, styles.tl]}>◆</Text>
        <Text style={[styles.diamond, corner, styles.tr]}>◆</Text>
        <Text style={[styles.diamond, corner, styles.bl]}>◆</Text>
        <Text style={[styles.diamond, corner, styles.br]}>◆</Text>
        <View style={[styles.ring, { width: width * 0.62, height: width * 0.62, borderRadius: width }]}>
          <Text style={[styles.mark, { fontSize: width * 0.25 }]}>502</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  back: {
    backgroundColor: '#161C2A',
    borderWidth: 1,
    borderColor: colors.gold,
    padding: 3,
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  inner: {
    flex: 1,
    borderWidth: 1,
    borderColor: 'rgba(217,178,106,0.45)',
    backgroundColor: '#1B2234',
    alignItems: 'center',
    justifyContent: 'center',
  },
  diamond: { position: 'absolute', color: 'rgba(217,178,106,0.65)' },
  tl: { top: 1, left: 3 },
  tr: { top: 1, right: 3 },
  bl: { bottom: 1, left: 3 },
  br: { bottom: 1, right: 3 },
  ring: {
    borderWidth: 1,
    borderColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(217,178,106,0.08)',
  },
  mark: { color: colors.gold, fontFamily: fonts.serif, fontWeight: '700' },
});
