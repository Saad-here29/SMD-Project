import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../src/components/Button';
import { colors } from '../src/theme';

/** Placeholder: replaced by the Firestore history list in the Firebase phase. */
export default function History() {
  const router = useRouter();
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.box}>
        <Text style={styles.text}>Game history is coming soon.</Text>
        <Button title="Back" variant="secondary" onPress={() => router.back()} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  box: { flex: 1, justifyContent: 'center', padding: 24, gap: 16 },
  text: { color: colors.textMuted, textAlign: 'center', fontSize: 16 },
});
