import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ResourcesScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>Recursos y Respiración</Text>
        <Text style={styles.subtitle}>
          En el Sprint 3 se habilitarán los 15 artículos breves y ejercicios de respiración guiada.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#0B1120' },
  container: { flex: 1, padding: 20, justifyContent: 'center', alignItems: 'center', gap: 10 },
  title: { color: '#F8FAFC', fontSize: 20, fontWeight: '700' },
  subtitle: { color: '#94A3B8', fontSize: 14, textAlign: 'center', lineHeight: 20 },
});
