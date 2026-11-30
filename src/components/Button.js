import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, fonts, radius } from '../theme';

/**
 * Standard button used on every screen.
 * primary = gold gradient, secondary = dark with a thin gold outline, ghost = text only.
 * @param {{title: string, onPress: Function, variant?: 'primary'|'secondary'|'ghost', disabled?: boolean, style?: object}} props
 */
export default function Button({ title, onPress, variant = 'primary', disabled = false, style }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      {variant === 'primary' && (
        <LinearGradient
          colors={[colors.goldLight, colors.gold, colors.goldDark]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      )}
      <Text style={[styles.text, variant === 'primary' ? styles.textPrimary : styles.textLight]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    overflow: 'hidden', // keeps the gradient inside the rounded corners
  },
  primary: { backgroundColor: colors.gold },
  secondary: { backgroundColor: 'rgba(31, 38, 51, 0.85)', borderWidth: 1, borderColor: colors.goldLine },
  ghost: { backgroundColor: 'transparent' },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  disabled: { opacity: 0.4 },
  text: { fontSize: 16, fontWeight: '700', letterSpacing: 0.6, fontFamily: fonts.sans },
  textPrimary: { color: '#1A1409' },
  textLight: { color: colors.text },
});
