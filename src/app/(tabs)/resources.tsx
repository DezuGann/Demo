import { BookOpen, Clock, PhoneCall, RefreshCw, Sparkles, Wind, X } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BreathingCircle } from '@/components/BreathingCircle';
import { EmergencyHelpModal } from '@/components/EmergencyHelpModal';
import { RetroCard, SectionHeader, TagChip } from '@/components/ui';
import {
  DAILY_AFFIRMATIONS,
  RESOURCE_ARTICLES,
  ResourceArticle,
} from '@/constants/program30Days';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useBrote } from '@/context/BroteContext';
import { getStreakProgress } from '@/services/storage';
import { StreakRewardProgress } from '@/types';

type CategoryFilter = 'all' | 'contacto_cero' | 'ansiedad' | 'autoestima';

const CATEGORIES: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'contacto_cero', label: 'Contacto Cero' },
  { id: 'ansiedad', label: 'Ansiedad' },
  { id: 'autoestima', label: 'Autoestima' },
];

export default function ResourcesScreen() {
  const { think } = useBrote();
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('all');
  const [affirmationIndex, setAffirmationIndex] = useState(() =>
    new Date().getDate() % DAILY_AFFIRMATIONS.length
  );
  const [activeArticle, setActiveArticle] = useState<ResourceArticle | null>(null);
  const [breathingVisible, setBreathingVisible] = useState(false);
  const [emergencyVisible, setEmergencyVisible] = useState(false);
  const [streakProgress, setStreakProgress] = useState<StreakRewardProgress | null>(null);

  useEffect(() => {
    getStreakProgress().then(setStreakProgress);
  }, []);

  const filteredArticles = useMemo(() => {
    if (selectedCategory === 'all') return RESOURCE_ARTICLES;
    return RESOURCE_ARTICLES.filter((a) => a.category === selectedCategory);
  }, [selectedCategory]);

  const cycleAffirmation = () => {
    setAffirmationIndex((prev) => (prev + 1) % DAILY_AFFIRMATIONS.length);
    think('Lee esa frase despacio y dejala asentarse.', 'calm', 3800);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <SectionHeader
          eyebrow="BIBLIOTECA DE BOLSILLO"
          title="Recursos y Calma"
          subtitle="Lecturas breves y herramientas de regulación para momentos difíciles."
        />

        <RetroCard variant="pixel" padding="md" onPress={cycleAffirmation}>
          <View style={styles.affirmationInner}>
            <View style={styles.affirmationHeader}>
              <View style={styles.rowCenter}>
                <Sparkles size={14} color={Colors.accentWarm} />
                <Text style={styles.affirmationLabel}>AFIRMACIÓN DEL DÍA</Text>
              </View>
              <RefreshCw size={14} color={Colors.textMuted} />
            </View>
            <Text style={styles.affirmationText}>
              “{DAILY_AFFIRMATIONS[affirmationIndex]}”
            </Text>
            <Text style={styles.affirmationHint}>Toca para cambiar de afirmación</Text>
          </View>
        </RetroCard>

        <RetroCard variant="elevated" padding="md" onPress={() => setBreathingVisible(true)}>
          <View style={styles.breathRow}>
            <View style={styles.breathIconWrap}>
              <Wind size={20} color={Colors.accentInfo} />
            </View>
            <View style={styles.breathCopy}>
              <Text style={styles.breathTitle}>Respiración guiada (60 seg)</Text>
              <Text style={styles.breathSubtitle}>
                Ritmo 4-4-4 para bajar la ansiedad en cualquier momento.
              </Text>
            </View>
          </View>
        </RetroCard>

        <RetroCard variant="elevated" padding="md" onPress={() => setEmergencyVisible(true)}>
          <View style={styles.breathRow}>
            <View style={[styles.breathIconWrap, { backgroundColor: Colors.accentAlertSoft }]}>
              <PhoneCall size={20} color={Colors.accentAlert} />
            </View>
            <View style={styles.breathCopy}>
              <Text style={styles.breathTitle}>Líneas de apoyo y emergencia</Text>
              <Text style={styles.breathSubtitle}>
                Teléfonos gratuitos 24/7 por país y tu contacto de confianza.
              </Text>
            </View>
          </View>
        </RetroCard>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsRow}>
          {CATEGORIES.map((cat) => (
            <TagChip
              key={cat.id}
              variant="neutral"
              size="md"
              selected={selectedCategory === cat.id}
              onPress={() => {
                setSelectedCategory(cat.id);
                think(`Filtrando lecturas de ${cat.label}.`, 'curious', 3000);
              }}>
              {cat.label}
            </TagChip>
          ))}
        </ScrollView>

        <View style={styles.articlesList}>
          {filteredArticles.map((article) => (
            <RetroCard
              key={article.id}
              variant="default"
              padding="md"
              onPress={() => {
                setActiveArticle(article);
                think('Buena lectura. Tomate un par de minutos para ti.', 'reading', 4000);
              }}>
              <View style={styles.articleInner}>
                <View style={styles.articleMeta}>
                  <TagChip variant="info" size="sm">
                    {article.categoryLabel}
                  </TagChip>
                  <View style={styles.rowCenter}>
                    <Clock size={12} color={Colors.textMuted} />
                    <Text style={styles.readTime}>{article.readTimeMinutes} min</Text>
                  </View>
                </View>
                <Text style={styles.articleTitle}>{article.title}</Text>
                <Text style={styles.articleSummary}>{article.summary}</Text>
              </View>
            </RetroCard>
          ))}
        </View>
      </ScrollView>

      <Modal
        visible={Boolean(activeArticle)}
        animationType="slide"
        onRequestClose={() => setActiveArticle(null)}>
        <SafeAreaView style={styles.readerSafe}>
          <View style={styles.readerHeader}>
            <View style={styles.rowCenter}>
              <BookOpen size={16} color={Colors.accentCalm} />
              <Text style={styles.readerCategory}>{activeArticle?.categoryLabel}</Text>
            </View>
            <Pressable
              onPress={() => setActiveArticle(null)}
              style={({ pressed }) => [styles.closeBtn, pressed && styles.pressed]}>
              <X size={18} color={Colors.textSecondary} />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={styles.readerBody}>
            <Text style={styles.readerTitle}>{activeArticle?.title}</Text>
            <Text style={styles.readerTime}>
              Lectura breve • {activeArticle?.readTimeMinutes} min
            </Text>
            <Text style={styles.readerLead}>{activeArticle?.summary}</Text>
            <Text style={styles.readerContent}>{activeArticle?.content}</Text>
          </ScrollView>
        </SafeAreaView>
      </Modal>

      <Modal
        visible={breathingVisible}
        animationType="fade"
        onRequestClose={() => setBreathingVisible(false)}>
        <SafeAreaView style={styles.breathModalSafe}>
          <View style={styles.readerHeader}>
            <Text style={styles.readerCategory}>RESPIRACIÓN CONSCIENTE</Text>
            <Pressable
              onPress={() => setBreathingVisible(false)}
              style={({ pressed }) => [styles.closeBtn, pressed && styles.pressed]}>
              <X size={18} color={Colors.textSecondary} />
            </Pressable>
          </View>
          <View style={styles.breathStage}>
            <BreathingCircle
              durationSeconds={60}
              onComplete={() => setBreathingVisible(false)}
            />
          </View>
        </SafeAreaView>
      </Modal>

      <EmergencyHelpModal
        visible={emergencyVisible}
        onClose={() => setEmergencyVisible(false)}
        trustedContactName={streakProgress?.trustedContactName}
        trustedContactPhone={streakProgress?.trustedContactPhone}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.bgBase,
  },
  container: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.six,
    gap: Spacing.four,
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  affirmationInner: {
    gap: Spacing.two,
  },
  affirmationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  affirmationLabel: {
    ...Typography.displayXS,
    color: Colors.accentWarm,
    letterSpacing: 0.8,
  },
  affirmationText: {
    ...Typography.bodyLG,
    color: Colors.textPrimary,
  },
  affirmationHint: {
    ...Typography.bodyXS,
    color: Colors.textMuted,
  },
  breathRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  breathIconWrap: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    backgroundColor: Colors.accentInfoSoft,
    borderWidth: 1,
    borderColor: Colors.accentInfoBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  breathCopy: {
    flex: 1,
    gap: 2,
  },
  breathTitle: {
    ...Typography.displaySM,
    color: Colors.textPrimary,
  },
  breathSubtitle: {
    ...Typography.bodySM,
    color: Colors.textSecondary,
  },
  tabsRow: {
    gap: Spacing.two,
    paddingVertical: Spacing.one,
  },
  articlesList: {
    gap: Spacing.three,
  },
  articleInner: {
    gap: Spacing.two,
  },
  articleMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  readTime: {
    ...Typography.bodyXS,
    color: Colors.textMuted,
  },
  articleTitle: {
    ...Typography.displaySM,
    color: Colors.textPrimary,
    lineHeight: 22,
  },
  articleSummary: {
    ...Typography.bodySM,
    color: Colors.textSecondary,
  },
  readerSafe: {
    flex: 1,
    backgroundColor: Colors.bgBase,
  },
  readerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderSubtle,
  },
  readerCategory: {
    ...Typography.displayXS,
    color: Colors.accentCalm,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: Radius.sm,
    backgroundColor: Colors.bgSurface,
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
  readerBody: {
    padding: Spacing.five,
    gap: Spacing.three,
  },
  readerTitle: {
    ...Typography.displayMD,
    color: Colors.textPrimary,
    lineHeight: 26,
  },
  readerTime: {
    ...Typography.bodyXS,
    color: Colors.textMuted,
  },
  readerLead: {
    ...Typography.bodyLG,
    color: Colors.textPrimary,
  },
  readerContent: {
    ...Typography.bodyMD,
    color: Colors.textSecondary,
  },
  breathModalSafe: {
    flex: 1,
    backgroundColor: Colors.bgBase,
  },
  breathStage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.five,
  },
});
