// ============================================================
// GROUP 5 – Smart QR Attendance System
// Screen: DashboardScreen (dashboard.tsx)
// Design: Hallmark Dose (Warm Morning Paper + Ink Clock Band + Ledger Stats)
// ============================================================

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Modal,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useDispatch, useSelector } from 'react-redux';

import { ScanButton } from '@/components/ScanButton';
import { StudentCard } from '@/components/StudentCard';
import { Colors, FontFamily, FontSize, Radius, Spacing } from '@/constants/theme';
import { fetchAttendanceRequest } from '@/store/attendanceSlice';
import { clearAuthError, logoutRequest, updateProfileRequest } from '@/store/authSlice';
import { AppDispatch, RootState } from '@/store/store';

export default function DashboardScreen() {
  const params = useLocalSearchParams<{
    studentName?: string;
    studentId?: string;
  }>();

  const dispatch = useDispatch<AppDispatch>();
  const profile = useSelector((state: RootState) => state.auth.profile);
  const authLoading = useSelector((state: RootState) => state.auth.loading);
  const authError = useSelector((state: RootState) => state.auth.error);
  const stats = useSelector((state: RootState) => state.attendance.stats);

  const studentId = profile?.email || profile?.studentId || params.studentId || '';
  const currentName = profile?.studentName || params.studentName || 'User';
  const currentCourse = profile?.course || '';
  const currentSection = profile?.section || '';

  const [showEditModal, setShowEditModal] = useState(false);
  const [editName, setEditName] = useState(currentName);

  const [eventName, setEventName] = useState('CS101');
  const [eventStartTime, setEventStartTime] = useState('');
  const [eventPeriod, setEventPeriod] = useState<'AM' | 'PM'>('AM');
  const sessionKey = `active_session_${profile?.id || 'default'}`;

  useEffect(() => {
    AsyncStorage.getItem(sessionKey)
      .then((raw) => {
        if (!raw) return;
        const saved = JSON.parse(raw);
        if (typeof saved.eventName === 'string') setEventName(saved.eventName);
        if (typeof saved.eventStartTime === 'string') setEventStartTime(saved.eventStartTime);
        if (saved.eventPeriod === 'AM' || saved.eventPeriod === 'PM') {
          setEventPeriod(saved.eventPeriod);
        }
      })
      .catch(() => {});
  }, [sessionKey]);

  function persistSession(next: {
    eventName?: string;
    eventStartTime?: string;
    eventPeriod?: 'AM' | 'PM';
  }) {
    const payload = {
      eventName: next.eventName ?? eventName,
      eventStartTime: next.eventStartTime ?? eventStartTime,
      eventPeriod: next.eventPeriod ?? eventPeriod,
    };
    AsyncStorage.setItem(sessionKey, JSON.stringify(payload)).catch(() => {});
  }

  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const loggingOut = useRef(false);

  useEffect(() => {
    if (!loggingOut.current || authLoading) return;
    loggingOut.current = false;
    if (!profile) {
      router.replace('/');
    }
  }, [authLoading, profile]);

  useEffect(() => {
    if (profile?.studentId) {
      dispatch(fetchAttendanceRequest());
    }
  }, [profile?.studentId, dispatch]);

  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedTime = currentTime.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  const formattedDate = currentTime.toLocaleDateString([], {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  function handleOpenEditProfile() {
    setEditName(currentName);
    setShowEditModal(true);
  }

  function handleSaveProfile() {
    if (!editName.trim()) {
      Alert.alert('Validation', 'Please enter a valid name.');
      return;
    }
    dispatch(
      updateProfileRequest({
        studentName: editName.trim(),
      })
    );
    setShowEditModal(false);
  }

  function handleLogoutPress() {
    setShowLogoutModal(true);
  }

  function confirmLogout() {
    setShowLogoutModal(false);
    loggingOut.current = true;
    dispatch(logoutRequest());
  }

  function handleScanPress() {
    const trimmedTime = eventStartTime.trim();
    if (trimmedTime && !/^(0?[1-9]|1[0-2]):[0-5]\d$/.test(trimmedTime)) {
      Alert.alert('Invalid Start Time', 'Enter 12-hour time as HH:MM (e.g. 08:00 or 01:30), or leave blank.');
      return;
    }
    const formattedStart = trimmedTime ? `${trimmedTime} ${eventPeriod}` : '';
    router.push({
      pathname: '/scanner',
      params: {
        studentName: currentName,
        studentId,
        course: currentCourse,
        section: currentSection,
        eventName: eventName.trim() || 'CS101',
        startTime: formattedStart,
      },
    });
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.beige} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Bar */}
        <View style={styles.topBar}>
          <View style={styles.topBarTitleCol}>
            <Text style={styles.greeting} numberOfLines={1}>
              Attendance register
            </Text>
            <Text style={styles.headerSubtitle}>Group 5, CS101</Text>
          </View>

          <View style={styles.topBarActions}>
            <TouchableOpacity
              style={styles.actionIconButton}
              onPress={() =>
                router.push({
                  pathname: '/history',
                  params: { studentName: currentName, studentId },
                })
              }
              activeOpacity={0.7}
              accessibilityLabel="View attendance history"
            >
              <Ionicons name="time-outline" size={19} color={Colors.textPrimary} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionIconButton}
              onPress={handleLogoutPress}
              activeOpacity={0.7}
              accessibilityLabel="Log out"
            >
              <Ionicons name="log-out-outline" size={19} color={Colors.textPrimary} />
            </TouchableOpacity>
          </View>
        </View>

        {authError ? (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle-outline" size={16} color={Colors.absent} />
            <Text style={styles.errorText}>{authError}</Text>
            <TouchableOpacity
              onPress={() => dispatch(clearAuthError())}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityLabel="Dismiss error"
            >
              <Ionicons name="close" size={16} color={Colors.absent} />
            </TouchableOpacity>
          </View>
        ) : null}

        {/* Dose Ink Band: Live Clock */}
        <View style={styles.clockBand}>
          <View style={styles.clockTextContainer}>
            <Text style={styles.liveTimeText}>{formattedTime}</Text>
            <Text style={styles.liveDateText}>{formattedDate}</Text>
          </View>
          <View style={styles.clockTag}>
            <Ionicons name="time-outline" size={15} color={Colors.mintSoft} />
            <Text style={styles.clockTagText}>Local</Text>
          </View>
        </View>

        {/* Active Session / Event Setup */}
        <View style={styles.sessionCard}>
          <View style={styles.sessionRow}>
            <View style={styles.sessionEventCol}>
              <Text style={styles.sessionLabel}>Active event / class</Text>
              <TextInput
                style={styles.sessionInput}
                value={eventName}
                onChangeText={(v) => {
                  setEventName(v);
                  persistSession({ eventName: v });
                }}
                placeholder="e.g. CS101, BSIT Assembly"
                placeholderTextColor={Colors.textMuted}
              />
            </View>

            <View style={styles.sessionTimeCol}>
              <Text style={styles.sessionLabel}>Start time</Text>
              <View style={styles.timeInputRow}>
                <TextInput
                  style={[styles.sessionInput, styles.sessionInputMono, { flex: 1 }]}
                  value={eventStartTime}
                  onChangeText={(v) => {
                    setEventStartTime(v);
                    persistSession({ eventStartTime: v });
                  }}
                  placeholder="08:00"
                  placeholderTextColor={Colors.textMuted}
                  keyboardType="numbers-and-punctuation"
                  maxLength={5}
                />
                <TouchableOpacity
                  style={styles.periodBtn}
                  onPress={() => {
                    const next = eventPeriod === 'AM' ? 'PM' : 'AM';
                    setEventPeriod(next);
                    persistSession({ eventPeriod: next });
                  }}
                  activeOpacity={0.8}
                  accessibilityLabel="Toggle AM or PM"
                >
                  <Text style={styles.periodBtnText}>{eventPeriod}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
          <Text style={styles.sessionHint}>
            Optional start time sets a 15-minute Late cutoff for scanned IDs.
          </Text>
        </View>

        {/* Primary Action: Scan QR */}
        <ScanButton onPress={handleScanPress} />

        {/* Account Profile Sheet */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Account</Text>
          <TouchableOpacity
            onPress={handleOpenEditProfile}
            style={styles.textAction}
            activeOpacity={0.7}
          >
            <Text style={styles.textActionLabel}>Edit profile</Text>
          </TouchableOpacity>
        </View>

        <StudentCard
          studentName={currentName}
          studentId={studentId}
          course={currentCourse}
          section={currentSection}
          onEdit={handleOpenEditProfile}
        />

        {/* Attendance Overview Ledger (Hairline-separated, Tabular numerals) */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Attendance summary</Text>
          <TouchableOpacity
            onPress={() =>
              router.push({
                pathname: '/history',
                params: { studentName: currentName, studentId },
              })
            }
            style={styles.textAction}
            activeOpacity={0.7}
          >
            <Text style={styles.textActionLabel}>View history</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.statsLedger}>
          <View style={styles.statCell}>
            <Text style={[styles.statValue, { color: Colors.present }]}>
              {stats.present}
            </Text>
            <Text style={styles.statLabel}>Present</Text>
          </View>

          <View style={styles.vertDivider} />

          <View style={styles.statCell}>
            <Text style={[styles.statValue, { color: Colors.late }]}>
              {stats.late}
            </Text>
            <Text style={styles.statLabel}>Late</Text>
          </View>

          <View style={styles.vertDivider} />

          <View style={styles.statCell}>
            <Text style={styles.statValue}>{stats.rate}</Text>
            <Text style={styles.statLabel}>Rate</Text>
          </View>
        </View>

        {/* History Well */}
        <TouchableOpacity
          style={styles.historyWell}
          onPress={() =>
            router.push({
              pathname: '/history',
              params: { studentName: currentName, studentId },
            })
          }
          activeOpacity={0.8}
        >
          <View style={styles.historyIconBox}>
            <Ionicons name="receipt-outline" size={20} color={Colors.leafGreen} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={styles.historyBtnTitle}>Attendance logs</Text>
            <Text style={styles.historyBtnSubtitle}>
              Review recorded sessions and timestamps
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
        </TouchableOpacity>

        {/* Quiet Cut-off Rule */}
        <View style={styles.noticeRow}>
          <Ionicons name="information-circle-outline" size={16} color={Colors.textMuted} />
          <Text style={styles.noticeText}>
            Attendance cut-off is 15 minutes after session start.
          </Text>
        </View>
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal
        visible={showEditModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowEditModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalTitle}>Edit profile</Text>
              <Text style={styles.modalIdHint} numberOfLines={1}>{studentId}</Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Full name</Text>
              <TextInput
                style={styles.textInput}
                value={editName}
                onChangeText={setEditName}
                placeholder="Enter your full name"
                placeholderTextColor={Colors.textMuted}
              />
            </View>

            <View style={styles.modalButtonRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setShowEditModal(false)}
                activeOpacity={0.75}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalSaveBtn}
                onPress={handleSaveProfile}
                activeOpacity={0.85}
              >
                <Text style={styles.modalSaveText}>Save changes</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Logout Confirmation Modal */}
      <Modal
        visible={showLogoutModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowLogoutModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.logoutHeader}>
              <View style={styles.modalIconBox}>
                <Ionicons name="log-out-outline" size={24} color={Colors.absent} />
              </View>
              <Text style={styles.modalTitle}>End session</Text>
              <Text style={styles.modalSubtitle}>
                Return to the welcome screen? Your saved attendance records remain stored.
              </Text>
            </View>

            <View style={styles.modalButtonRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setShowLogoutModal(false)}
                activeOpacity={0.75}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalConfirmBtn}
                onPress={confirmLogout}
                activeOpacity={0.85}
              >
                <Text style={styles.modalConfirmText}>Log out</Text>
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
    backgroundColor: Colors.beige,
  },
  scrollContent: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.lg,
  },

  // Top Bar
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  topBarTitleCol: {
    flex: 1,
    minWidth: 0,
  },
  topBarActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flexShrink: 0,
  },
  greeting: {
    fontFamily: FontFamily.display,
    fontSize: FontSize.xl,
    color: Colors.textPrimary,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontFamily: FontFamily.body,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    marginTop: 2,
  },
  actionIconButton: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.rule,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Dose Ink Band Clock
  clockBand: {
    backgroundColor: Colors.darkGreen,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  clockTextContainer: {
    flex: 1,
    gap: 2,
  },
  liveTimeText: {
    fontFamily: FontFamily.monoMedium,
    fontSize: FontSize.xl,
    color: Colors.white,
    fontVariant: ['tabular-nums'],
  },
  liveDateText: {
    fontFamily: FontFamily.body,
    fontSize: FontSize.xs,
    color: Colors.mintSoft,
  },
  clockTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderColor: 'rgba(198, 232, 216, 0.25)',
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
  },
  clockTagText: {
    fontFamily: FontFamily.mono,
    fontSize: FontSize.xs,
    color: Colors.mintSoft,
  },

  // Active Event / Session Card
  sessionCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.rule,
    padding: Spacing.md,
    gap: Spacing.xs,
  },
  sessionRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  sessionEventCol: {
    flex: 1.5,
    gap: 4,
  },
  sessionTimeCol: {
    flex: 1,
    gap: 4,
  },
  sessionLabel: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
  sessionInput: {
    backgroundColor: Colors.beige,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.rule,
    paddingHorizontal: Spacing.sm + 2,
    height: 42,
    fontFamily: FontFamily.bodyMedium,
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
  },
  sessionInputMono: {
    fontFamily: FontFamily.mono,
    fontVariant: ['tabular-nums'],
    textAlign: 'center',
  },
  timeInputRow: {
    flexDirection: 'row',
    gap: 6,
  },
  periodBtn: {
    width: 44,
    height: 42,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.leafGreen,
    backgroundColor: Colors.mintSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  periodBtnText: {
    fontFamily: FontFamily.monoMedium,
    fontSize: FontSize.xs,
    color: Colors.textPrimary,
  },
  sessionHint: {
    fontFamily: FontFamily.body,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },

  // Section Headers
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: -Spacing.sm,
  },
  sectionTitle: {
    fontFamily: FontFamily.display,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    letterSpacing: -0.2,
  },
  textAction: {
    paddingVertical: 4,
  },
  textActionLabel: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: FontSize.xs,
    color: Colors.leafGreen,
  },

  // Stats Ledger (one sheet, hairline vertical dividers)
  statsLedger: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.rule,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  statCell: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statValue: {
    fontFamily: FontFamily.monoMedium,
    fontSize: FontSize.xl,
    color: Colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  statLabel: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
  vertDivider: {
    width: 1,
    height: 36,
    backgroundColor: Colors.rule,
  },

  // History Tinted Well (no border)
  historyWell: {
    backgroundColor: Colors.creamWhite,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  historyIconBox: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyBtnTitle: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
  },
  historyBtnSubtitle: {
    fontFamily: FontFamily.body,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },

  // Quiet Notice
  noticeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingTop: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: Colors.rule,
  },
  noticeText: {
    fontFamily: FontFamily.body,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    flex: 1,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.absentBg,
    borderWidth: 1,
    borderColor: Colors.absent,
    padding: Spacing.md,
    borderRadius: Radius.md,
  },
  errorText: {
    fontFamily: FontFamily.body,
    fontSize: FontSize.sm,
    color: Colors.absent,
    flex: 1,
  },

  // Modals
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  modalCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.rule,
    padding: Spacing.xl,
    width: '100%',
    maxWidth: 380,
    gap: Spacing.md,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.rule,
  },
  modalTitle: {
    fontFamily: FontFamily.display,
    fontSize: FontSize.lg,
    color: Colors.textPrimary,
    letterSpacing: -0.3,
  },
  modalIdHint: {
    fontFamily: FontFamily.mono,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    fontVariant: ['tabular-nums'],
  },
  logoutHeader: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  modalIconBox: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    backgroundColor: Colors.absentBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  modalSubtitle: {
    fontFamily: FontFamily.body,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  inputGroup: {
    width: '100%',
    gap: Spacing.xs,
  },
  inputLabel: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
  textInput: {
    backgroundColor: Colors.beige,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    height: 48,
    fontFamily: FontFamily.body,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    borderWidth: 1,
    borderColor: Colors.rule,
  },
  modalButtonRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    width: '100%',
    marginTop: Spacing.xs,
  },
  modalCancelBtn: {
    flex: 1,
    height: 48,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.rule,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
  },
  modalCancelText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  modalSaveBtn: {
    flex: 1.2,
    height: 48,
    borderRadius: Radius.md,
    backgroundColor: Colors.leafGreen,
    borderWidth: 1,
    borderColor: Colors.midGreen,
    borderBottomWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalSaveText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: FontSize.sm,
    color: Colors.white,
  },
  modalConfirmBtn: {
    flex: 1,
    height: 48,
    borderRadius: Radius.md,
    backgroundColor: Colors.absent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalConfirmText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: FontSize.sm,
    color: Colors.white,
  },
});
