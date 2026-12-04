import { all, fork } from 'redux-saga/effects';

import attendanceSaga from '@/store/sagas/attendanceSaga';
import authSaga from '@/store/sagas/authSaga';

export default function* rootSaga() {
  yield all([fork(authSaga), fork(attendanceSaga)]);
}