// ============================================================
// GROUP 5 – Smart QR Attendance System
// Screen: Attendance History (history.tsx)
// Design: Hallmark Dose (Ledger Overview + Moulded Filter Keys + Stamped Slips)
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
import { Colors, FontFamily, FontSize, Radius, Spacing } from '@/constants/theme';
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

      {/* Top Navigation Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.squareBtn}
          onPress={() => router.back()}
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
          {activeFilter !== 'all' ? (
            <StatusMessage status={activeFilter} />
          ) : (
            <View style={styles.emptyIconBox}>
              <Ionicons name="calendar-outline" size={32} color={Colors.leafGreen} />
            </View>
          )}
          <Text style={styles.emptyTitle}>No records found</Text>
          <Text style={styles.emptySubtitle}>
            {activeFilter === 'all'
              ? 'No attendance has been logged yet. Scan a classroom QR code to create your first record.'
              : `No attendance entries with status "${activeFilter}".`}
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
});
