import * as Haptics from 'expo-haptics';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Flame, PhoneCall, Send, ShieldAlert, ShieldCheck, Sparkles, Trash2 } from 'lucide-react-native';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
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

import { BROTE_SPRITES, type BroteMood } from '@/components/BroteMascot';
import { EmergencyHelpModal } from '@/components/EmergencyHelpModal';
import { RetroButton, RetroCard, SectionHeader, TagChip } from '@/components/ui';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useBrote } from '@/context/BroteContext';
import { useNoContactTimer } from '@/hooks/useNoContactTimer';
import {
  askBroteCoach,
  DAILY_LIGHT_AI_LIMIT,
  INITIAL_QUICK_PROMPTS,
  isLightAiConfigured,
  NIGHT_CHECKIN_PROMPTS,
  QuickPromptOption,
} from '@/services/broteCoach';
import {
  getChatMessages,
  getImpulsesOvercome,
  getStreakProgress,
  getUserProfile,
  incrementImpulsesOvercome,
  saveChatMessages,
  saveUserProfile,
} from '@/services/storage';
import { ChatMessage, StreakRewardProgress, UserProfile } from '@/types';
import { generateUuid } from '@/utils/uuid';

const MILESTONES = [1, 3, 7, 14, 30];

export default function ChatScreen() {
  const { think } = useBrote();
  const { checkin } = useLocalSearchParams<{ checkin?: string }>();
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [quickPrompts, setQuickPrompts] = useState<QuickPromptOption[]>(INITIAL_QUICK_PROMPTS);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);

  const [impulsesOvercome, setImpulsesOvercome] = useState(0);
  const [unsentMode, setUnsentMode] = useState(false);
  const [unsentDraft, setUnsentDraft] = useState('');
  const [useLightAi, setUseLightAi] = useState(isLightAiConfigured);
  const [emergencyVisible, setEmergencyVisible] = useState(false);
  const [streakProgress, setStreakProgress] = useState<StreakRewardProgress | null>(null);
  const nightPromptInjectedRef = useRef(false);

  const timer = useNoContactTimer(profile?.no_contact_start);

  useFocusEffect(
    useCallback(() => {
      Promise.all([
        getUserProfile(),
        getChatMessages(),
        getImpulsesOvercome(),
        getStreakProgress(),
      ]).then(([loadedProfile, savedMsgs, impulses, sProgress]) => {
        setProfile(loadedProfile);
        setImpulsesOvercome(impulses);
        setStreakProgress(sProgress);

        const name = loadedProfile?.alias?.trim() || 'amigo';
        let baseMsgs = savedMsgs;

        if (baseMsgs.length === 0) {
          const welcomeMsg: ChatMessage = {
            id: generateUuid(),
            sender: 'brote',
            mood: 'welcome',
            text: `Hola ${name}, estoy aqui contigo. Como te sientes en este momento? Toca una opcion o escribeme corto.`,
            createdAt: new Date().toISOString(),
          };
          baseMsgs = [welcomeMsg];
        }

        if (checkin === 'night' && !nightPromptInjectedRef.current) {
          nightPromptInjectedRef.current = true;
          const nightMsg: ChatMessage = {
            id: generateUuid(),
            sender: 'brote',
            mood: 'calm',
            text: `Buenas noches, ${name}. Como te sentiste hoy? Cuentame tu dia o elige como va tu mente ahora para bajar la ansiedad antes de dormir.`,
            createdAt: new Date().toISOString(),
          };
          baseMsgs = [...baseMsgs, nightMsg];
          setQuickPrompts(NIGHT_CHECKIN_PROMPTS);
          saveChatMessages(baseMsgs);
        }

        setMessages(baseMsgs);
      });
    }, [checkin])
  );

  const aiRemainingToday = useMemo(() => {
    if (!profile) return DAILY_LIGHT_AI_LIMIT;
    const today = new Date().toISOString().split('T')[0];
    const usedToday = profile.ai_last_reset === today ? profile.ai_messages_today : 0;
    return Math.max(0, DAILY_LIGHT_AI_LIMIT - usedToday);
  }, [profile]);

  const scrollToEnd = () => {
    setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 80);
  };

  const handleSend = async (customText?: string, promptId?: string) => {
    const cleanText = (customText ?? inputText).trim();
    if (!cleanText || sending) return;

    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }

    const userMsg: ChatMessage = {
      id: generateUuid(),
      sender: 'user',
      text: cleanText,
      createdAt: new Date().toISOString(),
    };

    const nextWithUser = [...messages, userMsg];
    setMessages(nextWithUser);
    if (!customText) setInputText('');
    setSending(true);
    scrollToEnd();

    try {
      const reply = await askBroteCoach({
        input: cleanText,
        profile,
        streakDays: timer.days,
        promptId,
        allowLightAi: useLightAi,
        aiRemainingToday,
      });

      const broteMsg: ChatMessage = {
        id: generateUuid(),
        sender: 'brote',
        text: reply.text,
        mood: reply.mood,
        usedAi: reply.usedAi,
        isCrisis: reply.isCrisis,
        createdAt: new Date().toISOString(),
      };

      const finalMsgs = [...nextWithUser, broteMsg];
      setMessages(finalMsgs);
      setQuickPrompts(reply.followUps);
      await saveChatMessages(finalMsgs);

      if (reply.usedAi && profile) {
        const today = new Date().toISOString().split('T')[0];
        const prevUsed = profile.ai_last_reset === today ? profile.ai_messages_today : 0;
        const updatedProfile: UserProfile = {
          ...profile,
          ai_messages_today: prevUsed + 1,
          ai_last_reset: today,
        };
        setProfile(updatedProfile);
        await saveUserProfile(updatedProfile);
      }

      think(reply.text, reply.mood, 4200);
      scrollToEnd();
    } finally {
      setSending(false);
    }
  };

  const handleReleaseUnsent = async () => {
    if (!unsentDraft.trim()) return;
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }

    const nextCount = await incrementImpulsesOvercome();
    setImpulsesOvercome(nextCount);
    setUnsentDraft('');
    setUnsentMode(false);

    const broteCelebrate: ChatMessage = {
      id: generateUuid(),
      sender: 'brote',
      mood: 'proud',
      text: `Lo soltaste aqui en vez de enviarselo! Ya llevas ${nextCount} ${nextCount === 1 ? 'impulso superado' : 'impulsos superados'}. Tu racha sigue intacta.`,
      createdAt: new Date().toISOString(),
    };

    const updated = [...messages, broteCelebrate];
    setMessages(updated);
    await saveChatMessages(updated);
    think('Impulso superado! Protegiste tu paz.', 'proud', 4500);
    scrollToEnd();
  };

  const handleClearChat = async () => {
    const name = profile?.alias?.trim() || 'amigo';
    const resetMsg: ChatMessage = {
      id: generateUuid(),
      sender: 'brote',
      mood: 'welcome',
      text: `Empezamos de cero, ${name}. De que quieres hablar hoy?`,
      createdAt: new Date().toISOString(),
    };
    setMessages([resetMsg]);
    setQuickPrompts(INITIAL_QUICK_PROMPTS);
    await saveChatMessages([resetMsg]);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.topSection}>
          <SectionHeader
            eyebrow="REFUGIO DE BROTE"
            title="Conversa conmigo"
            action={{
              label: 'Limpiar',
              onPress: handleClearChat,
            }}
          />

          <View style={styles.statsRow}>
            <TagChip
              variant="calm"
              size="sm"
              leftIcon={<ShieldCheck size={12} color={Colors.accentCalm} />}>
              {impulsesOvercome} impulsos superados
            </TagChip>

            {isLightAiConfigured ? (
              <TagChip
                variant={useLightAi ? 'info' : 'neutral'}
                size="sm"
                selected={useLightAi}
                onPress={() => setUseLightAi((prev) => !prev)}
                leftIcon={<Sparkles size={12} color={Colors.accentInfo} />}>
                {useLightAi ? `IA Ligera (${aiRemainingToday}/${DAILY_LIGHT_AI_LIMIT})` : 'Modo 0 Tokens'}
              </TagChip>
            ) : (
              <TagChip variant="neutral" size="sm">
                0 TOKENS • OFFLINE
              </TagChip>
            )}

            <TagChip
              variant="alert"
              size="sm"
              onPress={() => setEmergencyVisible(true)}
              leftIcon={<ShieldAlert size={12} color={Colors.accentAlert} />}>
              Emergencia
            </TagChip>
          </View>

          {/* Huerto / Hitos de racha */}
          <View style={styles.milestonesRow}>
            {MILESTONES.map((day) => {
              const unlocked = timer.days >= day;
              return (
                <View
                  key={day}
                  style={[
                    styles.milestonePill,
                    unlocked && styles.milestonePillUnlocked,
                  ]}>
                  <Flame
                    size={11}
                    color={unlocked ? Colors.accentWarm : Colors.textMuted}
                  />
                  <Text
                    style={[
                      styles.milestoneText,
                      unlocked && styles.milestoneTextUnlocked,
                    ]}>
                    {day}d
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        <ScrollView
          ref={scrollRef}
          style={styles.chatScroll}
          contentContainerStyle={styles.chatContent}
          keyboardShouldPersistTaps="handled">
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            const mood: BroteMood = msg.mood ?? 'cheer';

            if (isUser) {
              return (
                <View key={msg.id} style={styles.userRow}>
                  <View style={styles.userBubble}>
                    <Text style={styles.userText}>{msg.text}</Text>
                  </View>
                </View>
              );
            }

            return (
              <View key={msg.id} style={styles.broteRow}>
                <Image
                  source={BROTE_SPRITES[mood]}
                  style={styles.miniBrote}
                  resizeMode="contain"
                />
                <View style={styles.broteBubble}>
                  <View style={styles.broteMeta}>
                    <Text style={styles.broteName}>BROTE</Text>
                    {msg.usedAi ? (
                      <Text style={styles.aiTag}>IA</Text>
                    ) : null}
                  </View>
                  <Text style={styles.broteText}>{msg.text}</Text>
                  {msg.isCrisis ? (
                    <Pressable
                      onPress={() => setEmergencyVisible(true)}
                      style={styles.crisisBtn}>
                      <PhoneCall size={14} color={Colors.textInverse} />
                      <Text style={styles.crisisBtnText}>
                        Ver líneas de ayuda y emergencia
                      </Text>
                    </Pressable>
                  ) : null}
                </View>
              </View>
            );
          })}

          {sending ? (
            <View style={styles.typingRow}>
              <ActivityIndicator size="small" color={Colors.accentCalm} />
              <Text style={styles.typingText}>Brote esta pensando...</Text>
            </View>
          ) : null}
        </ScrollView>

        {/* Modo Buzón de mensajes no enviados */}
        {unsentMode ? (
          <View style={styles.unsentDock}>
            <RetroCard variant="elevated" padding="sm">
              <View style={styles.unsentInner}>
                <View style={styles.unsentHeader}>
                  <Text style={styles.unsentTitle}>MENSAJE QUE NO ENVIARAS</Text>
                  <Pressable onPress={() => setUnsentMode(false)}>
                    <Text style={styles.unsentClose}>Cerrar</Text>
                  </Pressable>
                </View>
                <TextInput
                  value={unsentDraft}
                  onChangeText={setUnsentDraft}
                  placeholder="Desahogate aqui... luego lo soltamos sin enviarlo."
                  placeholderTextColor={Colors.textMuted}
                  multiline
                  numberOfLines={3}
                  style={styles.unsentInput}
                />
                <RetroButton
                  variant="warm"
                  size="sm"
                  fullWidth
                  disabled={!unsentDraft.trim()}
                  onPress={handleReleaseUnsent}
                  leftIcon={<Trash2 size={14} color={Colors.textInverse} />}>
                  Soltar mensaje y proteger racha
                </RetroButton>
              </View>
            </RetroCard>
          </View>
        ) : null}

        {/* Chips rápidos + barra de mensaje */}
        <View style={styles.bottomDock}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.quickRow}>
            <TagChip
              variant="warm"
              size="sm"
              selected={unsentMode}
              onPress={() => setUnsentMode((prev) => !prev)}>
              Buzon no enviado
            </TagChip>
            {quickPrompts.map((q) => (
              <TagChip
                key={q.id}
                variant="neutral"
                size="sm"
                onPress={() => handleSend(q.userText, q.id)}>
                {q.label}
              </TagChip>
            ))}
          </ScrollView>

          <View style={styles.inputRow}>
            <TextInput
              value={inputText}
              onChangeText={setInputText}
              placeholder="Cuentame que pasa..."
              placeholderTextColor={Colors.textMuted}
              style={styles.input}
              onSubmitEditing={() => handleSend()}
              returnKeyType="send"
            />
            <Pressable
              onPress={() => handleSend()}
              disabled={!inputText.trim() || sending}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.sendBtn,
                (!inputText.trim() || sending) && styles.sendDisabled,
                pressed && styles.pressed,
              ]}>
              <Send size={18} color={Colors.textInverse} />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>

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
  flex: { flex: 1 },
  topSection: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.two,
    gap: Spacing.two,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderSubtle,
  },
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  milestonesRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  milestonePill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 4,
    borderRadius: Radius.sm,
    backgroundColor: Colors.bgSurface,
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
  },
  milestonePillUnlocked: {
    borderColor: '#FBBF2466',
    backgroundColor: Colors.accentWarmSoft,
  },
  milestoneText: {
    ...Typography.displayXS,
    fontSize: 9,
    color: Colors.textMuted,
  },
  milestoneTextUnlocked: {
    color: Colors.accentWarm,
  },
  chatScroll: {
    flex: 1,
  },
  chatContent: {
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    gap: Spacing.three,
  },
  broteRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.two,
    maxWidth: '92%',
  },
  miniBrote: {
    width: 38,
    height: 42,
  },
  broteBubble: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#000000',
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    gap: 3,
  },
  broteMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  broteName: {
    ...Typography.displayXS,
    fontSize: 9,
    color: '#059669',
  },
  aiTag: {
    ...Typography.displayXS,
    fontSize: 8,
    color: '#4F46E5',
  },
  broteText: {
    ...Typography.bodySM,
    color: '#000000',
  },
  userRow: {
    alignItems: 'flex-end',
  },
  userBubble: {
    maxWidth: '82%',
    backgroundColor: Colors.accentCalmSoft,
    borderWidth: 1,
    borderColor: Colors.accentCalmBorder,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  userText: {
    ...Typography.bodySM,
    color: Colors.textPrimary,
  },
  typingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingLeft: Spacing.two,
  },
  typingText: {
    ...Typography.bodyXS,
    color: Colors.textSecondary,
  },
  unsentDock: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.two,
  },
  unsentInner: {
    gap: Spacing.two,
  },
  unsentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  unsentTitle: {
    ...Typography.displayXS,
    color: Colors.accentWarm,
  },
  unsentClose: {
    ...Typography.bodyXS,
    color: Colors.textSecondary,
  },
  unsentInput: {
    backgroundColor: Colors.bgBase,
    borderWidth: 1,
    borderColor: Colors.borderAccent,
    borderRadius: Radius.sm,
    padding: Spacing.two,
    color: Colors.textPrimary,
    ...Typography.bodySM,
    minHeight: 68,
    textAlignVertical: 'top',
  },
  bottomDock: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.three,
    borderTopWidth: 1,
    borderTopColor: Colors.borderSubtle,
    backgroundColor: Colors.bgBase,
    gap: Spacing.two,
  },
  quickRow: {
    gap: Spacing.two,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  input: {
    flex: 1,
    backgroundColor: Colors.bgSurface,
    borderWidth: 1,
    borderColor: Colors.borderAccent,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    minHeight: 44,
    color: Colors.textPrimary,
    ...Typography.bodySM,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    backgroundColor: Colors.accentCalm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendDisabled: {
    opacity: Colors.disabledOpacity,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.97 }],
  },
  crisisBtn: {
    marginTop: Spacing.two,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.accentAlert,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: Radius.sm,
  },
  crisisBtnText: {
    ...Typography.displayXS,
    color: Colors.textInverse,
    fontSize: 10,
  },
});
