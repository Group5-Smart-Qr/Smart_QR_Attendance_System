import { configureStore } from '@reduxjs/toolkit';
import { createSagaMiddleware } from 'redux-saga';

import attendanceReducer from '@/store/attendanceSlice';
import authReducer from '@/store/authSlice';
import rootSaga from '@/store/sagas/rootSaga';

const sagaMiddleware = createSagaMiddleware();

export const store = configureStore({
  reducer: {
    auth: authReducer,
    attendance: attendanceReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ thunk: false }).concat(sagaMiddleware),
});

sagaMiddleware.run(rootSaga);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;