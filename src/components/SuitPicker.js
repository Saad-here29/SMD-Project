import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SUITS, SUIT_NAMES, SUIT_SYMBOLS } from '../engine/constants';
import { colors, fonts, radius } from '../theme';
import Button from './Button';

/**
 * Modal asking which suit a Jack should name. Each suit is a small ivory card tile
 * so the choice looks like the cards in the game.
 * @param {{visible: boolean, onPick: (suit: string) => void, onCancel: Function}} props
 */
export default function SuitPicker({ visible, onPick, onCancel }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.accent} />
          <Text style={styles.title}>Choose a suit</Text>
          <Text style={styles.hint}>The next player must follow it</Text>
          <View style={styles.row}>
            {SUITS.map((suit) => (
              <Pressable
                key={suit}
                accessibilityRole="button"
                accessibilityLabel={SUIT_NAMES[suit]}
                onPress={() => onPick(suit)}
                style={({ pressed }) => [styles.suit, pressed && styles.pressed]}
              >
                <Text style={[styles.symbol, { color: suit === 'H' || suit === 'D' ? colors.suitRed : colors.suitDark }]}>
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
    borderColor: colors.goldLine,
    padding: 20,
    overflow: 'hidden',
  },
  accent: { position: 'absolute', top: 0, left: 0, right: 0, height: 3, backgroundColor: colors.gold },
  title: { color: colors.text, fontSize: 24, fontFamily: fonts.serif, textAlign: 'center', marginTop: 4 },
  hint: { color: colors.textMuted, fontSize: 13, textAlign: 'center', marginTop: 2, marginBottom: 16 },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12, marginBottom: 12 },
  suit: {
    width: '45%',
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: radius.md,
    backgroundColor: colors.cardFace,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  pressed: { borderColor: colors.gold, transform: [{ scale: 0.97 }] },
  symbol: { fontSize: 40 },
  name: { color: '#4A4F5C', marginTop: 2, fontSize: 13, fontWeight: '600' },
});
