import {
    clearStudentAttendanceRecords,
    createAttendanceRecord,
    deleteAttendanceRecord,
    fetchAttendanceRecords,
    updateAttendanceRecord,
} from '@/services/attendance-service';
import {
    clearAttendanceFailure,
    clearAttendanceRequest,
    clearAttendanceSuccess,
    createAttendanceFailure,
    createAttendanceRequest,
    createAttendanceSuccess,
    deleteAttendanceFailure,
    deleteAttendanceRequest,
    deleteAttendanceSuccess,
    fetchAttendanceFailure,
    fetchAttendanceRequest,
    fetchAttendanceSuccess,
    updateAttendanceFailure,
    updateAttendanceRequest,
    updateAttendanceSuccess,
} from '@/store/attendanceSlice';
import { AttendanceRecord } from '@/types/attendance';
import { call, put, takeEvery, takeLatest } from 'redux-saga/effects';

const getErrorMessage = (err: unknown) =>
  err instanceof Error ? err.message : 'Something went wrong.';

function* handleFetchAttendance() {
  try {
    const records: AttendanceRecord[] = yield call(fetchAttendanceRecords);
    yield put(fetchAttendanceSuccess(records));
  } catch (err) {
    yield put(fetchAttendanceFailure(getErrorMessage(err)));
  }
}

function* handleCreateAttendance(action: ReturnType<typeof createAttendanceRequest>) {
  try {
    const record: AttendanceRecord = yield call(createAttendanceRecord, action.payload);
    yield put(createAttendanceSuccess(record));
  } catch (err) {
    yield put(createAttendanceFailure(getErrorMessage(err)));
  }
}

function* handleUpdateAttendance(action: ReturnType<typeof updateAttendanceRequest>) {
  try {
    const record: AttendanceRecord = yield call(
      updateAttendanceRecord,
      action.payload.id,
      action.payload.updates
    );
    yield put(updateAttendanceSuccess(record));
  } catch (err) {
    yield put(updateAttendanceFailure(getErrorMessage(err)));
  }
}

function* handleDeleteAttendance(action: ReturnType<typeof deleteAttendanceRequest>) {
  try {
    yield call(deleteAttendanceRecord, action.payload);
    yield put(deleteAttendanceSuccess(action.payload));
  } catch (err) {
    yield put(deleteAttendanceFailure(getErrorMessage(err)));
  }
}

function* handleClearAttendance() {
  try {
    yield call(clearStudentAttendanceRecords);
    yield put(clearAttendanceSuccess());
  } catch (err) {
    yield put(clearAttendanceFailure(getErrorMessage(err)));
  }
}

export default function* attendanceSaga() {
  yield takeLatest(fetchAttendanceRequest.type, handleFetchAttendance);
  yield takeEvery(createAttendanceRequest.type, handleCreateAttendance);
  yield takeEvery(updateAttendanceRequest.type, handleUpdateAttendance);
  yield takeEvery(deleteAttendanceRequest.type, handleDeleteAttendance);
  yield takeLatest(clearAttendanceRequest.type, handleClearAttendance);
}