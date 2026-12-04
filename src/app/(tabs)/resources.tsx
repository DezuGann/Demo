import { BookOpen, Clock, RefreshCw, Sparkles, Wind, X } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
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
import {
  DAILY_AFFIRMATIONS,
  RESOURCE_ARTICLES,
  ResourceArticle,
} from '@/constants/program30Days';

type CategoryFilter = 'all' | 'contacto_cero' | 'ansiedad' | 'autoestima';

const CATEGORIES: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'contacto_cero', label: 'Contacto Cero' },
  { id: 'ansiedad', label: 'Ansiedad' },
  { id: 'autoestima', label: 'Autoestima' },
];

export default function ResourcesScreen() {
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('all');
  const [affirmationIndex, setAffirmationIndex] = useState(() =>
    new Date().getDate() % DAILY_AFFIRMATIONS.length
  );
  const [activeArticle, setActiveArticle] = useState<ResourceArticle | null>(null);
  const [breathingVisible, setBreathingVisible] = useState(false);

  const filteredArticles = useMemo(() => {
    if (selectedCategory === 'all') return RESOURCE_ARTICLES;
    return RESOURCE_ARTICLES.filter((a) => a.category === selectedCategory);
  }, [selectedCategory]);

  const cycleAffirmation = () => {
    setAffirmationIndex((prev) => (prev + 1) % DAILY_AFFIRMATIONS.length);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.screenTitle}>Recursos y Calma</Text>

        {/* Tarjeta de Afirmación Diaria */}
        <Pressable onPress={cycleAffirmation} style={styles.affirmationCard}>
          <View style={styles.affirmationHeader}>
            <View style={styles.rowCenter}>
              <Sparkles size={16} color="#38BDF8" />
              <Text style={styles.affirmationLabel}>AFIRMACIÓN DEL DÍA</Text>
            </View>
            <RefreshCw size={14} color="#64748B" />
          </View>
          <Text style={styles.affirmationText}>
            “{DAILY_AFFIRMATIONS[affirmationIndex]}”
          </Text>
          <Text style={styles.affirmationHint}>Toca para ver otra afirmación</Text>
        </Pressable>

        {/* Acceso directo a respiración guiada */}
        <Pressable onPress={() => setBreathingVisible(true)} style={styles.breathCard}>
          <View style={styles.breathIconWrap}>
            <Wind size={22} color="#38BDF8" />
          </View>
          <View style={styles.breathCopy}>
            <Text style={styles.breathTitle}>Respiración guiada (60 seg)</Text>
            <Text style={styles.breathSubtitle}>
              Ritmo 4-4-4 para bajar la ansiedad en cualquier momento.
            </Text>
          </View>
        </Pressable>

        {/* Pestañas horizontales deslizables */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsRow}>
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <Pressable
                key={cat.id}
                onPress={() => setSelectedCategory(cat.id)}
                style={[styles.tabPill, active && styles.tabPillActive]}>
                <Text style={[styles.tabText, active && styles.tabTextActive]}>
                  {cat.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Lista de artículos breves */}
        <View style={styles.articlesList}>
          {filteredArticles.map((article) => (
            <Pressable
              key={article.id}
              onPress={() => setActiveArticle(article)}
              style={styles.articleCard}>
              <View style={styles.articleMeta}>
                <Text style={styles.articleCategory}>{article.categoryLabel}</Text>
                <View style={styles.rowCenter}>
                  <Clock size={12} color="#64748B" />
                  <Text style={styles.readTime}>{article.readTimeMinutes} min</Text>
                </View>
              </View>
              <Text style={styles.articleTitle}>{article.title}</Text>
              <Text style={styles.articleSummary}>{article.summary}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      {/* Lector vertical de artículo */}
      <Modal
        visible={Boolean(activeArticle)}
        animationType="slide"
        onRequestClose={() => setActiveArticle(null)}>
        <SafeAreaView style={styles.readerSafe}>
          <View style={styles.readerHeader}>
            <View style={styles.rowCenter}>
              <BookOpen size={18} color="#38BDF8" />
              <Text style={styles.readerCategory}>
                {activeArticle?.categoryLabel}
              </Text>
            </View>
            <Pressable onPress={() => setActiveArticle(null)} style={styles.closeBtn}>
              <X size={20} color="#CBD5E1" />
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

      {/* Modal de respiración directa */}
      <Modal
        visible={breathingVisible}
        animationType="fade"
        onRequestClose={() => setBreathingVisible(false)}>
        <SafeAreaView style={styles.breathModalSafe}>
          <View style={styles.readerHeader}>
            <Text style={styles.readerCategory}>Respiración Consciente</Text>
            <Pressable onPress={() => setBreathingVisible(false)} style={styles.closeBtn}>
              <X size={20} color="#CBD5E1" />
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#0B1120' },
  container: { padding: 20, gap: 16, paddingBottom: 32 },
  screenTitle: { color: '#F8FAFC', fontSize: 24, fontWeight: '700' },
  rowCenter: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  affirmationCard: {
    backgroundColor: '#0F172A',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: '#1E293B',
    gap: 8,
  },
  affirmationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  affirmationLabel: {
    color: '#38BDF8',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  affirmationText: { color: '#F8FAFC', fontSize: 16, fontWeight: '600', lineHeight: 23 },
  affirmationHint: { color: '#64748B', fontSize: 11 },
  breathCard: {
    backgroundColor: '#111827',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1E293B',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  breathIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(56, 189, 248, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  breathCopy: { flex: 1, gap: 3 },
  breathTitle: { color: '#F8FAFC', fontSize: 15, fontWeight: '700' },
  breathSubtitle: { color: '#94A3B8', fontSize: 13 },
  tabsRow: { gap: 8, paddingVertical: 4 },
  tabPill: {
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: '#1E293B',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
  },
  tabPillActive: { backgroundColor: '#38BDF8', borderColor: '#38BDF8' },
  tabText: { color: '#CBD5E1', fontSize: 13, fontWeight: '600' },
  tabTextActive: { color: '#0F172A' },
  articlesList: { gap: 12 },
  articleCard: {
    backgroundColor: '#111827',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1E293B',
    gap: 6,
  },
  articleMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  articleCategory: { color: '#38BDF8', fontSize: 11, fontWeight: '700' },
  readTime: { color: '#64748B', fontSize: 11 },
  articleTitle: { color: '#F8FAFC', fontSize: 16, fontWeight: '700', lineHeight: 22 },
  articleSummary: { color: '#94A3B8', fontSize: 13, lineHeight: 19 },
  readerSafe: { flex: 1, backgroundColor: '#0B1120' },
  readerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  readerCategory: { color: '#38BDF8', fontSize: 13, fontWeight: '700' },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  readerBody: { padding: 22, gap: 14 },
  readerTitle: { color: '#F8FAFC', fontSize: 22, fontWeight: '800', lineHeight: 29 },
  readerTime: { color: '#64748B', fontSize: 12 },
  readerLead: { color: '#CBD5E1', fontSize: 16, fontWeight: '600', lineHeight: 24 },
  readerContent: { color: '#94A3B8', fontSize: 15, lineHeight: 24 },
  breathModalSafe: { flex: 1, backgroundColor: '#020617' },
  breathStage: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
});
