import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BroteMascot } from '@/components/BroteMascot';
import { RetroCard, SectionHeader, TagChip } from '@/components/ui';
import { Colors, Spacing, Typography } from '@/constants/theme';

export default function ChatScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <SectionHeader
          eyebrow="SPRINT 4 • PRÓXIMAMENTE"
          title="Asistente IA 24/7"
        />

        <RetroCard variant="pixel" padding="lg">
          <View style={styles.cardInner}>
            <BroteMascot
              mood="cheer"
              size={76}
              message="Pronto podrás conversar conmigo cuando necesites desahogarte sin filtros."
            />
            <TagChip variant="info" size="sm">
              LÍMITE DIARIO: 15 MENSAJES
            </TagChip>
            <Text style={styles.subtitle}>
              Se conectará la Edge Function de Gemini con contexto de tu racha actual y tus motivos
              de anclaje.
            </Text>
          </View>
        </RetroCard>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.bgBase,
  },
  container: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    gap: Spacing.four,
  },
  cardInner: {
    alignItems: 'center',
    gap: Spacing.four,
  },
  subtitle: {
    ...Typography.bodyMD,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});
