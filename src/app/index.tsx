import { Redirect } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { getUserProfile } from '@/services/storage';

export default function EntryIndex() {
  const [target, setTarget] = useState<'/(tabs)' | '/(onboarding)/welcome' | null>(null);

  useEffect(() => {
    getUserProfile().then((profile) => {
      setTarget(profile ? '/(tabs)' : '/(onboarding)/welcome');
    });
  }, []);

  if (!target) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#38BDF8" />
      </View>
    );
  }

  return <Redirect href={target} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B1120',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
