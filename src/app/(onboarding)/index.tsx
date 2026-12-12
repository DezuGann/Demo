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
import React, { useEffect, useState } from 'react';
import {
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

import { RetroButton, RetroCard, TagChip } from '@/components/ui';
import { AVATARS, getAvatarById } from '@/constants/avatars';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useBrote } from '@/context/BroteContext';
import { saveUserProfile } from '@/services/storage';
import {
  ensureAnonymousSession,
  getConnectedGoogleUser,
  syncUserProfileToSupabase,
} from '@/services/supabase';
import { BreakupType, UserProfile } from '@/types';

const SITUATIONS: { id: BreakupType; label: string; desc: string }[] = [
  { id: 'ruptura', label: 'Ruptura reciente', desc: 'Acabas de terminar una relación y buscas estabilidad.' },
  { id: 'divorcio', label: 'Divorcio / Separación', desc: 'Estás cerrando una etapa larga o de convivencia.' },
  { id: 'contacto_cero', label: 'Contacto Cero', desc: 'Quieres mantener distancia firme sin recaer.' },
  { id: 'ghosting', label: 'Superar Ghosting', desc: 'Te dejaron sin explicaciones y necesitas cierre.' },
];

function subtractHours(hoursAgo: number): Date {
  return new Date(Date.now() - hoursAgo * 3600 * 1000);
}

