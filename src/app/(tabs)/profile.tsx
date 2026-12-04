import { useFocusEffect, useRouter } from 'expo-router';
import { RotateCcw } from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { clearAllLocalData, getUserProfile } from '@/services/storage';
import { UserProfile } from '@/types';

export default function ProfileScreen() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useFocusEffect(
    useCallback(() => {
      getUserProfile().then(setProfile);
    }, [])
  );

  const handleResetDemo = async () => {
    await clearAllLocalData();
    router.replace('/(onboarding)');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>Perfil y Diario</Text>
        <View style={styles.card}>
          <Text style={styles.label}>Alias: {profile?.alias ?? '--'}</Text>
          <Text style={styles.label}>Proceso: {profile?.breakup_type ?? '--'}</Text>
          <Text style={styles.idText}>ID sesión: {profile?.id ?? '--'}</Text>
        </View>

        <Pressable onPress={handleResetDemo} style={styles.resetBtn}>
          <RotateCcw size={18} color="#FCA5A5" />
          <Text style={styles.resetText}>Reiniciar Onboarding (Demo)</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#0B1120' },
  container: { flex: 1, padding: 20, gap: 16 },
  title: { color: '#F8FAFC', fontSize: 22, fontWeight: '700' },
  card: {
    backgroundColor: '#111827',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#1E293B',
    gap: 8,
  },
  label: { color: '#E2E8F0', fontSize: 15, fontWeight: '600' },
  idText: { color: '#64748B', fontSize: 12 },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#450A0A',
    borderWidth: 1,
    borderColor: '#7F1D1D',
    paddingVertical: 14,
    borderRadius: 14,
  },
  resetText: { color: '#FECACA', fontSize: 14, fontWeight: '600' },
});
