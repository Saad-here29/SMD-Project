import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme';

/**
 * Shared background for every screen: a dark vertical gradient with two huge,
 * very faint suit symbols in the corners (decoration only, never touchable).
 * It also provides the safe-area padding, so screens just put their content inside.
 * @param {{children: React.ReactNode}} props
 */
export default function ScreenBackground({ children }) {
  return (
    <View style={styles.root}>
      <LinearGradient colors={[colors.bgTop, colors.bg, colors.bgBottom]} style={StyleSheet.absoluteFill} />
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Text style={[styles.mark, styles.topLeft]}>♠</Text>
        <Text style={[styles.mark, styles.bottomRight]}>♦</Text>
      </View>
      <SafeAreaView style={styles.safe}>{children}</SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  safe: { flex: 1 },
  mark: {
    position: 'absolute',
    fontFamily: fonts.serif,
    fontSize: 260,
    color: 'rgba(217, 178, 106, 0.045)',
  },
  topLeft: { top: -50, left: -40, transform: [{ rotate: '-14deg' }] },
  bottomRight: { bottom: -70, right: -40, transform: [{ rotate: '12deg' }] },
});
