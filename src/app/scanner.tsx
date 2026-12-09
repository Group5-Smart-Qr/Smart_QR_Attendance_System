// ============================================================
// GROUP 5 – Smart QR Attendance System
// Role: BALDO — QR Scanner Developer
// Screen: ScannerScreen (scanner.tsx)
// Features: Camera viewfinder, Universal QR format parser, duplicate scan prevention,
//           success modal & duplicate alert modal, AsyncStorage sync
// Design: Hallmark Dose (Green-Black Ink Header + Stamped Confirmation Slip)
// ============================================================

import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Modal,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useDispatch, useSelector } from 'react-redux';

import { QRScanner } from '@/components/QRScanner';
import { Colors, FontFamily, FontSize, Radius, Spacing } from '@/constants/theme';
import {
  clearAttendanceError,
  createAttendanceRequest,
} from '@/store/attendanceSlice';
import { AppDispatch, RootState } from '@/store/store';
import { AttendanceRecord } from '@/types/attendance';

// ── Smart QR Parser ──────────────────────────────────────────
interface ParsedQR {
  subject: string;
  formatType: string;
  details?: string;
  startTime?: string;
  status?: 'present' | 'late';
  raw: string;
}

function parseQRData(raw: string): ParsedQR | null {
  const trimmed = (raw || '').trim();

  if (!trimmed) {
    return null;
  }

  // 1. System Prefix format
  if (
    trimmed.startsWith('SMART-QR-ATTEND|') ||
    trimmed.startsWith('ATTENDANCE|') ||
    trimmed.startsWith('QR-ATTEND|')
  ) {
    const parts = trimmed.split('|');
    const subject = parts[1]?.trim() || 'CS101';
    const extra = parts.slice(2).filter(Boolean).join(', ');
    return {
      subject,
      formatType: 'System QR Code',
      details: extra || undefined,
      raw: trimmed,
    };
  }

  // 2. JSON Format
  if (
    (trimmed.startsWith('{') && trimmed.endsWith('}')) ||
    (trimmed.startsWith('[') && trimmed.endsWith(']'))
  ) {
    try {
      const parsed = JSON.parse(trimmed);
      if (typeof parsed === 'object' && parsed !== null) {
        const candidateSubject =
          parsed.subject ||
          parsed.subjectName ||
          parsed.course ||
          parsed.courseCode ||
          parsed.courseName ||
          parsed.class ||
          parsed.className ||
          parsed.title ||
          parsed.code ||
          parsed.name ||
          parsed.id ||
          'Online QR Class';

        const extraInfo = [
          parsed.section ? `Sec ${parsed.section}` : null,
          parsed.room ? `Room ${parsed.room}` : null,
          parsed.instructor ? `Prof ${parsed.instructor}` : null,
        ]
          .filter(Boolean)
          .join(', ');

        return {
          subject: String(candidateSubject).trim(),
          formatType: 'Online JSON QR',
          details: extraInfo || undefined,
          startTime: typeof parsed.startTime === 'string' ? parsed.startTime.trim() : undefined,
          status:
            parsed.status === 'present' || parsed.status === 'late'
              ? parsed.status
              : undefined,
          raw: trimmed,
        };
      }
    } catch {
      // JSON parse failed, proceed to next parser
    }
  }

  // 3. Web URL QR Code
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('www.')
  ) {
    try {
      const fullUrl = trimmed.startsWith('www.') ? `https://${trimmed}` : trimmed;
      const urlObj = new URL(fullUrl);
      const params = urlObj.searchParams;

      const subjectParam =
        params.get('subject') ||
        params.get('course') ||
        params.get('class') ||
        params.get('code') ||
        params.get('title') ||
        params.get('name');

      if (subjectParam) {
        return {
          subject: decodeURIComponent(subjectParam).trim(),
          formatType: 'Online Web QR',
          details: urlObj.hostname,
          raw: trimmed,
        };
      }
    } catch {
      // URL parse failed, continue
    }
  }

  // 4. Key-Value text
  const kvMatch = trimmed.match(/(?:subject|course|class|title|code)[:=]\s*([^,\n\r|;]+)/i);
  if (kvMatch && kvMatch[1]) {
    return {
      subject: kvMatch[1].trim(),
      formatType: 'Formatted Text QR',
      raw: trimmed,
    };
  }

  return null;
}

