// ============================================================
// GROUP 5 – Smart QR Attendance System
// Component: StudentCard.tsx
// Props: studentName, studentId, course, section, onEdit
// Design: Hallmark Dose (Warm Morning Paper + Green-Black Ink)
// ============================================================

import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Colors, FontFamily, FontSize, Radius, Spacing } from '@/constants/theme';

export interface StudentCardProps {
  studentName?: string;
  studentId?: string;
  course?: string;
  section?: string;
  onEdit?: () => void;
}

export function StudentCard({
  studentName = 'User',
  studentId = '',
  course = '',
  section = '',
  onEdit,
}: StudentCardProps) {
  const initials = (studentName || 'ST')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join('');

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials || 'ST'}</Text>
        </View>

        <View style={styles.nameContainer}>
          <View style={styles.nameRow}>
            <Text style={styles.studentName} numberOfLines={1}>
              {studentName}
            </Text>
            {onEdit && (
              <TouchableOpacity
                style={styles.editIconButton}
                onPress={onEdit}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                accessibilityLabel="Edit profile"
              >
                <Ionicons name="pencil" size={14} color={Colors.leafGreen} />
              </TouchableOpacity>
            )}
          </View>
          <Text style={styles.studentId} numberOfLines={1}>
            {studentId}
          </Text>
        </View>

        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>Active</Text>
        </View>
      </View>

      {(course || section) ? (
        <>
          <View style={styles.divider} />

          <View style={styles.detailsRow}>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Course</Text>
              <Text style={styles.detailValue} numberOfLines={1}>
                {course || '—'}
              </Text>
            </View>

            <View style={styles.sectionBlock}>
              <Text style={styles.detailLabel}>Section</Text>
              <Text style={styles.sectionValue}>{section || '—'}</Text>
            </View>
          </View>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.rule,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: Colors.creamWhite,
    borderWidth: 1,
    borderColor: Colors.rule,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: Colors.textPrimary,
    fontFamily: FontFamily.display,
    fontSize: FontSize.sm,
    fontVariant: ['tabular-nums'],
  },
  nameContainer: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  studentName: {
    fontFamily: FontFamily.display,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    letterSpacing: -0.3,
    flexShrink: 1,
  },
  editIconButton: {
    width: 28,
    height: 28,
    borderRadius: Radius.sm,
    backgroundColor: Colors.creamWhite,
    alignItems: 'center',
    justifyContent: 'center',
  },
  studentId: {
    fontFamily: FontFamily.mono,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    fontVariant: ['tabular-nums'],
  },
  statusBadge: {
    backgroundColor: Colors.presentBg,
    borderWidth: 1,
    borderColor: Colors.mintSoft,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.sm,
  },
  statusText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: FontSize.xs,
    color: Colors.present,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.rule,
    marginVertical: Spacing.md,
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  detailItem: {
    flex: 1,
    gap: 2,
  },
  detailLabel: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
  detailValue: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
  },
  sectionBlock: {
    alignItems: 'flex-end',
    gap: 2,
  },
  sectionValue: {
    fontFamily: FontFamily.monoMedium,
    fontSize: FontSize.sm,
    color: Colors.leafGreen,
    fontVariant: ['tabular-nums'],
  },
});
