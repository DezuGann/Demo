import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  HeartCrack,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react-native';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { saveUserProfile } from '@/services/storage';
import { ensureAnonymousSession, syncUserProfileToSupabase } from '@/services/supabase';
import { BreakupType, UserProfile } from '@/types';

const SITUATIONS: { id: BreakupType; label: string; desc: string }[] = [
  { id: 'ruptura', label: 'Ruptura reciente', desc: 'Acabas de terminar una relación y buscas estabilidad.' },
  { id: 'divorcio', label: 'Divorcio / Separación', desc: 'Estás cerrando una etapa larga o de convivencia.' },
  { id: 'contacto_cero', label: 'Contacto Cero', desc: 'Quieres mantener distancia firme sin recaer.' },
  { id: 'ghosting', label: 'Superar Ghosting', desc: 'Te dejaron sin explicaciones y necesitas cierre.' },
];

const AVATARS = [
  { id: 1, emoji: '🌿', bg: '#14532D' },
  { id: 2, emoji: '🌊', bg: '#0C4A6E' },
  { id: 3, emoji: '🌙', bg: '#312E81' },
  { id: 4, emoji: '🔥', bg: '#7C2D12' },
  { id: 5, emoji: '🦋', bg: '#581C87' },
  { id: 6, emoji: '☀️', bg: '#713F12' },
  { id: 7, emoji: '🏔️', bg: '#1E293B' },
  { id: 8, emoji: '🕊️', bg: '#0F766E' },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  // Paso 1
  const [breakupType, setBreakupType] = useState<BreakupType>('ruptura');

  // Paso 2
  const [lastContactDate, setLastContactDate] = useState<Date>(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  // Paso 3
  const [reasonInput, setReasonInput] = useState('');
  const [reasons, setReasons] = useState<string[]>([]);

  // Paso 4
  const [alias, setAlias] = useState('');
  const [avatarId, setAvatarId] = useState(1);

  // Paso 5
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const triggerHaptic = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
  };

  const canAdvance = () => {
    if (step === 3) return reasons.length >= 3;
    if (step === 4) return alias.trim().length >= 2;
    return true;
  };

  const handleNext = () => {
    if (!canAdvance()) return;
    triggerHaptic();
    if (step < 5) setStep((prev) => (prev + 1) as 1 | 2 | 3 | 4 | 5);
  };

  const handleBack = () => {
    triggerHaptic();
    if (step > 1) setStep((prev) => (prev - 1) as 1 | 2 | 3 | 4 | 5);
  };

  const handleAddReason = () => {
    const trimmed = reasonInput.trim();
    if (trimmed.length < 3) return;
    const exists = reasons.some((r) => r.toLowerCase() === trimmed.toLowerCase());
    if (exists) {
      setReasonInput('');
      return;
    }
    triggerHaptic();
    setReasons((prev) => [...prev, trimmed]);
    setReasonInput('');
  };

  const handleRemoveReason = (index: number) => {
    triggerHaptic();
    setReasons((prev) => prev.filter((_, i) => i !== index));
  };

  const onDateChange = (_event: DateTimePickerEvent, selected?: Date) => {
    setShowDatePicker(false);
    if (selected) {
      const updated = new Date(lastContactDate);
      updated.setFullYear(selected.getFullYear(), selected.getMonth(), selected.getDate());
      setLastContactDate(updated);
    }
  };

  const onTimeChange = (_event: DateTimePickerEvent, selected?: Date) => {
    setShowTimePicker(false);
    if (selected) {
      const updated = new Date(lastContactDate);
      updated.setHours(selected.getHours(), selected.getMinutes(), 0, 0);
      setLastContactDate(updated);
    }
  };

  const handleQuickPreset = (hoursAgo: number) => {
    triggerHaptic();
    setLastContactDate(new Date(Date.now() - hoursAgo * 3600 * 1000));
  };

  const handleComplete = async () => {
    try {
      setSubmitting(true);
      setErrorMsg(null);
      triggerHaptic();

      const userId = await ensureAnonymousSession();
      const today = new Date().toISOString().split('T')[0];

      const profile: UserProfile = {
        id: userId,
        alias: alias.trim(),
        avatar_id: avatarId,
        breakup_type: breakupType,
        no_contact_start: lastContactDate.toISOString(),
        reasons_to_leave: reasons,
        ai_messages_today: 0,
        ai_last_reset: today,
        is_lifetime_unlocked: false,
        created_at: new Date().toISOString(),
      };

      await saveUserProfile(profile);
      await syncUserProfileToSupabase(profile);

      router.replace('/(tabs)');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Ocurrió un error al guardar tu perfil.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatDateTime = (date: Date) =>
    date.toLocaleString('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {/* Barra de progreso */}
        <View style={styles.header}>
          <Pressable
            onPress={handleBack}
            disabled={step === 1}
            style={[styles.backBtn, step === 1 && styles.backBtnHidden]}>
            <ArrowLeft size={20} color="#CBD5E1" />
          </Pressable>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${(step / 5) * 100}%` }]} />
          </View>
          <Text style={styles.stepCounter}>{step}/5</Text>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          {step === 1 && (
            <View style={styles.section}>
              <HeartCrack size={32} color="#38BDF8" style={styles.icon} />
              <Text style={styles.title}>¿Qué estás atravesando hoy?</Text>
              <Text style={styles.subtitle}>
                Adaptaremos tu acompañamiento y tus retos diarios según tu momento actual.
              </Text>
              <View style={styles.cardList}>
                {SITUATIONS.map((item) => {
                  const selected = breakupType === item.id;
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => {
                        triggerHaptic();
                        setBreakupType(item.id);
                      }}
                      style={[styles.optionCard, selected && styles.optionCardSelected]}>
                      <View style={styles.optionHeader}>
                        <Text style={[styles.optionTitle, selected && styles.optionTitleSelected]}>
                          {item.label}
                        </Text>
                        {selected && <Check size={18} color="#38BDF8" />}
                      </View>
                      <Text style={styles.optionDesc}>{item.desc}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}

          {step === 2 && (
            <View style={styles.section}>
              <Calendar size={32} color="#38BDF8" style={styles.icon} />
              <Text style={styles.title}>¿Cuándo fue tu último contacto?</Text>
              <Text style={styles.subtitle}>
                Desde este momento exacto comenzará a correr tu contador de Contacto Cero.
              </Text>

              <View style={styles.dateBox}>
                <Text style={styles.dateLabel}>Fecha y hora seleccionada</Text>
                <Text style={styles.dateValue}>{formatDateTime(lastContactDate)}</Text>
              </View>

              {Platform.OS !== 'web' ? (
                <View style={styles.pickerRow}>
                  <Pressable onPress={() => setShowDatePicker(true)} style={styles.secondaryBtn}>
                    <Text style={styles.secondaryBtnText}>Cambiar fecha</Text>
                  </Pressable>
                  <Pressable onPress={() => setShowTimePicker(true)} style={styles.secondaryBtn}>
                    <Text style={styles.secondaryBtnText}>Cambiar hora</Text>
                  </Pressable>
                </View>
              ) : (
                <Text style={styles.webHint}>
                  En modo Simulador Web usa los accesos rápidos para ajustar tu punto de partida:
                </Text>
              )}

              {showDatePicker && (
                <DateTimePicker
                  value={lastContactDate}
                  mode="date"
                  maximumDate={new Date()}
                  onChange={onDateChange}
                />
              )}
              {showTimePicker && (
                <DateTimePicker
                  value={lastContactDate}
                  mode="time"
                  onChange={onTimeChange}
                />
              )}

              <View style={styles.presetsGrid}>
                <Pressable onPress={() => handleQuickPreset(0)} style={styles.presetChip}>
                  <Text style={styles.presetText}>Hoy, ahora</Text>
                </Pressable>
                <Pressable onPress={() => handleQuickPreset(24)} style={styles.presetChip}>
                  <Text style={styles.presetText}>Hace 1 día</Text>
                </Pressable>
                <Pressable onPress={() => handleQuickPreset(72)} style={styles.presetChip}>
                  <Text style={styles.presetText}>Hace 3 días</Text>
                </Pressable>
                <Pressable onPress={() => handleQuickPreset(168)} style={styles.presetChip}>
                  <Text style={styles.presetText}>Hace 1 semana</Text>
                </Pressable>
                <Pressable onPress={() => handleQuickPreset(336)} style={styles.presetChip}>
                  <Text style={styles.presetText}>Hace 14 días</Text>
                </Pressable>
                <Pressable onPress={() => handleQuickPreset(720)} style={styles.presetChip}>
                  <Text style={styles.presetText}>Hace 30 días</Text>
                </Pressable>
              </View>
            </View>
          )}

          {step === 3 && (
            <View style={styles.section}>
              <ShieldCheck size={32} color="#38BDF8" style={styles.icon} />
              <Text style={styles.title}>Motivos para no volver atrás</Text>
              <Text style={styles.subtitle}>
                Escribe al menos 3 razones reales por las que esa relación no funcionaba. Las verás si
                algún día sientes el impulso de escribirle.
              </Text>

              <View style={styles.inputRow}>
                <TextInput
                  value={reasonInput}
                  onChangeText={setReasonInput}
                  placeholder="Ej: No respetaba mis límites..."
                  placeholderTextColor="#64748B"
                  style={[styles.input, styles.flex]}
                  onSubmitEditing={handleAddReason}
                />
                <Pressable onPress={handleAddReason} style={styles.addBtn}>
                  <Plus size={20} color="#0F172A" />
                </Pressable>
              </View>

              <Text style={styles.counterHint}>
                {reasons.length}/3 motivos mínimos agregados
              </Text>

              <View style={styles.reasonsList}>
                {reasons.map((item, idx) => (
                  <View key={`${item}-${idx}`} style={styles.reasonItem}>
                    <Text style={styles.reasonText}>• {item}</Text>
                    <Pressable onPress={() => handleRemoveReason(idx)}>
                      <Trash2 size={18} color="#F87171" />
                    </Pressable>
                  </View>
                ))}
              </View>
            </View>
          )}

          {step === 4 && (
            <View style={styles.section}>
              <Sparkles size={32} color="#38BDF8" style={styles.icon} />
              <Text style={styles.title}>Tu identidad anónima</Text>
              <Text style={styles.subtitle}>
                Nadie verá tu nombre real ni tu correo. Elige un alias y un avatar para la comunidad.
              </Text>

              <TextInput
                value={alias}
                onChangeText={setAlias}
                placeholder="Tu alias (ej. Fenix24)"
                placeholderTextColor="#64748B"
                maxLength={30}
                style={styles.input}
              />

              <Text style={styles.avatarLabel}>Elige tu avatar</Text>
              <View style={styles.avatarGrid}>
                {AVATARS.map((av) => {
                  const selected = avatarId === av.id;
                  return (
                    <Pressable
                      key={av.id}
                      onPress={() => {
                        triggerHaptic();
                        setAvatarId(av.id);
                      }}
                      style={[
                        styles.avatarCircle,
                        { backgroundColor: av.bg },
                        selected && styles.avatarSelected,
                      ]}>
                      <Text style={styles.avatarEmoji}>{av.emoji}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}

          {step === 5 && (
            <View style={styles.section}>
              <View style={styles.summaryBadge}>
                <Text style={styles.summaryEmoji}>
                  {AVATARS.find((a) => a.id === avatarId)?.emoji ?? '🌿'}
                </Text>
              </View>
              <Text style={styles.title}>Todo listo, {alias.trim() || 'Viajero'}</Text>
              <Text style={styles.subtitle}>
                Tu espacio privado está configurado. A partir de hoy avanzaremos un día a la vez.
              </Text>

              <View style={styles.summaryCard}>
                <Text style={styles.summaryRow}>
                  <Text style={styles.summaryKey}>Situación: </Text>
                  {SITUATIONS.find((s) => s.id === breakupType)?.label}
                </Text>
                <Text style={styles.summaryRow}>
                  <Text style={styles.summaryKey}>Inicio Contacto Cero: </Text>
                  {formatDateTime(lastContactDate)}
                </Text>
                <Text style={styles.summaryRow}>
                  <Text style={styles.summaryKey}>Anclas guardadas: </Text>
                  {reasons.length} motivos personales
                </Text>
              </View>

              {errorMsg && <Text style={styles.errorText}>{errorMsg}</Text>}
            </View>
          )}
        </ScrollView>

        <View style={styles.footer}>
          {step < 5 ? (
            <Pressable
              onPress={handleNext}
              disabled={!canAdvance()}
              style={[styles.primaryBtn, !canAdvance() && styles.primaryBtnDisabled]}>
              <Text style={styles.primaryBtnText}>Continuar</Text>
              <ArrowRight size={18} color="#0F172A" />
            </Pressable>
          ) : (
            <Pressable
              onPress={handleComplete}
              disabled={submitting}
              style={styles.primaryBtn}>
              {submitting ? (
                <ActivityIndicator color="#0F172A" />
              ) : (
                <Text style={styles.primaryBtnText}>Comenzar mi proceso</Text>
              )}
            </Pressable>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#0B1120' },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
    gap: 12,
  },
  backBtn: { padding: 6 },
  backBtnHidden: { opacity: 0 },
  progressTrack: {
    flex: 1,
    height: 6,
    borderRadius: 999,
    backgroundColor: '#1E293B',
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: '#38BDF8', borderRadius: 999 },
  stepCounter: { color: '#94A3B8', fontSize: 12, fontWeight: '600' },
  scrollContent: { padding: 20, paddingBottom: 32 },
  section: { gap: 14 },
  icon: { marginBottom: 4 },
  title: { color: '#F8FAFC', fontSize: 24, fontWeight: '700', lineHeight: 30 },
  subtitle: { color: '#94A3B8', fontSize: 15, lineHeight: 22 },
  cardList: { gap: 12, marginTop: 8 },
  optionCard: {
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    gap: 6,
  },
  optionCardSelected: { borderColor: '#38BDF8', backgroundColor: '#0F172A' },
  optionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  optionTitle: { color: '#E2E8F0', fontSize: 16, fontWeight: '600' },
  optionTitleSelected: { color: '#38BDF8' },
  optionDesc: { color: '#94A3B8', fontSize: 13, lineHeight: 18 },
  dateBox: {
    backgroundColor: '#111827',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#1E293B',
    gap: 6,
  },
  dateLabel: { color: '#94A3B8', fontSize: 12, textTransform: 'uppercase' },
  dateValue: { color: '#F8FAFC', fontSize: 18, fontWeight: '600' },
  pickerRow: { flexDirection: 'row', gap: 10 },
  secondaryBtn: {
    flex: 1,
    backgroundColor: '#1E293B',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  secondaryBtnText: { color: '#E2E8F0', fontWeight: '600', fontSize: 14 },
  webHint: { color: '#64748B', fontSize: 13 },
  presetsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 4 },
  presetChip: {
    backgroundColor: '#1E293B',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 999,
  },
  presetText: { color: '#CBD5E1', fontSize: 13, fontWeight: '500' },
  inputRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  input: {
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: '#F8FAFC',
    fontSize: 15,
  },
  addBtn: {
    backgroundColor: '#38BDF8',
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterHint: { color: '#38BDF8', fontSize: 13, fontWeight: '600' },
  reasonsList: { gap: 10 },
  reasonItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#111827',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#1E293B',
    gap: 10,
  },
  reasonText: { color: '#E2E8F0', fontSize: 14, flex: 1 },
  avatarLabel: { color: '#CBD5E1', fontSize: 14, fontWeight: '600', marginTop: 6 },
  avatarGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  avatarSelected: { borderColor: '#38BDF8' },
  avatarEmoji: { fontSize: 28 },
  summaryBadge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginVertical: 8,
  },
  summaryEmoji: { fontSize: 36 },
  summaryCard: {
    backgroundColor: '#111827',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#1E293B',
    gap: 10,
  },
  summaryRow: { color: '#E2E8F0', fontSize: 14, lineHeight: 20 },
  summaryKey: { color: '#94A3B8', fontWeight: '600' },
  errorText: { color: '#F87171', fontSize: 13, textAlign: 'center' },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
    backgroundColor: '#0B1120',
  },
  primaryBtn: {
    backgroundColor: '#38BDF8',
    borderRadius: 14,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnDisabled: { opacity: 0.4 },
  primaryBtnText: { color: '#0F172A', fontSize: 16, fontWeight: '700' },
});
