import {
    AuthResult,
    getCurrentStudent,
    loginStudent,
    logoutStudent,
    registerStudent,
    StudentProfile,
    updateStudentProfile,
} from '@/services/auth-service';
import { fetchAttendanceSuccess } from '@/store/attendanceSlice';
import {
    loadSessionFailure,
    loadSessionRequest,
    loadSessionSuccess,
    loginFailure,
    loginRequest,
    loginSuccess,
    logoutFailure,
    logoutRequest,
    logoutSuccess,
    registerFailure,
    registerRequest,
    registerSuccess,
    updateProfileFailure,
    updateProfileRequest,
    updateProfileSuccess,
} from '@/store/authSlice';
import { call, put, takeLatest } from 'redux-saga/effects';

const getErrorMessage = (err: unknown) =>
  err instanceof Error ? err.message : 'Something went wrong.';

function* handleLogin(action: ReturnType<typeof loginRequest>) {
  try {
    const result: AuthResult = yield call(loginStudent, action.payload);
    if (!result.success || !result.profile) {
      yield put(loginFailure(result.error || 'Login failed.'));
      return;
    }
    yield put(loginSuccess(result.profile));
  } catch (err) {
    yield put(loginFailure(getErrorMessage(err)));
  }
}

function* handleRegister(action: ReturnType<typeof registerRequest>) {
  try {
    const result: AuthResult = yield call(registerStudent, action.payload);
    if (!result.success || !result.profile) {
      yield put(registerFailure(result.error || 'Registration failed.'));
      return;
    }
    yield put(registerSuccess(result.profile));
  } catch (err) {
    yield put(registerFailure(getErrorMessage(err)));
  }
}

function* handleLoadSession() {
  try {
    const profile: StudentProfile | null = yield call(getCurrentStudent);
    yield put(loadSessionSuccess(profile));
  } catch (err) {
    yield put(loadSessionFailure(getErrorMessage(err)));
  }
}

function* handleUpdateProfile(action: ReturnType<typeof updateProfileRequest>) {
  try {
    const result: AuthResult = yield call(updateStudentProfile, action.payload);
    if (!result.success || !result.profile) {
      yield put(updateProfileFailure(result.error || 'Profile update failed.'));
      return;
    }
    yield put(updateProfileSuccess(result.profile));
  } catch (err) {
    yield put(updateProfileFailure(getErrorMessage(err)));
  }
}

function* handleLogout() {
  try {
    yield call(logoutStudent);
    yield put(logoutSuccess());
    // Clear in-memory records so the next logged-in student doesn't see stale data
    yield put(fetchAttendanceSuccess([]));
  } catch (err) {
    yield put(logoutFailure(getErrorMessage(err)));
  }
}

export default function* authSaga() {
  yield takeLatest(loginRequest.type, handleLogin);
  yield takeLatest(registerRequest.type, handleRegister);
  yield takeLatest(loadSessionRequest.type, handleLoadSession);
  yield takeLatest(updateProfileRequest.type, handleUpdateProfile);
  yield takeLatest(logoutRequest.type, handleLogout);
}