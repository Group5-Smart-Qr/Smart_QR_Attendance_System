// ============================================================
// GROUP 5 – Smart QR Attendance System
// Component: StatusMessage
// Design: Hallmark Dose (Calm Arrival + Tabular Stamp Mark)
// ============================================================

import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';

import { Colors, FontFamily, FontSize, Radius, Spacing } from '@/constants/theme';

export type AttendanceStatus = 'present' | 'late' | 'absent' | 'invalid';

const STATUS_CONFIG: Record<
  AttendanceStatus,
  { icon: keyof typeof Ionicons.glyphMap; color: string; bg: string; label: string; sub: string }
> = {
  present: {
    icon: 'checkmark-circle-outline',
    color: Colors.present,
    bg: Colors.presentBg,
    label: 'Attendance marked',
    sub: 'Your session check-in has been recorded.',
  },
  late: {
    icon: 'time-outline',
    color: Colors.late,
    bg: Colors.lateBg,
    label: 'Marked as late',
    sub: 'Recorded after the 15-minute session window.',
  },
  absent: {
    icon: 'close-circle-outline',
    color: Colors.absent,
    bg: Colors.absentBg,
    label: 'Marked as absent',
    sub: 'No scan was recorded before session close.',
  },
  invalid: {
    icon: 'alert-circle-outline',
    color: Colors.textMuted,
    bg: Colors.creamWhite,
    label: 'Unrecognized QR code',
    sub: 'This code could not be verified. Scan again.',
  },
};

type Props = {
  status: AttendanceStatus;
};

export function StatusMessage({ status }: Props) {
  const [translateY] = useState(() => new Animated.Value(8));
  const [fadeAnim] = useState(() => new Animated.Value(0.85));

  const config = STATUS_CONFIG[status] || STATUS_CONFIG.invalid;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: 0,
        duration: 240,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 220,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, translateY]);

  return (
    <Animated.View
      style={[styles.container, { opacity: fadeAnim, transform: [{ translateY }] }]}
    >
      <View
        style={[
          styles.iconBadge,
          { backgroundColor: config.bg, borderColor: config.color },
        ]}
      >
        <Ionicons name={config.icon} size={36} color={config.color} />
      </View>

      <Text style={styles.label}>{config.label}</Text>
      <Text style={styles.sub}>{config.sub}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.xl,
  },
  iconBadge: {
    width: 68,
    height: 68,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  label: {
    fontFamily: FontFamily.display,
    fontSize: FontSize.xxl,
    color: Colors.textPrimary,
    textAlign: 'center',
    letterSpacing: -0.4,
  },
  sub: {
    fontFamily: FontFamily.body,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: Spacing.md,
  },
});
