// ============================================================
// GROUP 5 – Smart QR Attendance System
// Screen: Attendance History (history.tsx)
// Design: Leaf Green (#4A7C59) + Warm Beige (#F5F0E8)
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
import { StatusMessage } from '@/components/StatusMessage';
import { Colors, FontSize, Radius, Shadow, Spacing } from '@/constants/theme';
import {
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
  const [statusInput, setStatusInput] = useState<AttendanceStatus>('present');

  useEffect(() => {
    dispatch(fetchAttendanceRequest());
  }, [dispatch]);

  const filteredRecords = useMemo(() => {
    if (activeFilter === 'all') return records;
    return records.filter((item) => item.status === activeFilter);
  }, [records, activeFilter]);

  function openAddModal() {
    setEditingRecord(null);
    setSubjectInput('');
    setStatusInput('present');
    setModalVisible(true);
  }

  function openEditModal(record: AttendanceRecord) {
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
          studentId: profile?.studentId || studentId || 'N/A',
          studentName: profile?.studentName || studentName || 'Student',
          course: profile?.course || course || 'BS Information Technology',
          section: profile?.section || section || 'IT-3A',
          subject: trimmedSubject,
          status: statusInput,
        })
      );
    }

    setModalVisible(false);
  }

  function handleDeleteRecord(record: AttendanceRecord) {
    Alert.alert(
      'Delete Record',
      `Delete attendance for "${record.subject}" on ${record.date}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => dispatch(deleteAttendanceRequest(record.id)),
        },
      ]
    );
  }

  function handleClearAll() {
    if (records.length === 0) {
      Alert.alert('Empty History', 'There are no attendance records to clear.');
      return;
    }

    Alert.alert(
      'Clear History',
      'Are you sure you want to delete all of your attendance records? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: () => dispatch(clearAttendanceRequest()),
        },
      ]
    );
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

      {/* ── Top Navigation Bar ── */}
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.circleBtn}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={20} color={Colors.darkGreen} />
        </TouchableOpacity>

        <View style={styles.headerTitleBox}>
          <Text style={styles.headerTitle}>Attendance History</Text>
          <Text style={styles.headerSubtitle}>
            {records.length} {records.length === 1 ? 'Record' : 'Records'} logged
          </Text>
        </View>

        <View style={styles.topBarActions}>
          <TouchableOpacity
            style={styles.circleBtn}
            onPress={openAddModal}
            activeOpacity={0.7}
            disabled={loading}
          >
            <Ionicons name="add" size={22} color={Colors.darkGreen} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.circleBtn}
            onPress={handleClearAll}
            activeOpacity={0.7}
            disabled={loading}
          >
            <Ionicons name="trash-outline" size={20} color={Colors.absent} />
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Overview Summary Row ── */}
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
          <Text style={[styles.statNum, { color: Colors.leafGreen }]}>{stats.rate}</Text>
          <Text style={styles.statLbl}>Attended</Text>
        </View>
      </View>

      {/* ── Filter Chips ── */}
      <View style={styles.filterBar}>
        {(['all', 'present', 'late', 'absent'] as FilterType[]).map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.chip, activeFilter === f && styles.chipActive]}
            onPress={() => setActiveFilter(f)}
            activeOpacity={0.7}
          >
            <Text style={[styles.chipText, activeFilter === f && styles.chipTextActive]}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {error && (
        <Text style={styles.errorText}>{error}</Text>
      )}

      {/* ── Records List or Empty State ── */}
      {loading && records.length === 0 ? (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color={Colors.leafGreen} />
        </View>
      ) : filteredRecords.length === 0 ? (
        <View style={styles.emptyContainer}>
          {activeFilter !== 'all' ? (
            <StatusMessage status={activeFilter} />
          ) : (
            <View style={styles.emptyIconCircle}>
              <Ionicons name="calendar-outline" size={48} color={Colors.olive} />
            </View>
          )}
          <Text style={styles.emptyTitle}>No Records Found</Text>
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

            <Text style={styles.inputLabel}>Subject</Text>
            <TextInput
              style={styles.input}
              value={subjectInput}
              onChangeText={setSubjectInput}
              placeholder="e.g. CS101"
              placeholderTextColor={Colors.textMuted}
              autoCapitalize="characters"
            />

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
  circleBtn: {
    width: 42,
    height: 42,
    borderRadius: Radius.pill,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.card,
  },
  headerTitleBox: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  headerSubtitle: {
    fontSize: FontSize.xs,
    color: Colors.olive,
    marginTop: 2,
  },
  overviewCard: {
    marginHorizontal: Spacing.xl,
    marginTop: Spacing.sm,
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    flexDirection: 'row',
    paddingVertical: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.card,
  },
  statCol: {
    flex: 1,
    alignItems: 'center',
  },
  statNum: {
    fontSize: FontSize.xl,
    fontWeight: '700',
  },
  statLbl: {
    fontSize: FontSize.xs,
    color: Colors.olive,
    fontWeight: '600',
    marginTop: 2,
  },
  vertDivider: {
    width: 1,
    height: '60%',
    backgroundColor: Colors.creamWhite,
  },
  filterBar: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
  },
  chip: {
    flex: 1,
    backgroundColor: Colors.creamWhite,
    paddingVertical: Spacing.xs + 2,
    borderRadius: Radius.pill,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive: {
    backgroundColor: Colors.leafGreen,
    borderColor: Colors.leafGreen,
  },
  chipText: {
    fontSize: FontSize.xs,
    fontWeight: '600',
    color: Colors.olive,
  },
  chipTextActive: {
    color: Colors.white,
  },
  errorText: {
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
    marginTop: Spacing.xxl,
  },
  emptyIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  emptyTitle: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  emptySubtitle: {
    fontSize: FontSize.sm,
    color: Colors.olive,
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
    ...Shadow.card,
  },
  modalTitle: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  inputLabel: {
    fontSize: FontSize.xs,
    fontWeight: '600',
    color: Colors.olive,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    backgroundColor: Colors.creamWhite,
  },
  statusRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  statusChip: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    backgroundColor: Colors.creamWhite,
  },
  statusChipText: {
    fontSize: FontSize.xs,
    fontWeight: '600',
    color: Colors.olive,
  },
  modalActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  cancelBtnText: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: Colors.olive,
  },
  saveBtn: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: Radius.pill,
    backgroundColor: Colors.leafGreen,
    alignItems: 'center',
    ...Shadow.button,
  },
  saveBtnText: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: Colors.white,
  },
});