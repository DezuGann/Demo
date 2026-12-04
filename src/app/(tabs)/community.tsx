import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function CommunityScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>Comunidad Anónima</Text>
        <Text style={styles.subtitle}>
          En el Sprint 4 se habilitará el muro anónimo con insignias de racha y filtro de seguridad.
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
