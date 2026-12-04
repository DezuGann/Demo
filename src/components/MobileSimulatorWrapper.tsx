import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';

interface MobileSimulatorWrapperProps {
  children: React.ReactNode;
}

/**
 * Envuelve la aplicación en un marco de teléfono móvil (390x844) únicamente
 * cuando se ejecuta en navegador web durante desarrollo (__DEV__).
 * En producción web muestra un aviso de exclusividad para Android.
 */
export function MobileSimulatorWrapper({ children }: MobileSimulatorWrapperProps) {
  if (Platform.OS !== 'web') {
    return <>{children}</>;
  }

  const allowWebSimulator = __DEV__ || process.env.EXPO_PUBLIC_WEB_DEMO === 'true';

  if (!allowWebSimulator) {
    return (
      <View style={styles.blockedContainer}>
        <Text style={styles.blockedTitle}>Aplicación Exclusiva para Android</Text>
        <Text style={styles.blockedSubtitle}>
          Esta aplicación está disponible exclusivamente para dispositivos móviles Android (.apk).
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.webBackdrop}>
      <View style={styles.phoneFrame}>
        <View style={styles.statusBar}>
          <Text style={styles.statusTime}>9:41</Text>
          <View style={styles.notch} />
          <Text style={styles.statusIcons}>5G  100%</Text>
        </View>
        <View style={styles.phoneScreen}>{children}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  webBackdrop: {
    flex: 1,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  phoneFrame: {
    width: 390,
    height: 844,
    maxHeight: '95%',
    borderRadius: 42,
    borderWidth: 8,
    borderColor: '#1E293B',
    backgroundColor: '#000000',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.45,
    shadowRadius: 30,
  },
  statusBar: {
    height: 36,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#0B1120',
  },
  statusTime: {
    color: '#F8FAFC',
    fontSize: 12,
    fontWeight: '600',
  },
  notch: {
    width: 96,
    height: 18,
    borderRadius: 10,
    backgroundColor: '#1E293B',
  },
  statusIcons: {
    color: '#F8FAFC',
    fontSize: 11,
    fontWeight: '500',
  },
  phoneScreen: {
    flex: 1,
    overflow: 'hidden',
  },
  blockedContainer: {
    flex: 1,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  blockedTitle: {
    color: '#F8FAFC',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
  },
  blockedSubtitle: {
    color: '#94A3B8',
    fontSize: 15,
    textAlign: 'center',
    maxWidth: 360,
    lineHeight: 22,
  },
});
