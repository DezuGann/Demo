import { ExternalLink, HeartHandshake, Phone, ShieldAlert, X } from 'lucide-react-native';
import React from 'react';
import { Linking, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RetroCard, TagChip } from '@/components/ui';
import { EMERGENCY_HELPLINES, EmergencyHelpline } from '@/constants/emergencyContacts';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';

interface EmergencyHelpModalProps {
  visible: boolean;
  onClose: () => void;
  trustedContactName?: string;
  trustedContactPhone?: string;
}

export function EmergencyHelpModal({
  visible,
  onClose,
  trustedContactName,
  trustedContactPhone,
}: EmergencyHelpModalProps) {
  const handleCall = (phone: string) => {
    const clean = phone.replace(/[^0-9+*#]/g, '');
    Linking.openURL(`tel:${clean}`).catch(() => {});
  };

  const handleOpenUrl = (url?: string) => {
    if (!url) return;
    Linking.openURL(url).catch(() => {});
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <ShieldAlert size={20} color={Colors.accentAlert} />
            <Text style={styles.headerTitle}>Ayuda y Emergencias</Text>
          </View>
          <Pressable onPress={onClose} style={styles.closeBtn}>
            <X size={20} color={Colors.textSecondary} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.body}>
          <RetroCard variant="pixel" padding="md">
            <View style={styles.introBox}>
              <Text style={styles.introTitle}>No tienes que cargar esto solo/a</Text>
              <Text style={styles.introText}>
                Si estás pasando por una recaída muy fuerte, crisis de ansiedad o pensamientos de
                hacerte daño, comunícate con un servicio profesional o con alguien de confianza.
              </Text>
            </View>
          </RetroCard>

          {Boolean(trustedContactPhone) && (
            <RetroCard variant="elevated" padding="md">
              <View style={styles.trustedRow}>
                <View style={styles.trustedInfo}>
                  <TagChip variant="calm" size="sm">
                    CONTACTO DE CONFIANZA
                  </TagChip>
                  <Text style={styles.lineName}>
                    {trustedContactName?.trim() || 'Persona de confianza'}
                  </Text>
                  <Text style={styles.lineNotes}>{trustedContactPhone}</Text>
                </View>
                <Pressable
                  onPress={() => handleCall(trustedContactPhone ?? '')}
                  style={styles.callBtnCalm}>
                  <Phone size={16} color={Colors.textInverse} />
                  <Text style={styles.callBtnText}>Llamar</Text>
                </Pressable>
              </View>
            </RetroCard>
          )}

          <Text style={styles.sectionLabel}>LÍNEAS DE ATENCIÓN GRATUITA</Text>

          {EMERGENCY_HELPLINES.map((item: EmergencyHelpline) => (
            <RetroCard key={item.id} variant="default" padding="md">
              <View style={styles.lineRow}>
                <View style={styles.lineInfo}>
                  <View style={styles.countryRow}>
                    <Text style={styles.country}>{item.country}</Text>
                    <Text style={styles.hours}>{item.hours}</Text>
                  </View>
                  <Text style={styles.lineName}>{item.name}</Text>
                  <Text style={styles.lineNotes}>{item.notes}</Text>
                </View>

                <View style={styles.actionsCol}>
                  <Pressable onPress={() => handleCall(item.phone)} style={styles.callBtn}>
                    <Phone size={14} color={Colors.textInverse} />
                    <Text style={styles.callBtnText}>{item.phone}</Text>
                  </Pressable>
                  {Boolean(item.url) && (
                    <Pressable onPress={() => handleOpenUrl(item.url)} style={styles.webBtn}>
                      <ExternalLink size={12} color={Colors.textSecondary} />
                      <Text style={styles.webBtnText}>Web</Text>
                    </Pressable>
                  )}
                </View>
              </View>
            </RetroCard>
          ))}

          <View style={styles.footerNote}>
            <HeartHandshake size={16} color={Colors.textMuted} />
            <Text style={styles.footerText}>
              Puedes configurar tu contacto de confianza en la pestaña Perfil.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.bgBase },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderSubtle,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  headerTitle: { ...Typography.displaySM, color: Colors.textPrimary },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: Radius.md,
    backgroundColor: Colors.bgSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { padding: Spacing.four, gap: Spacing.three, paddingBottom: Spacing.six },
  introBox: { gap: Spacing.two },
  introTitle: { ...Typography.displaySM, color: Colors.textPrimary },
  introText: { ...Typography.bodySM, color: Colors.textSecondary, lineHeight: 19 },
  sectionLabel: { ...Typography.displayXS, color: Colors.textMuted, marginTop: Spacing.one },
  trustedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  trustedInfo: { flex: 1, gap: 4 },
  lineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  lineInfo: { flex: 1, gap: 4 },
  countryRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  country: { ...Typography.displayXS, color: Colors.accentWarm },
  hours: { ...Typography.bodySM, color: Colors.textMuted, fontSize: 10 },
  lineName: { ...Typography.displaySM, color: Colors.textPrimary, fontSize: 13 },
  lineNotes: { ...Typography.bodySM, color: Colors.textSecondary, fontSize: 11 },
  actionsCol: { alignItems: 'flex-end', gap: 6 },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.accentAlert,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: Radius.sm,
  },
  callBtnCalm: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.accentCalm,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: Radius.sm,
  },
  callBtnText: { ...Typography.displayXS, color: Colors.textInverse, fontSize: 10 },
  webBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  webBtnText: { ...Typography.bodySM, color: Colors.textSecondary, fontSize: 10 },
  footerNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    marginTop: Spacing.two,
  },
  footerText: { ...Typography.bodySM, color: Colors.textMuted, fontSize: 11 },
});
