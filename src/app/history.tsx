// ============================================================
// GROUP 5 – Smart QR Attendance System
// Screen: Attendance History (history.tsx)
// Design: Hallmark Dose (Ledger Overview + Moulded Filter Keys + Stamped Slips)
// Role: ZINOEL & JANINE — History & CRUD Feature Screen
// Features: List records, Filter by status, Add/Edit/Delete/Clear via Redux + Supabase
// ============================================================

import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';

import { AttendanceCard } from '@/components/AttendanceCard';
import { Colors, FontFamily, FontSize, Radius, Spacing } from '@/constants/theme';
import {
  clearAttendanceError,
  clearAttendanceRequest,
  createAttendanceRequest,
  deleteAttendanceRequest,
  fetchAttendanceRequest,
  updateAttendanceRequest,
} from '@/store/attendanceSlice';
import { AppDispatch, RootState } from '@/store/store';
import { AttendanceRecord, AttendanceStatus } from '@/types/attendance';

type FilterType = 'all' | AttendanceStatus;

const STATUS_OPTIONS: AttendanceStatus[] = ['present', 'late', 'absent'];

const STATUS_COLOR: Record<AttendanceStatus, string> = {
  present: Colors.present,
  late: Colors.late,
  absent: Colors.absent,
};

export default function HistoryScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const { records, stats, loading, error } = useSelector(
    (state: RootState) => state.attendance
  );
  const profile = useSelector((state: RootState) => state.auth.profile);

  const { studentName, studentId, course, section } = useLocalSearchParams<{
    studentName?: string;
    studentId?: string;
    course?: string;
    section?: string;
  }>();

  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState<AttendanceRecord | null>(null);
  const [subjectInput, setSubjectInput] = useState('');
  const [studentNameInput, setStudentNameInput] = useState('');
  const [studentIdInput, setStudentIdInput] = useState('');
  const [statusInput, setStatusInput] = useState<AttendanceStatus>('present');
  const [confirmAction, setConfirmAction] = useState<
    { type: 'delete'; record: AttendanceRecord } | { type: 'clear' } | null
  >(null);

  useEffect(() => {
    dispatch(fetchAttendanceRequest());
  }, [dispatch]);

  const filteredRecords = useMemo(() => {
    if (activeFilter === 'all') return records;
    return records.filter((item) => item.status === activeFilter);
  }, [records, activeFilter]);

  function openAddModal() {
    dispatch(clearAttendanceError());
    setEditingRecord(null);
    setSubjectInput('');
    setStudentNameInput('');
    setStudentIdInput('');
    setStatusInput('present');
    setModalVisible(true);
  }

  function openEditModal(record: AttendanceRecord) {
    dispatch(clearAttendanceError());
    setEditingRecord(record);
    setSubjectInput(record.subject);
    setStatusInput(record.status);
    setModalVisible(true);
  }

  function handleSaveRecord() {
    const trimmedSubject = subjectInput.trim();
    if (!trimmedSubject) {
      Alert.alert('Validation', 'Please enter a subject code or name.');
      return;
    }

    if (editingRecord) {
      dispatch(
        updateAttendanceRequest({
          id: editingRecord.id,
          updates: { subject: trimmedSubject, status: statusInput },
        })
      );
    } else {
      dispatch(
        createAttendanceRequest({
          studentId: studentIdInput.trim() || profile?.studentId || studentId || 'N/A',
          studentName: studentNameInput.trim() || profile?.studentName || studentName || 'Student',
          course: profile?.course || course || '—',
          section: profile?.section || section || '—',
          subject: trimmedSubject,
          status: statusInput,
        })
      );
    }

    setModalVisible(false);
  }

  function handleDeleteRecord(record: AttendanceRecord) {
    setConfirmAction({ type: 'delete', record });
  }

  function handleClearAll() {
    if (records.length === 0) return;
    setConfirmAction({ type: 'clear' });
  }

  function handleConfirmAction() {
    if (!confirmAction) return;
    if (confirmAction.type === 'delete') {
      dispatch(deleteAttendanceRequest(confirmAction.record.id));
    } else {
      dispatch(clearAttendanceRequest());
    }
    setConfirmAction(null);
  }

  const renderItem = ({ item }: { item: AttendanceRecord }) => (
    <View style={styles.recordGroup}>
      <AttendanceCard
        studentName={item.studentName}
        studentId={item.studentId}
        course={item.course}
        section={item.section}
        subject={item.subject || 'CS101'}
        status={item.status}
        timestamp={item.time}
        date={item.date}
      />

      <View style={styles.actionRow}>
        <TouchableOpacity
          style={styles.editBtn}
          onPress={() => openEditModal(item)}
          activeOpacity={0.75}
          disabled={loading}
        >
          <Ionicons name="create-outline" size={16} color={Colors.darkGreen} />
          <Text style={styles.editBtnText}>Edit</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={() => handleDeleteRecord(item)}
          activeOpacity={0.75}
          disabled={loading}
        >
          <Ionicons name="trash-outline" size={16} color={Colors.absent} />
          <Text style={styles.deleteBtnText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.beige} />

      {/* Top Navigation Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.squareBtn}
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/dashboard'))}
          activeOpacity={0.7}
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={19} color={Colors.textPrimary} />
        </TouchableOpacity>

        <View style={styles.headerTitleBox}>
          <Text style={styles.headerTitle}>Attendance history</Text>
          <Text style={styles.headerSubtitle}>
            {records.length} {records.length === 1 ? 'record' : 'records'}
          </Text>
        </View>

        <View style={styles.topBarActions}>
          <TouchableOpacity
            style={styles.squareBtn}
            onPress={openAddModal}
            activeOpacity={0.7}
            disabled={loading}
            accessibilityLabel="Add attendance record"
          >
            <Ionicons name="add" size={22} color={Colors.darkGreen} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.squareBtn}
            onPress={handleClearAll}
            activeOpacity={0.7}
            disabled={loading}
            accessibilityLabel="Clear all attendance records"
          >
            <Ionicons name="trash-outline" size={19} color={Colors.absent} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Ledger Overview Summary */}
      <View style={styles.overviewCard}>
        <View style={styles.statCol}>
          <Text style={[styles.statNum, { color: Colors.present }]}>{stats.present}</Text>
          <Text style={styles.statLbl}>Present</Text>
        </View>
        <View style={styles.vertDivider} />
        <View style={styles.statCol}>
          <Text style={[styles.statNum, { color: Colors.late }]}>{stats.late}</Text>
          <Text style={styles.statLbl}>Late</Text>
        </View>
        <View style={styles.vertDivider} />
        <View style={styles.statCol}>
          <Text style={[styles.statNum, { color: Colors.textPrimary }]}>{stats.rate}</Text>
          <Text style={styles.statLbl}>Attended</Text>
        </View>
      </View>

      {/* Moulded Filter Keys */}
      <View style={styles.filterBar}>
        {(['all', 'present', 'late', 'absent'] as FilterType[]).map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.chip, activeFilter === f && styles.chipActive]}
            onPress={() => setActiveFilter(f)}
            activeOpacity={0.75}
          >
            <Text style={[styles.chipText, activeFilter === f && styles.chipTextActive]}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {error && <Text style={styles.errorText}>{error}</Text>}

      {/* Records List or Empty State */}
      {loading && records.length === 0 ? (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color={Colors.leafGreen} />
        </View>
      ) : filteredRecords.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconBox}>
            <Ionicons name="calendar-outline" size={32} color={Colors.leafGreen} />
          </View>
          <Text style={styles.emptyTitle}>No records found</Text>
          <Text style={styles.emptySubtitle}>
            {activeFilter === 'all'
              ? 'You have not marked any attendance yet. Scan a classroom QR code or tap + to add one.'
              : `No attendance entries found with status "${activeFilter}".`}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredRecords}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* ── Add / Edit Attendance Modal ── */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              {editingRecord ? 'Edit Attendance' : 'Add Attendance'}
            </Text>

            <Text style={styles.inputLabel}>Subject / Event</Text>
            <TextInput
              style={styles.input}
              value={subjectInput}
              onChangeText={setSubjectInput}
              placeholder="e.g. CS101"
              placeholderTextColor={Colors.textMuted}
              autoCapitalize="characters"
            />

            {!editingRecord && (
              <>
                <Text style={styles.inputLabel}>Student name (optional)</Text>
                <TextInput
                  style={styles.input}
                  value={studentNameInput}
                  onChangeText={setStudentNameInput}
                  placeholder="e.g. Juan Dela Cruz"
                  placeholderTextColor={Colors.textMuted}
                />

                <Text style={styles.inputLabel}>Student ID (optional)</Text>
                <TextInput
                  style={styles.input}
                  value={studentIdInput}
                  onChangeText={setStudentIdInput}
                  placeholder="e.g. 2024305424"
                  placeholderTextColor={Colors.textMuted}
                />
              </>
            )}

            <Text style={styles.inputLabel}>Status</Text>
            <View style={styles.statusRow}>
              {STATUS_OPTIONS.map((s) => {
                const selected = statusInput === s;
                return (
                  <TouchableOpacity
                    key={s}
                    style={[
                      styles.statusChip,
                      selected && {
                        backgroundColor: STATUS_COLOR[s],
                        borderColor: STATUS_COLOR[s],
                      },
                    ]}
                    onPress={() => setStatusInput(s)}
                    activeOpacity={0.75}
                  >
                    <Text
                      style={[
                        styles.statusChipText,
                        selected && { color: Colors.white },
                      ]}
                    >
                      {s.charAt(0).toUpperCase() + s.slice(1)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setModalVisible(false)}
                activeOpacity={0.75}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.saveBtn}
                onPress={handleSaveRecord}
                disabled={loading}
                activeOpacity={0.85}
              >
                <Text style={styles.saveBtnText}>
                  {editingRecord ? 'Save Changes' : 'Add Record'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* ── Delete / Clear All Confirmation Modal ── */}
      <Modal
        visible={confirmAction !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setConfirmAction(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.confirmHeader}>
              <Text style={styles.modalTitle}>
                {confirmAction?.type === 'delete' ? 'Delete Record' : 'Clear History'}
              </Text>
              <TouchableOpacity onPress={() => setConfirmAction(null)}>
                <Ionicons name="close" size={22} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.confirmMessage}>
              {confirmAction?.type === 'delete'
                ? `Delete attendance for "${confirmAction.record.subject}" on ${confirmAction.record.date}?`
                : 'Are you sure you want to delete all of your attendance records? This action cannot be undone.'}
            </Text>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setConfirmAction(null)}
                activeOpacity={0.8}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.destructiveBtn}
                onPress={handleConfirmAction}
                disabled={loading}
                activeOpacity={0.85}
              >
                <Text style={styles.saveBtnText}>
                  {confirmAction?.type === 'delete' ? 'Delete' : 'Clear All'}
                </Text>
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
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  topBarActions: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  squareBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.rule,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleBox: {
    alignItems: 'center',
  },
  headerTitle: {
    fontFamily: FontFamily.display,
    fontSize: FontSize.lg,
    color: Colors.textPrimary,
    letterSpacing: -0.3,
  },
  headerSubtitle: {
    fontFamily: FontFamily.mono,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    fontVariant: ['tabular-nums'],
    marginTop: 1,
  },
  overviewCard: {
    marginHorizontal: Spacing.xl,
    marginTop: Spacing.sm,
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.rule,
    flexDirection: 'row',
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  statCol: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statNum: {
    fontFamily: FontFamily.monoMedium,
    fontSize: FontSize.xl,
    fontVariant: ['tabular-nums'],
  },
  statLbl: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
  vertDivider: {
    width: 1,
    height: 36,
    backgroundColor: Colors.rule,
  },
  filterBar: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
  },
  chip: {
    flex: 1,
    backgroundColor: Colors.white,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.rule,
  },
  chipActive: {
    backgroundColor: Colors.mintSoft,
    borderColor: Colors.leafGreen,
  },
  chipText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
  chipTextActive: {
    color: Colors.textPrimary,
  },
  errorText: {
    fontFamily: FontFamily.body,
    color: Colors.absent,
    fontSize: FontSize.xs,
    textAlign: 'center',
    marginHorizontal: Spacing.xl,
    marginBottom: Spacing.sm,
  },
  listContent: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.md,
  },
  recordGroup: {
    gap: Spacing.xs,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.sm,
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.lightGreen,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: Radius.pill,
  },
  editBtnText: {
    fontSize: FontSize.xs,
    fontWeight: '600',
    color: Colors.darkGreen,
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.absentBg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: Radius.pill,
  },
  deleteBtnText: {
    fontSize: FontSize.xs,
    fontWeight: '600',
    color: Colors.absent,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xxl,
  },
  emptyIconBox: {
    width: 64,
    height: 64,
    borderRadius: Radius.lg,
    backgroundColor: Colors.creamWhite,
    borderWidth: 1,
    borderColor: Colors.rule,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  emptyTitle: {
    fontFamily: FontFamily.display,
    fontSize: FontSize.lg,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  emptySubtitle: {
    fontFamily: FontFamily.body,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: Spacing.xl,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  modalCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    gap: Spacing.sm,
  },
  modalTitle: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  inputLabel: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.rule,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    fontFamily: FontFamily.body,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    backgroundColor: Colors.beige,
  },
  statusRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  statusChip: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.rule,
    alignItems: 'center',
    backgroundColor: Colors.beige,
  },
  statusChipText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
  modalActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.rule,
    alignItems: 'center',
  },
  cancelBtnText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  saveBtn: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    backgroundColor: Colors.leafGreen,
    alignItems: 'center',
  },
  saveBtnText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: FontSize.sm,
    color: Colors.white,
  },
  confirmHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  confirmMessage: {
    fontFamily: FontFamily.body,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: Spacing.xl,
  },
  destructiveBtn: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    backgroundColor: Colors.absent,
    alignItems: 'center',
  },
});
