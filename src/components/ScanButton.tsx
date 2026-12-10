// ============================================================
// GROUP 5 – Smart QR Attendance System
// Role: BALDO — QR Scanner Developer
// Component: ScanButton.tsx
// Props: onPress, title, subtitle, disabled
// Design: Hallmark Dose (Moulded Green Control)
// ============================================================

import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Colors, FontFamily, FontSize, Radius, Spacing } from '@/constants/theme';

export interface ScanButtonProps {
  onPress: () => void;
  title?: string;
  subtitle?: string;
  disabled?: boolean;
}

export function ScanButton({
  onPress,
  title = 'Scan attendance QR',
  subtitle = 'Scan a student or person ID QR code',
  disabled = false,
}: ScanButtonProps) {
  return (
    <TouchableOpacity
      style={[styles.container, disabled && styles.disabled]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.85}
      accessibilityRole="button"
    >
      <View style={styles.iconBox}>
        <Ionicons name="qr-code-outline" size={24} color={Colors.white} />
      </View>

      <View style={styles.textContainer}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>

      <Ionicons name="chevron-forward" size={20} color={Colors.white} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.leafGreen,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.midGreen,
    borderBottomWidth: 3,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  disabled: {
    opacity: 0.55,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: Radius.sm,
    backgroundColor: Colors.midGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontFamily: FontFamily.display,
    fontSize: FontSize.md,
    color: Colors.white,
    letterSpacing: -0.2,
  },
  subtitle: {
    fontFamily: FontFamily.body,
    fontSize: FontSize.xs,
    color: Colors.mintSoft,
  },
});