export default function OnboardingScreen() {
  const router = useRouter();
  const { think } = useBrote();
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  // Paso 1: Nombre / alias y emblema
  const [alias, setAlias] = useState('');
  const [avatarId, setAvatarId] = useState(1);

  // Paso 2: Situación
  const [breakupType, setBreakupType] = useState<BreakupType>('ruptura');

  // Paso 3: Último contacto
  const [lastContactDate, setLastContactDate] = useState<Date>(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  // Paso 4: Motivos / anclas
  const [reasonInput, setReasonInput] = useState('');
  const [reasons, setReasons] = useState<string[]>([]);

  // Paso 5: Confirmación
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    getConnectedGoogleUser().then((info) => {
      if (info.connected && info.firstName) {
        setAlias((prev) => (prev.trim().length > 0 ? prev : info.firstName!));
      }
    });
  }, []);

  const triggerHaptic = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
  };

  const canAdvance = () => {
    if (step === 1) return alias.trim().length >= 2;
    if (step === 4) return reasons.length >= 3;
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
    think('Buena ancla. Guardada para recordarte tu valor.', 'writing', 4000);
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
    setLastContactDate(subtractHours(hoursAgo));
    think(
      hoursAgo === 0
        ? 'Hoy empieza tu nueva cuenta. Yo te acompano.'
        : 'Cada hora que ya pasaste cuenta a tu favor.',
      'milestone',
      4000
    );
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

  const selectedAvatar = getAvatarById(avatarId);
  const SelectedAvatarIcon = selectedAvatar.Icon;
  const cleanName = alias.trim() || 'Viajero';

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.header}>
          <Pressable
            onPress={handleBack}
            disabled={step === 1}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.backBtn,
              step === 1 && styles.backBtnHidden,
              pressed && styles.pressed,
            ]}>
            <ArrowLeft size={18} color={Colors.textPrimary} />
          </Pressable>

          <View style={styles.progressSegments}>
            {[1, 2, 3, 4, 5].map((idx) => (
              <View
                key={idx}
                style={[
                  styles.segment,
                  idx <= step ? styles.segmentActive : styles.segmentInactive,
                ]}
              />
            ))}
          </View>

          <Text style={styles.stepCounter}>{step}/5</Text>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          {step === 1 && (
            <View style={styles.section}>
              <View style={styles.stepIconBadge}>
                <Sparkles size={22} color={Colors.accentWarm} />
              </View>
              <Text style={styles.title}>¿Cómo quieres que te llamemos?</Text>
              <Text style={styles.subtitle}>
                Elige tu nombre o alias privado y un emblema para acompañarte en la app.
              </Text>

              <TextInput
                value={alias}
                onChangeText={setAlias}
                placeholder="Tu nombre o alias (ej. Josue)"
                placeholderTextColor={Colors.textMuted}
                maxLength={30}
                style={styles.input}
              />

              <Text style={styles.avatarLabel}>ELIGE TU EMBLEMA</Text>
              <View style={styles.avatarGrid}>
                {AVATARS.map((av) => {
                  const selected = avatarId === av.id;
                  const AvIcon = av.Icon;
                  return (
                    <Pressable
                      key={av.id}
                      onPress={() => {
                        triggerHaptic();
                        setAvatarId(av.id);
                        think(`El emblema ${av.label} te queda genial.`, 'curious', 3200);
                      }}
                      style={({ pressed }) => [
                        styles.avatarTile,
                        { backgroundColor: av.bg },
                        selected && { borderColor: av.accent, borderWidth: 2 },
                        pressed && styles.pressed,
                      ]}>
                      <AvIcon size={24} color={av.accent} />
                      <Text
                        style={[
                          styles.avatarName,
                          { color: selected ? av.accent : Colors.textSecondary },
                        ]}>
                        {av.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}

          {step === 2 && (
            <View style={styles.section}>
              <View style={styles.stepIconBadge}>
                <HeartCrack size={22} color={Colors.accentCalm} />
              </View>
              <Text style={styles.title}>{cleanName}, ¿qué estás atravesando hoy?</Text>
              <Text style={styles.subtitle}>
                Adaptaremos tu acompañamiento y tus retos diarios según tu momento actual.
              </Text>
              <View style={styles.cardList}>
                {SITUATIONS.map((item) => {
                  const selected = breakupType === item.id;
                  return (
                    <RetroCard
                      key={item.id}
                      variant={selected ? 'elevated' : 'default'}
                      padding="md"
                      onPress={() => {
                        triggerHaptic();
                        setBreakupType(item.id);
                        think(`Entendido: ${item.label}. Adaptare los retos para ti.`, 'thinking', 3800);
                      }}
                      style={selected ? styles.optionCardSelected : undefined}>
                      <View style={styles.optionHeader}>
                        <Text style={[styles.optionTitle, selected && styles.optionTitleSelected]}>
                          {item.label}
                        </Text>
                        {selected ? <Check size={16} color={Colors.accentCalm} /> : null}
                      </View>
                      <Text style={styles.optionDesc}>{item.desc}</Text>
                    </RetroCard>
                  );
                })}
              </View>
            </View>
          )}

          {step === 3 && (
            <View style={styles.section}>
              <View style={styles.stepIconBadge}>
                <Calendar size={22} color={Colors.accentInfo} />
              </View>
              <Text style={styles.title}>¿Cuándo fue tu último contacto?</Text>
              <Text style={styles.subtitle}>
                Desde este momento exacto comenzará a correr tu contador de Contacto Cero.
              </Text>

              <RetroCard variant="pixel" padding="md">
                <Text style={styles.dateLabel}>FECHA Y HORA SELECCIONADA</Text>
                <Text style={styles.dateValue}>{formatDateTime(lastContactDate)}</Text>
              </RetroCard>

              {Platform.OS !== 'web' ? (
                <View style={styles.pickerRow}>
                  <RetroButton
                    variant="secondary"
                    size="sm"
                    onPress={() => setShowDatePicker(true)}
                    style={styles.flex}>
                    Cambiar fecha
                  </RetroButton>
                  <RetroButton
                    variant="secondary"
                    size="sm"
                    onPress={() => setShowTimePicker(true)}
                    style={styles.flex}>
                    Cambiar hora
                  </RetroButton>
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
                {[
                  { label: 'Hoy, ahora', hours: 0 },
                  { label: 'Hace 1 día', hours: 24 },
                  { label: 'Hace 3 días', hours: 72 },
                  { label: 'Hace 1 semana', hours: 168 },
                  { label: 'Hace 14 días', hours: 336 },
                  { label: 'Hace 30 días', hours: 720 },
                ].map((preset) => (
                  <TagChip
                    key={preset.hours}
                    variant="neutral"
                    size="md"
                    onPress={() => handleQuickPreset(preset.hours)}>
                    {preset.label}
                  </TagChip>
                ))}
              </View>
            </View>
          )}

          {step === 4 && (
            <View style={styles.section}>
              <View style={styles.stepIconBadge}>
                <ShieldCheck size={22} color={Colors.accentCalm} />
              </View>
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
                  placeholderTextColor={Colors.textMuted}
                  style={[styles.input, styles.flex]}
                  onSubmitEditing={handleAddReason}
                />
                <Pressable
                  onPress={handleAddReason}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.addBtn, pressed && styles.pressed]}>
                  <Plus size={20} color={Colors.textInverse} />
                </Pressable>
              </View>

              <TagChip variant={reasons.length >= 3 ? 'calm' : 'neutral'} size="sm">
                {reasons.length}/3 motivos mínimos
              </TagChip>

              <View style={styles.reasonsList}>
                {reasons.map((item, idx) => (
                  <RetroCard key={`${item}-${idx}`} variant="default" padding="sm">
                    <View style={styles.reasonItem}>
                      <Text style={styles.reasonText}>{item}</Text>
                      <Pressable
                        onPress={() => handleRemoveReason(idx)}
                        hitSlop={8}
                        style={({ pressed }) => pressed && styles.pressed}>
                        <Trash2 size={16} color={Colors.accentAlert} />
                      </Pressable>
                    </View>
                  </RetroCard>
                ))}
              </View>
            </View>
          )}

          {step === 5 && (
            <View style={styles.section}>
              <View
                style={[
                  styles.summaryBadge,
                  { backgroundColor: selectedAvatar.bg, borderColor: selectedAvatar.accent },
                ]}>
                <SelectedAvatarIcon size={30} color={selectedAvatar.accent} />
              </View>
              <Text style={styles.title}>Todo listo, {cleanName}</Text>
              <Text style={styles.subtitle}>
                Tu espacio privado está configurado. A partir de hoy avanzaremos un día a la vez.
              </Text>

              <RetroCard variant="pixel" padding="md">
                <View style={styles.summaryRows}>
                  <View style={styles.summaryItem}>
                    <Text style={styles.summaryKey}>SITUACIÓN</Text>
                    <Text style={styles.summaryValue}>
                      {SITUATIONS.find((s) => s.id === breakupType)?.label}
                    </Text>
                  </View>
                  <View style={styles.summaryDivider} />
                  <View style={styles.summaryItem}>
                    <Text style={styles.summaryKey}>INICIO CONTACTO CERO</Text>
                    <Text style={styles.summaryValue}>{formatDateTime(lastContactDate)}</Text>
                  </View>
                  <View style={styles.summaryDivider} />
                  <View style={styles.summaryItem}>
                    <Text style={styles.summaryKey}>ANCLAS GUARDADAS</Text>
                    <Text style={styles.summaryValue}>{reasons.length} motivos personales</Text>
                  </View>
                </View>
              </RetroCard>

              {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}
            </View>
          )}
        </ScrollView>

        <View style={styles.footer}>
          {step < 5 ? (
            <RetroButton
              variant="primary"
              size="lg"
              fullWidth
              disabled={!canAdvance()}
              onPress={handleNext}
              rightIcon={<ArrowRight size={16} color={Colors.textInverse} />}>
              Continuar
            </RetroButton>
          ) : (
            <RetroButton
              variant="primary"
              size="lg"
              fullWidth
              loading={submitting}
              onPress={handleComplete}>
              Comenzar mi proceso
            </RetroButton>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.bgBase,
  },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.two,
    gap: Spacing.three,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: Radius.sm,
    backgroundColor: Colors.bgSurface,
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backBtnHidden: { opacity: 0 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.97 }] },
  progressSegments: {
    flex: 1,
    flexDirection: 'row',
    gap: Spacing.one,
  },
  segment: {
    flex: 1,
    height: 6,
    borderRadius: Radius.none,
  },
  segmentActive: {
    backgroundColor: Colors.accentCalm,
  },
  segmentInactive: {
    backgroundColor: Colors.bgElevated,
  },
  stepCounter: {
    ...Typography.displayXS,
    color: Colors.textSecondary,
    minWidth: 28,
    textAlign: 'right',
  },
  scrollContent: {
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.four,
    gap: Spacing.four,
  },
  section: {
    gap: Spacing.three,
  },
  stepIconBadge: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    backgroundColor: Colors.bgSurface,
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...Typography.displayMD,
    color: Colors.textPrimary,
    lineHeight: 26,
  },
  subtitle: {
    ...Typography.bodyMD,
    color: Colors.textSecondary,
  },
  cardList: {
    gap: Spacing.three,
    marginTop: Spacing.one,
  },
  optionCardSelected: {
    borderColor: Colors.accentCalm,
  },
  optionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.one,
  },
  optionTitle: {
    ...Typography.displaySM,
    color: Colors.textPrimary,
  },
  optionTitleSelected: {
    color: Colors.accentCalm,
  },
  optionDesc: {
    ...Typography.bodySM,
    color: Colors.textSecondary,
  },
  dateLabel: {
    ...Typography.displayXS,
    color: Colors.textSecondary,
    marginBottom: Spacing.one,
  },
  dateValue: {
    ...Typography.monoLG,
    color: Colors.textPrimary,
  },
  pickerRow: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  webHint: {
    ...Typography.bodySM,
    color: Colors.textSecondary,
  },
  presetsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  inputRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  input: {
    backgroundColor: Colors.bgSurface,
    borderWidth: 1,
    borderColor: Colors.borderAccent,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    color: Colors.textPrimary,
    ...Typography.bodyMD,
  },
  addBtn: {
    backgroundColor: Colors.accentCalm,
    borderRadius: Radius.md,
    width: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reasonsList: {
    gap: Spacing.two,
  },
  reasonItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.three,
  },
  reasonText: {
    ...Typography.bodyMD,
    color: Colors.textPrimary,
    flex: 1,
  },
  avatarLabel: {
    ...Typography.displayXS,
    color: Colors.textSecondary,
    marginTop: Spacing.one,
  },
  avatarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.three,
  },
  avatarTile: {
    width: '22%',
    minWidth: 72,
    paddingVertical: Spacing.three,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.one,
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
  },
  avatarName: {
    ...Typography.bodyXS,
  },
  summaryBadge: {
    width: 68,
    height: 68,
    borderRadius: Radius.lg,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryRows: {
    gap: Spacing.three,
  },
  summaryItem: {
    gap: 2,
  },
  summaryDivider: {
    height: 1,
    backgroundColor: Colors.borderSubtle,
  },
  summaryKey: {
    ...Typography.displayXS,
    color: Colors.textSecondary,
  },
  summaryValue: {
    ...Typography.bodyMD,
    color: Colors.textPrimary,
  },
  errorText: {
    ...Typography.bodySM,
    color: Colors.accentAlert,
  },
  footer: {
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.four,
    borderTopWidth: 1,
    borderTopColor: Colors.borderSubtle,
    backgroundColor: Colors.bgBase,
  },
});
