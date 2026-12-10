// ============================================================
// GROUP 5 – Smart QR Attendance System
// Component: AttendanceCard
// Design: Hallmark Dose (Stamped Register Slip)
// ============================================================

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AttendanceStatus } from '@/components/StatusMessage';
import { Colors, FontFamily, FontSize, Radius, Spacing } from '@/constants/theme';

const STATUS_STYLE: Record<
  AttendanceStatus,
  { color: string; bg: string; border: string; label: string }
> = {
  present: {
    color: Colors.present,
    bg: Colors.presentBg,
    border: Colors.present,
    label: 'Present',
  },
  late: {
    color: Colors.late,
    bg: Colors.lateBg,
    border: Colors.late,
    label: 'Late',
  },
  absent: {
    color: Colors.absent,
    bg: Colors.absentBg,
    border: Colors.absent,
    label: 'Absent',
  },
  invalid: {
    color: Colors.textMuted,
    bg: Colors.creamWhite,
    border: Colors.rule,
    label: 'Invalid',
  },
};

type Props = {
  studentName: string;
  studentId: string;
  course: string;
  section: string;
  status: AttendanceStatus;
  timestamp: string;
  date: string;
  subject?: string;
};

export function AttendanceCard({
  studentName,
  studentId,
  course,
  section,
  status,
  timestamp,
  date,
  subject,
}: Props) {
  const tone = STATUS_STYLE[status] || STATUS_STYLE.invalid;

  return (
    <View style={styles.card}>
      {/* Slip Header: Subject + Confirmation Stamp */}
      <View style={styles.headerRow}>
        <View style={styles.subjectBlock}>
          <Text style={styles.subjectLabel}>Event / Class</Text>
          <Text style={styles.subjectText} numberOfLines={1}>
            {subject || 'CS101'}
          </Text>
        </View>

        <View
          style={[
            styles.stampOuter,
            { borderColor: tone.border, backgroundColor: tone.bg },
            status === 'present' && styles.stampTilted,
          ]}
        >
          <Text style={[styles.stampText, { color: tone.color }]}>{tone.label}</Text>
        </View>
      </View>

      {/* Tear-off dashed register rule */}
      <View style={styles.dashedRule} />

      {/* Student Identity & Section */}
      <View style={styles.metaGrid}>
        <View style={styles.metaPrimary}>
          <Text style={styles.studentName} numberOfLines={1}>
            {studentName}
          </Text>
          <Text style={styles.studentId}>{studentId}</Text>
        </View>

        <View style={styles.courseRow}>
          <Text style={styles.courseText} numberOfLines={1}>
            {course}
          </Text>
          <Text style={styles.sectionText}>{section}</Text>
        </View>
      </View>

      <View style={styles.solidRule} />

      {/* Tabular Time & Date Footer */}
      <View style={styles.footerRow}>
        <Text style={styles.timeText}>{timestamp}</Text>
        <Text style={styles.dateText}>{date}</Text>
      </View>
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
    gap: Spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  subjectBlock: {
    flex: 1,
    gap: 2,
  },
  subjectLabel: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
  subjectText: {
    fontFamily: FontFamily.display,
    fontSize: FontSize.lg,
    color: Colors.textPrimary,
    letterSpacing: -0.3,
  },
  stampOuter: {
    borderWidth: 1.5,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 4,
  },
  stampTilted: {
    transform: [{ rotate: '-2deg' }],
  },
  stampText: {
    fontFamily: FontFamily.monoMedium,
    fontSize: FontSize.xs,
    fontVariant: ['tabular-nums'],
  },
  dashedRule: {
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderColor: Colors.rule,
  },
  metaGrid: {
    gap: Spacing.xs,
  },
  metaPrimary: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  studentName: {
    flex: 1,
    fontFamily: FontFamily.bodyMedium,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
  },
  studentId: {
    fontFamily: FontFamily.mono,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    fontVariant: ['tabular-nums'],
  },
  courseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  courseText: {
    flex: 1,
    fontFamily: FontFamily.body,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  sectionText: {
    fontFamily: FontFamily.mono,
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  solidRule: {
    height: 1,
    backgroundColor: Colors.rule,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  timeText: {
    fontFamily: FontFamily.monoMedium,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  dateText: {
    fontFamily: FontFamily.mono,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    fontVariant: ['tabular-nums'],
  },
});
