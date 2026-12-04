import { useFocusEffect } from 'expo-router';
import { ShieldAlert, Sparkles } from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getUserProfile } from '@/services/storage';
import { UserProfile } from '@/types';

export default function HomeScreen() {
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useFocusEffect(
    useCallback(() => {
      getUserProfile().then(setProfile);
    }, [])
  );

  const daysElapsed = profile
    ? Math.max(0, Math.floor((Date.now() - new Date(profile.no_contact_start).getTime()) / 86400000))
    : 0;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.greeting}>Hola, {profile?.alias ?? 'Viajero'}</Text>
        <Text style={styles.subGreeting}>Un día a la vez. Estás construyendo tu calma.</Text>

        <View style={styles.counterCard}>
          <Text style={styles.counterLabel}>CONTACTO CERO</Text>
          <Text style={styles.counterValue}>{daysElapsed} días</Text>
          <Text style={styles.counterHint}>
            Inicio:{' '}
            {profile
              ? new Date(profile.no_contact_start).toLocaleDateString('es-ES')
              : '--'}
          </Text>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Sparkles size={18} color="#38BDF8" />
            <Text style={styles.cardTitle}>Tus anclas guardadas</Text>
          </View>
          {profile?.reasons_to_leave.map((reason, index) => (
            <Text key={index} style={styles.reasonText}>
              • {reason}
            </Text>
          ))}
        </View>

        <View style={styles.panicPlaceholder}>
          <ShieldAlert size={20} color="#FCA5A5" />
          <Text style={styles.panicText}>
            Sprint 2 agregará aquí el reloj en vivo (D/H/M/S) y el Botón de Pánico.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#0B1120' },
  container: { padding: 20, gap: 16 },
  greeting: { color: '#F8FAFC', fontSize: 24, fontWeight: '700' },
  subGreeting: { color: '#94A3B8', fontSize: 14 },
  counterCard: {
    backgroundColor: '#111827',
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: '#1E293B',
    alignItems: 'center',
    gap: 6,
  },
  counterLabel: { color: '#38BDF8', fontSize: 12, fontWeight: '700', letterSpacing: 1.2 },
  counterValue: { color: '#F8FAFC', fontSize: 40, fontWeight: '800' },
  counterHint: { color: '#64748B', fontSize: 13 },
  card: {
    backgroundColor: '#111827',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#1E293B',
    gap: 10,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle: { color: '#E2E8F0', fontSize: 15, fontWeight: '600' },
  reasonText: { color: '#CBD5E1', fontSize: 14, lineHeight: 20 },
  panicPlaceholder: {
    backgroundColor: '#450A0A',
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: '#7F1D1D',
  },
  panicText: { color: '#FECACA', fontSize: 13, flex: 1, lineHeight: 18 },
});
