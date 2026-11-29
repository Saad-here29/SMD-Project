import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SUITS, SUIT_NAMES, SUIT_SYMBOLS } from '../engine/constants';
import { colors, fonts, radius } from '../theme';
import Button from './Button';

/**
 * Modal asking which suit a Jack should name.
 * @param {{visible: boolean, onPick: (suit: string) => void, onCancel: Function}} props
 */
export default function SuitPicker({ visible, onPick, onCancel }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <Text style={styles.title}>Choose a suit</Text>
          <View style={styles.row}>
            {SUITS.map((suit) => (
              <Pressable
                key={suit}
                accessibilityRole="button"
                accessibilityLabel={SUIT_NAMES[suit]}
                onPress={() => onPick(suit)}
                style={({ pressed }) => [styles.suit, pressed && styles.pressed]}
              >
                <Text style={[styles.symbol, { color: suit === 'H' || suit === 'D' ? '#E0685B' : colors.text }]}>
                  {SUIT_SYMBOLS[suit]}
                </Text>
                <Text style={styles.name}>{SUIT_NAMES[suit]}</Text>
              </Pressable>
            ))}
          </View>
          <Button title="Cancel" variant="ghost" onPress={onCancel} />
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
  title: { color: colors.text, fontSize: 22, fontFamily: fonts.serif, textAlign: 'center', marginBottom: 16 },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12, marginBottom: 12 },
  suit: {
    width: '45%',
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceHigh,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: { borderColor: colors.gold },
  symbol: { fontSize: 36 },
  name: { color: colors.textMuted, marginTop: 2, fontSize: 13 },
});
