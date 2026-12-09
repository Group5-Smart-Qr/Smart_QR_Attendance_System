// ============================================================
// GROUP 5 – Smart QR Attendance System
// Screen: Attendance Result Screen (attendance-result.tsx)
// Design: Hallmark Dose (Warm Paper + Stamped Register Slip)
// ============================================================

import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo } from 'react';
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AttendanceCard } from '@/components/AttendanceCard';
import { AttendanceStatus, StatusMessage } from '@/components/StatusMessage';
import { Colors, FontFamily, FontSize, Radius, Spacing } from '@/constants/theme';

function validateStatus(raw: string | string[] | undefined): AttendanceStatus {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (value === 'present' || value === 'late' || value === 'absent' || value === 'invalid') {
    return value;
  }
  return 'invalid';
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-PH', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

function formatDate(date: Date): string {
  return date.toLocaleDateString('en-PH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

const STATUS_BG: Record<AttendanceStatus, string> = {
  present: '#F4F8F5',
  late: '#FAF7EF',
  absent: '#FAF3F2',
  invalid: Colors.beige,
};

export default function AttendanceResultScreen() {
  const params = useLocalSearchParams<{
    studentName?: string;
    studentId?: string;
    course?: string;
    section?: string;
    subject?: string;
    status?: string;
    time?: string;
    timestamp?: string;
    date?: string;
  }>();

  const status = useMemo(() => validateStatus(params.status), [params.status]);

  const scannedAt = useMemo(() => new Date(), []);
  const defaultTime = formatTime(scannedAt);
  const defaultDate = formatDate(scannedAt);

  const timestamp = params.timestamp || params.time || defaultTime;
  const date = params.date || defaultDate;

  const bgColor = STATUS_BG[status];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bgColor }]}>
      <StatusBar barStyle="dark-content" backgroundColor={bgColor} />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Bar */}
        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
            activeOpacity={0.7}
            accessibilityLabel="Go back"
          >
            <Ionicons name="arrow-back" size={20} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.topLabel}>Session slip</Text>
        </View>

        <Text style={styles.pageTitle}>Attendance result</Text>

        <StatusMessage status={status} />

        <AttendanceCard
          studentName={params.studentName || 'Student'}
          studentId={params.studentId || '—'}
          course={params.course || '—'}
          section={params.section || '—'}
          subject={params.subject || '—'}
          status={status}
          timestamp={timestamp}
          date={date}
        />

        <TouchableOpacity
          style={styles.doneBtn}
          onPress={() =>
            router.replace({
              pathname: '/dashboard',
              params: {
                studentName: params.studentName,
                studentId: params.studentId,
                course: params.course,
                section: params.section,
              },
            })
          }
          activeOpacity={0.85}
        >
          <Ionicons name="home-outline" size={19} color={Colors.white} />
          <Text style={styles.doneBtnText}>Back to dashboard</Text>
        </TouchableOpacity>

        <Text style={styles.footer}>Group 5, Smart QR Attendance System</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxxl,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.rule,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topLabel: {
    fontFamily: FontFamily.mono,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
  pageTitle: {
    fontFamily: FontFamily.display,
    fontSize: FontSize.xxl,
    color: Colors.textPrimary,
    letterSpacing: -0.6,
    marginBottom: Spacing.xl,
  },
  doneBtn: {
    backgroundColor: Colors.leafGreen,
    height: 52,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.midGreen,
    borderBottomWidth: 3,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.xl,
  },
  doneBtnText: {
    fontFamily: FontFamily.bodyMedium,
    color: Colors.white,
    fontSize: FontSize.md,
  },
  footer: {
    fontFamily: FontFamily.body,
    textAlign: 'center',
    marginTop: Spacing.xl,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
});
