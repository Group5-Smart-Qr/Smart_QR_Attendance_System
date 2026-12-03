import { AttendanceRecord, AttendanceStats, AttendanceStatus } from '@/types/attendance';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface CreateAttendancePayload {
  studentId: string;
  studentName: string;
  course: string;
  section: string;
  subject?: string;
  status: AttendanceStatus;
}

export interface UpdateAttendancePayload {
  id: string;
  updates: Partial<Pick<AttendanceRecord, 'subject' | 'status'>>;
}

export interface AttendanceState {
  records: AttendanceRecord[];
  stats: AttendanceStats;
  loading: boolean;
  error: string | null;
}

function computeStats(records: AttendanceRecord[]): AttendanceStats {
  const present = records.filter((r) => r.status === 'present').length;
  const late = records.filter((r) => r.status === 'late').length;
  const absent = records.filter((r) => r.status === 'absent').length;
  const total = records.length;
  const rate = total > 0 ? `${Math.round(((present + late) / total) * 100)}%` : '0%';
  return { present, late, absent, total, rate };
}

const initialState: AttendanceState = {
  records: [],
  stats: { present: 0, late: 0, absent: 0, total: 0, rate: '0%' },
  loading: false,
  error: null,
};

const attendanceSlice = createSlice({
  name: 'attendance',
  initialState,
  reducers: {
    fetchAttendanceRequest: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchAttendanceSuccess: (state, action: PayloadAction<AttendanceRecord[]>) => {
      state.loading = false;
      state.records = action.payload;
      state.stats = computeStats(action.payload);
    },
    fetchAttendanceFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },

    createAttendanceRequest: (state, _action: PayloadAction<CreateAttendancePayload>) => {
      state.loading = true;
      state.error = null;
    },
    createAttendanceSuccess: (state, action: PayloadAction<AttendanceRecord>) => {
      state.loading = false;
      state.records = [action.payload, ...state.records];
      state.stats = computeStats(state.records);
    },
    createAttendanceFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },

    updateAttendanceRequest: (state, _action: PayloadAction<UpdateAttendancePayload>) => {
      state.loading = true;
      state.error = null;
    },
    updateAttendanceSuccess: (state, action: PayloadAction<AttendanceRecord>) => {
      state.loading = false;
      state.records = state.records.map((r) =>
        r.id === action.payload.id ? action.payload : r
      );
      state.stats = computeStats(state.records);
    },
    updateAttendanceFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },

    deleteAttendanceRequest: (state, _action: PayloadAction<string>) => {
      state.loading = true;
      state.error = null;
    },
    deleteAttendanceSuccess: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.records = state.records.filter((r) => r.id !== action.payload);
      state.stats = computeStats(state.records);
    },
    deleteAttendanceFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },

    clearAttendanceRequest: (state) => {
      state.loading = true;
      state.error = null;
    },
    clearAttendanceSuccess: (state) => {
      state.loading = false;
      state.records = [];
      state.stats = computeStats([]);
    },
    clearAttendanceFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },

    clearAttendanceError: (state) => {
      state.error = null;
    },
  },
});

export const {
  fetchAttendanceRequest,
  fetchAttendanceSuccess,
  fetchAttendanceFailure,
  createAttendanceRequest,
  createAttendanceSuccess,
  createAttendanceFailure,
  updateAttendanceRequest,
  updateAttendanceSuccess,
  updateAttendanceFailure,
  deleteAttendanceRequest,
  deleteAttendanceSuccess,
  deleteAttendanceFailure,
  clearAttendanceRequest,
  clearAttendanceSuccess,
  clearAttendanceFailure,
  clearAttendanceError,
} = attendanceSlice.actions;

export default attendanceSlice.reducer;