function computeStatus(now: Date, parsed: ParsedQR): 'present' | 'late' {
  if (parsed.status) return parsed.status;
  const match = parsed.startTime?.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return 'present';
  const startMinutes = Number(match[1]) * 60 + Number(match[2]);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  return nowMinutes > startMinutes + 15 ? 'late' : 'present';
}

export default function ScannerScreen() {
  const {
    studentName = 'Student',
    studentId = '',
    course = '',
    section = '',
  } = useLocalSearchParams<{
    studentName?: string;
    studentId?: string;
    course?: string;
    section?: string;
  }>();

  const dispatch = useDispatch<AppDispatch>();
  const profile = useSelector((state: RootState) => state.auth.profile);
  const records = useSelector((state: RootState) => state.attendance.records);
  const attendanceLoading = useSelector(
    (state: RootState) => state.attendance.loading
  );
  const attendanceError = useSelector((state: RootState) => state.attendance.error);
  const [scanning, setScanning] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [showDuplicate, setShowDuplicate] = useState(false);

  const [scannedInfo, setScannedInfo] = useState<ParsedQR | null>(null);
  const [existingDuplicate, setExistingDuplicate] = useState<AttendanceRecord | null>(null);
  const pendingScanRef = useRef<{
    studentName: string;
    studentId: string;
    course: string;
    section: string;
    subject: string;
    status: 'present' | 'late';
    date: string;
    time: string;
  } | null>(null);

  const isProcessingRef = useRef(false);
  const displayError = errorMsg || attendanceError || '';

  useEffect(() => {
    if (!pendingScanRef.current || attendanceLoading) return;
    const scanParams = pendingScanRef.current;
    pendingScanRef.current = null;
    isProcessingRef.current = false;

    if (attendanceError) return;

    router.replace({
      pathname: '/attendance-result',
      params: scanParams,
    });
  }, [attendanceLoading, attendanceError]);

  const handleScanned = useCallback(
    (rawCode: string) => {
      if (isProcessingRef.current) return;
      isProcessingRef.current = true;
      setScanning(false);

      const parsed = parseQRData(rawCode);
      if (!parsed) {
        isProcessingRef.current = false;
        router.replace({
          pathname: '/attendance-result',
          params: { status: 'invalid' },
        });
        return;
      }
      setScannedInfo(parsed);

      const activeId = profile?.studentId || String(studentId || '');
      const activeName = profile?.studentName || String(studentName || 'Student');
      const activeCourse =
        profile?.course || String(course || 'BS Information Technology');
      const activeSection = profile?.section || String(section || 'IT-3A');

      const targetStudentId = activeId.trim();
      const currentSubject = parsed.subject.trim().toLowerCase();
      const todayDate = new Date().toLocaleDateString('en-CA', {
        timeZone: 'Asia/Manila',
      });

      const duplicateFound = records.find((rec) => {
        const isSameStudent =
          !targetStudentId ||
          rec.studentId.trim().toLowerCase() === targetStudentId.toLowerCase();
        const isSameSubject =
          rec.subject.trim().toLowerCase() === currentSubject;
        const isSameDate = rec.date === todayDate;

        return isSameStudent && isSameSubject && isSameDate;
      });

      if (duplicateFound) {
        setExistingDuplicate(duplicateFound);
        setShowDuplicate(true);
        setErrorMsg(
          `Duplicate scan: "${parsed.subject}" was already recorded today at ${duplicateFound.time}.`
        );
        isProcessingRef.current = false;
        return;
      }

      const now = new Date();
      const status = computeStatus(now, parsed);
      const dateStr = now.toLocaleDateString('en-PH', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
      const timeStr = now.toLocaleTimeString('en-PH', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      });

      setErrorMsg('');
      dispatch(clearAttendanceError());
      pendingScanRef.current = {
        studentName: activeName,
        studentId: activeId,
        course: activeCourse,
        section: activeSection,
        subject: parsed.subject,
        status,
        date: dateStr,
        time: timeStr,
      };
      dispatch(
        createAttendanceRequest({
          studentName: activeName,
          studentId: activeId,
          course: activeCourse,
          section: activeSection,
          status,
          subject: parsed.subject,
        })
      );
    },
    [profile, studentName, studentId, course, section, records, dispatch]
  );

  function resetScan() {
    isProcessingRef.current = false;
    pendingScanRef.current = null;
    setShowDuplicate(false);
    setExistingDuplicate(null);
    setScannedInfo(null);
    setErrorMsg('');
    dispatch(clearAttendanceError());
    setScanning(true);
  }

  function goToDashboard() {
    router.back();
  }

  function goToHistory() {
    setShowDuplicate(false);
    router.push({
      pathname: '/history',
      params: {
        studentName: String(studentName),
        studentId: String(studentId),
      },
    });
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.darkGreen} />

      {/* Ink Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerBtn}
          onPress={goToDashboard}
          activeOpacity={0.7}
          accessibilityLabel="Back to dashboard"
        >
          <Ionicons name="arrow-back" size={19} color={Colors.white} />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Scan QR code</Text>
          <Text style={styles.headerSubtitle} numberOfLines={1}>
            {String(studentName)} {studentId ? `(${String(studentId)})` : ''}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.headerBtn}
          onPress={goToHistory}
          activeOpacity={0.7}
          accessibilityLabel="View attendance history"
        >
          <Ionicons name="time-outline" size={19} color={Colors.white} />
        </TouchableOpacity>
      </View>

      {/* Viewfinder */}
      <View style={styles.cameraWrapper}>
        <QRScanner onScanned={handleScanned} active={scanning} />
      </View>

      {/* Bottom Morning Paper Panel */}
      <View style={styles.bottomPanel}>
        {displayError ? (
          <View
            style={[
              styles.noticeBox,
              showDuplicate ? styles.warningBox : styles.errorBox,
            ]}
          >
            <Ionicons
              name={showDuplicate ? 'alert-circle-outline' : 'close-circle-outline'}
              size={18}
              color={showDuplicate ? Colors.late : Colors.absent}
            />
            <Text
              style={[
                styles.noticeText,
                { color: showDuplicate ? Colors.late : Colors.absent },
              ]}
            >
              {displayError}
            </Text>
          </View>
        ) : (
          <View style={styles.hintBox}>
            <Ionicons name="qr-code-outline" size={18} color={Colors.leafGreen} />
            <Text style={styles.hintText}>
              Align any classroom or generated attendance QR code inside the frame.
            </Text>
          </View>
        )}

        {!scanning && (
          <TouchableOpacity
            style={styles.rescanButton}
            onPress={resetScan}
            activeOpacity={0.85}
          >
            <Ionicons name="refresh-outline" size={18} color={Colors.textPrimary} />
            <Text style={styles.rescanText}>Scan again</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Duplicate Scan Modal */}
      <Modal visible={showDuplicate} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.slipTop}>
              <View style={styles.slipTitleCol}>
                <Text style={styles.duplicateHeading}>Already logged today</Text>
                <Text style={styles.modalSubject} numberOfLines={2}>
                  {scannedInfo?.subject || 'Class'}
                </Text>
              </View>

              <View style={styles.duplicateStamp}>
                <Text style={styles.duplicateStampText}>Duplicate</Text>
              </View>
            </View>

            <View style={styles.dashedRule} />

            <View style={styles.slipRows}>
              <View style={styles.slipRow}>
                <Text style={styles.slipKey}>Date logged</Text>
                <Text style={styles.slipValMono}>
                  {existingDuplicate?.date || 'Today'}
                </Text>
              </View>
              <View style={styles.slipRow}>
                <Text style={styles.slipKey}>Time logged</Text>
                <Text style={styles.slipValMono}>
                  {existingDuplicate?.time || 'Earlier'}
                </Text>
              </View>
              <View style={styles.slipRow}>
                <Text style={styles.slipKey}>Status</Text>
                <Text style={[styles.slipValMono, { color: Colors.present }]}>
                  {existingDuplicate?.status
                    ? existingDuplicate.status.charAt(0).toUpperCase() +
                      existingDuplicate.status.slice(1)
                    : 'Present'}
                </Text>
              </View>
            </View>

            <Text style={styles.duplicateNotice}>
              Only one attendance record per subject is allowed each day.
            </Text>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.scanAnotherBtn}
                onPress={resetScan}
                activeOpacity={0.85}
              >
                <Ionicons name="scan-outline" size={18} color={Colors.white} />
                <Text style={styles.scanAnotherText}>Scan another code</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.viewHistoryBtn}
                onPress={goToHistory}
                activeOpacity={0.85}
              >
                <Text style={styles.viewHistoryBtnText}>View attendance history</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.dashboardBtn}
                onPress={goToDashboard}
                activeOpacity={0.75}
              >
                <Text style={styles.dashboardBtnText}>Back to dashboard</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.darkGreen,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.darkGreen,
    gap: Spacing.md,
  },
  headerBtn: {
    width: 38,
    height: 38,
    borderRadius: Radius.md,
    backgroundColor: 'rgba(253, 252, 249, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontFamily: FontFamily.display,
    fontSize: FontSize.md,
    color: Colors.white,
    letterSpacing: -0.2,
  },
  headerSubtitle: {
    fontFamily: FontFamily.mono,
    fontSize: FontSize.xs,
    color: Colors.mintSoft,
    marginTop: 1,
  },
  cameraWrapper: {
    flex: 1,
  },
  bottomPanel: {
    backgroundColor: Colors.beige,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
    gap: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.rule,
  },
  hintBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.creamWhite,
    padding: Spacing.md,
    borderRadius: Radius.md,
  },
  hintText: {
    flex: 1,
    fontFamily: FontFamily.body,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  errorBox: {
    backgroundColor: Colors.absentBg,
    borderColor: Colors.absent,
  },
  warningBox: {
    backgroundColor: Colors.lateBg,
    borderColor: Colors.late,
  },
  noticeText: {
    flex: 1,
    fontFamily: FontFamily.bodyMedium,
    fontSize: FontSize.sm,
    lineHeight: 20,
  },
  rescanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    height: 48,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.rule,
    backgroundColor: Colors.white,
  },
  rescanText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
  },

  // Modals (Dose Register Slip)
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  modalCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.rule,
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  slipTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  slipTitleCol: {
    flex: 1,
    gap: 2,
  },
  modalEyebrow: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: FontSize.xs,
    color: Colors.leafGreen,
  },
  duplicateHeading: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: FontSize.xs,
    color: Colors.late,
  },
  modalSubject: {
    fontFamily: FontFamily.display,
    fontSize: FontSize.xl,
    color: Colors.textPrimary,
    letterSpacing: -0.4,
  },
  presentStamp: {
    borderWidth: 1.5,
    borderColor: Colors.present,
    backgroundColor: Colors.presentBg,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 4,
    transform: [{ rotate: '-2deg' }],
  },
  presentStampText: {
    fontFamily: FontFamily.monoMedium,
    fontSize: FontSize.xs,
    color: Colors.present,
  },
  duplicateStamp: {
    borderWidth: 1.5,
    borderColor: Colors.late,
    backgroundColor: Colors.lateBg,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 4,
  },
  duplicateStampText: {
    fontFamily: FontFamily.monoMedium,
    fontSize: FontSize.xs,
    color: Colors.late,
  },
  dashedRule: {
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderColor: Colors.rule,
  },
  slipRows: {
    gap: Spacing.sm,
  },
  slipRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  slipKey: {
    fontFamily: FontFamily.body,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
  slipVal: {
    flex: 1,
    textAlign: 'right',
    fontFamily: FontFamily.bodyMedium,
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
  },
  slipValMono: {
    textAlign: 'right',
    fontFamily: FontFamily.monoMedium,
    fontSize: FontSize.xs,
    color: Colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  duplicateNotice: {
    fontFamily: FontFamily.body,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    lineHeight: 18,
  },
  modalActions: {
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  scanAnotherBtn: {
    width: '100%',
    height: 50,
    borderRadius: Radius.md,
    backgroundColor: Colors.leafGreen,
    borderWidth: 1,
    borderColor: Colors.midGreen,
    borderBottomWidth: 3,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  scanAnotherText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: FontSize.md,
    color: Colors.white,
  },
  viewHistoryBtn: {
    width: '100%',
    height: 46,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.rule,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewHistoryBtnText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
  },
  dashboardBtn: {
    width: '100%',
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dashboardBtnText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: FontSize.sm,
    color: Colors.textMuted,
  },
});
