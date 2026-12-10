import { StudentProfile } from '@/services/auth-service';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface AuthState {
  profile: StudentProfile | null;
  loading: boolean;
  error: string | null;
  registered: boolean;
}

const initialState: AuthState = {
  profile: null,
  loading: false,
  error: null,
  registered: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginRequest: (state, _action: PayloadAction<{ email: string; password: string }>) => {
      state.loading = true;
      state.error = null;
      state.registered = false;
    },
    loginSuccess: (state, action: PayloadAction<StudentProfile>) => {
      state.loading = false;
      state.profile = action.payload;
    },
    loginFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },

    registerRequest: (
      state,
      _action: PayloadAction<{
        email: string;
        password: string;
        studentName: string;
      }>
    ) => {
      state.loading = true;
      state.error = null;
      state.registered = false;
    },
    registerSuccess: (state) => {
      state.loading = false;
      state.registered = true;
    },
    registerFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },

    loadSessionRequest: (state) => {
      state.loading = true;
      state.error = null;
    },
    loadSessionSuccess: (state, action: PayloadAction<StudentProfile | null>) => {
      state.loading = false;
      state.profile = action.payload;
    },
    loadSessionFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },

    updateProfileRequest: (
      state,
      _action: PayloadAction<{ studentName?: string; course?: string; section?: string }>
    ) => {
      state.loading = true;
      state.error = null;
    },
    updateProfileSuccess: (state, action: PayloadAction<StudentProfile>) => {
      state.loading = false;
      state.profile = action.payload;
    },
    updateProfileFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },

    logoutRequest: (state) => {
      state.loading = true;
      state.error = null;
    },
    logoutSuccess: (state) => {
      state.loading = false;
      state.profile = null;
    },
    logoutFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },

    clearAuthError: (state) => {
      state.error = null;
    },
    clearRegistered: (state) => {
      state.registered = false;
    },
  },
});

export const {
  loginRequest,
  loginSuccess,
  loginFailure,
  registerRequest,
  registerSuccess,
  registerFailure,
  loadSessionRequest,
  loadSessionSuccess,
  loadSessionFailure,
  updateProfileRequest,
  updateProfileSuccess,
  updateProfileFailure,
  logoutRequest,
  logoutSuccess,
  logoutFailure,
  clearAuthError,
  clearRegistered,
} = authSlice.actions;

export default authSlice.reducer;