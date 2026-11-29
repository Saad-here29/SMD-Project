import { Modal, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius } from '../theme';
import Button from './Button';

/**
 * Pause menu: Resume, Restart (new game, same settings) or Quit to Home.
 * @param {{visible: boolean, onResume: Function, onRestart: Function, onQuit: Function}} props
 */
export default function PauseMenu({ visible, onResume, onRestart, onQuit }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onResume}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <Text style={styles.title}>Paused</Text>
          <Button title="Resume" onPress={onResume} style={styles.btn} />
          <Button title="Restart game" variant="secondary" onPress={onRestart} style={styles.btn} />
          <Button title="Quit to Home" variant="secondary" onPress={onQuit} style={styles.btn} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'center', padding: 24 },
  sheet: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
  },
  title: { color: colors.text, fontSize: 24, fontFamily: fonts.serif, textAlign: 'center', marginBottom: 16 },
  btn: { marginBottom: 10 },
});
