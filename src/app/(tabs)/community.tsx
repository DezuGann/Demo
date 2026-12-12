import { Users } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RetroCard, SectionHeader, TagChip } from '@/components/ui';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';

export default function CommunityScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <SectionHeader
          eyebrow="SPRINT 4 • PRÓXIMAMENTE"
          title="Comunidad Anónima"
        />

        <RetroCard variant="pixel" padding="lg">
          <View style={styles.cardInner}>
            <View style={styles.iconBox}>
              <Users size={28} color={Colors.accentCalm} />
            </View>
            <TagChip variant="calm" size="sm">
              MURO SEGURO • MODERADO
            </TagChip>
            <Text style={styles.title}>Acompañamiento sin identidad</Text>
            <Text style={styles.subtitle}>
              Aquí podrás compartir avances con tu emblema anónimo, insignia de racha y reacciones
              de apoyo.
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
    gap: Spacing.three,
  },
  iconBox: {
    width: 60,
    height: 60,
    borderRadius: Radius.lg,
    backgroundColor: Colors.accentCalmSoft,
    borderWidth: 1,
    borderColor: Colors.accentCalmBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...Typography.displayMD,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  subtitle: {
    ...Typography.bodyMD,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});
