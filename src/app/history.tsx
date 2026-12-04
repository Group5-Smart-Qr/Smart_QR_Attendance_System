// ============================================================
// GROUP 5 – Smart QR Attendance System
// Screen: Attendance History (history.tsx)
// Design: Leaf Green (#4A7C59) + Warm Beige (#F5F0E8)
// Role: ZINOEL — History & Data Developer
// Features: List records, Filter by status, Redux + Supabase state
// ============================================================

import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StatusBar,
  StyleSheet,
  Text,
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
  fetchAttendanceRequest,
} from '@/store/attendanceSlice';
import { AppDispatch, RootState } from '@/store/store';
import { AttendanceRecord, AttendanceStatus } from '@/types/attendance';

type FilterType = 'all' | AttendanceStatus;

export default function HistoryScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const { records, stats, loading, error } = useSelector(
    (state: RootState) => state.attendance
  );

  const [activeFilter, setActiveFilter] = useState<FilterType>('all');

  useEffect(() => {
    dispatch(fetchAttendanceRequest());
  }, [dispatch]);

  const filteredRecords = useMemo(() => {
    if (activeFilter === 'all') return records;
    return records.filter((item) => item.status === activeFilter);
  }, [records, activeFilter]);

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

        <TouchableOpacity
          style={styles.circleBtn}
          onPress={handleClearAll}
          activeOpacity={0.7}
          disabled={loading}
        >
          <Ionicons name="trash-outline" size={20} color={Colors.absent} />
        </TouchableOpacity>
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
              ? 'You have not marked any attendance yet. Scan a classroom QR code to log attendance.'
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
});