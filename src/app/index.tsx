import { Redirect } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, Text, View } from 'react-native';

import { Colors, Typography } from '@/constants/theme';
import { getUserProfile } from '@/services/storage';
import { consumeOAuthParams } from '@/services/supabase';

export default function EntryIndex() {
  const [target, setTarget] = useState<'/(tabs)' | '/(onboarding)/welcome' | null>(null);
  const [isPopupClosing, setIsPopupClosing] = useState(false);

  useEffect(() => {
    const init = async () => {
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        const { search, hash, origin } = window.location;
        const hasAuthParams =
          hash.includes('access_token=') ||
          search.includes('code=') ||
          search.includes('error=') ||
          hash.includes('error=');

        if (hasAuthParams && window.opener) {
          setIsPopupClosing(true);
          window.opener.postMessage(
            { type: 'OVER_IT_GOOGLE_AUTH', search, hash },
            origin
          );
          window.close();
          return;
        }

        if (hasAuthParams) {
          await consumeOAuthParams(search, hash);
        }
      }

      const profile = await getUserProfile();
      setTarget(profile ? '/(tabs)' : '/(onboarding)/welcome');
    };

    init();
  }, []);

  if (isPopupClosing) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={Colors.accentCalm} />
        <Text style={styles.popupText}>Conectando con Over It...</Text>
      </View>
    );
  }

  if (!target) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={Colors.accentCalm} />
      </View>
    );
  }

  return <Redirect href={target} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bgBase,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  popupText: {
    ...Typography.bodySM,
    color: Colors.textSecondary,
  },
});
