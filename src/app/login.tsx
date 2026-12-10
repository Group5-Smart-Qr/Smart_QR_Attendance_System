// ============================================================
// GROUP 5 – Smart QR Attendance System
// Screen: Login & Register Screen (login.tsx)
// Design: Hallmark Dose (Warm Morning Paper + Moulded Controls)
// ============================================================

import {
  clearAuthError,
  clearRegistered,
  loginRequest,
  registerRequest,
} from '@/store/authSlice';
import { AppDispatch, RootState } from '@/store/store';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';

import { Colors, FontFamily, FontSize, Radius, Spacing } from '@/constants/theme';

function InputField({
  label,
  icon,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
  secureTextEntry = false,
  isPassword = false,
  showPassword = false,
  onTogglePassword,
  mono = false,
}: {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  value: string;
  onChangeText: (t: string) => void;
  placeholder: string;
  keyboardType?: 'default' | 'numeric' | 'email-address';
  secureTextEntry?: boolean;
  isPassword?: boolean;
  showPassword?: boolean;
  onTogglePassword?: () => void;
  mono?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View
        style={[
          styles.inputWrapper,
          focused && styles.inputWrapperFocused,
        ]}
      >
        <Ionicons
          name={icon}
          size={18}
          color={focused ? Colors.leafGreen : Colors.textMuted}
          style={styles.inputIcon}
        />
        <TextInput
          style={[styles.input, mono && styles.inputMono]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={Colors.textMuted}
          keyboardType={keyboardType}
          secureTextEntry={secureTextEntry}
          autoCapitalize="none"
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
        {isPassword && onTogglePassword && (
          <TouchableOpacity
            onPress={onTogglePassword}
            style={styles.eyeButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons
              name={showPassword ? 'eye-off-outline' : 'eye-outline'}
              size={18}
              color={Colors.textMuted}
            />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

export default function LoginScreen() {
  const [mode, setMode] = useState<'login' | 'register'>('login');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [studentName, setStudentName] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const dispatch = useDispatch<AppDispatch>();
  const { profile, loading: isLoading, error: authError, registered } = useSelector(
    (state: RootState) => state.auth
  );
  const activeMode = registered ? 'login' : mode;
  const [prevRegistered, setPrevRegistered] = useState(false);
  if (registered !== prevRegistered) {
    setPrevRegistered(registered);
    if (registered) {
      setMode('login');
      setPassword('');
      setConfirmPassword('');
    }
  }
  const [localError, setError] = useState('');
  const error = localError || authError || '';
  const [shakeAnim] = useState(() => new Animated.Value(0));

  const shake = useCallback(() => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 8, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -8, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 5, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 55, useNativeDriver: true }),
    ]).start();
  }, [shakeAnim]);

  useEffect(() => {
    if (authError) {
      shake();
    }
  }, [authError, shake]);

  useEffect(() => {
    if (profile) {
      router.replace('/dashboard');
    }
  }, [profile]);

   function handleSubmit() {
    setError('');
    dispatch(clearAuthError());

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      shake();
      return;
    }
    if (password.trim().length < 6) {
      setError('Password must be at least 6 characters.');
      shake();
      return;
    }
    if (activeMode === 'register' && password !== confirmPassword) {
      setError('Passwords do not match.');
      shake();
      return;
    }

    if (activeMode === 'login') {
      setMode('login');
      dispatch(
        loginRequest({
          email: trimmedEmail,
          password: password.trim(),
        })
      );
    } else {
      dispatch(
        registerRequest({
          email: trimmedEmail,
          password: password.trim(),
          studentName: studentName.trim() || trimmedEmail.split('@')[0],
        })
      );
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.beige} />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Top Navigation */}
          <View style={styles.topBar}>
            <TouchableOpacity
              style={styles.backBtn}
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
              activeOpacity={0.7}
              accessibilityLabel="Go back"
            >
              <Ionicons name="arrow-back" size={20} color={Colors.textPrimary} />
            </TouchableOpacity>
            <Text style={styles.topLabel}>CS101 Register</Text>
          </View>

          {/* Left-Aligned Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>
              {activeMode === 'login' ? 'Sign in' : 'Create account'}
            </Text>
            <Text style={styles.headerSubtitle}>
              {activeMode === 'login'
                ? 'Use your email and password to open your attendance register.'
                : 'Create an account with your email to begin scanning IDs.'}
            </Text>
          </View>

          {/* Segmented Tab Switcher */}
          <View style={styles.segmentedContainer}>
            <TouchableOpacity
              style={[
                styles.segmentButton,
                activeMode === 'login' && styles.segmentButtonActive,
              ]}
              onPress={() => {
                setMode('login');
                setError('');
                dispatch(clearAuthError());
                dispatch(clearRegistered());
              }}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.segmentText,
                  activeMode === 'login' && styles.segmentTextActive,
                ]}
              >
                Log in
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.segmentButton,
                activeMode === 'register' && styles.segmentButtonActive,
              ]}
              onPress={() => {
                setMode('register');
                setError('');
                dispatch(clearAuthError());
                dispatch(clearRegistered());
              }}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.segmentText,
                  activeMode === 'register' && styles.segmentTextActive,
                ]}
              >
                Register
              </Text>
            </TouchableOpacity>
          </View>

          {/* Form Sheet */}
          <Animated.View
            style={[
              styles.card,
              { transform: [{ translateX: shakeAnim }] },
            ]}
          >
            {registered ? (
              <View style={styles.successBox}>
                <Ionicons name="checkmark-circle-outline" size={16} color={Colors.present} />
                <Text style={styles.successText}>
                  Account created! Sign in with your email and password.
                </Text>
              </View>
            ) : null}

            <InputField
              label="Email"
              icon="mail-outline"
              value={email}
              onChangeText={setEmail}
              placeholder="e.g. name@example.com"
              keyboardType="email-address"
            />

            {activeMode === 'register' && (
              <InputField
                label="Full name (optional)"
                icon="person-outline"
                value={studentName}
                onChangeText={setStudentName}
                placeholder="e.g. Joebelle Dumapias"
              />
            )}

            <InputField
              label={activeMode === 'login' ? 'Password' : 'Create password'}
              icon="lock-closed-outline"
              value={password}
              onChangeText={setPassword}
              placeholder={activeMode === 'login' ? 'Enter your password' : 'Create a secure password'}
              secureTextEntry={!showPassword}
              isPassword
              showPassword={showPassword}
              onTogglePassword={() => setShowPassword(!showPassword)}
            />

            {activeMode === 'register' && (
              <InputField
                label="Confirm password"
                icon="shield-checkmark-outline"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Repeat password"
                secureTextEntry={!showConfirmPassword}
                isPassword
                showPassword={showConfirmPassword}
                onTogglePassword={() => setShowConfirmPassword(!showConfirmPassword)}
              />
            )}

            {error ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle-outline" size={16} color={Colors.absent} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}
          </Animated.View>

          {/* Primary Action */}
          <TouchableOpacity
            style={[styles.btnPrimary, isLoading && styles.btnDisabled]}
            onPress={handleSubmit}
            activeOpacity={0.85}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color={Colors.white} />
            ) : (
              <Ionicons
                name={activeMode === 'login' ? 'arrow-forward-outline' : 'checkmark-outline'}
                size={18}
                color={Colors.white}
              />
            )}
            <Text style={styles.btnPrimaryText}>
              {isLoading
                ? (activeMode === 'login' ? 'Signing in...' : 'Creating account...')
                : (activeMode === 'login' ? 'Open dashboard' : 'Create account')}
            </Text>
          </TouchableOpacity>

          {/* Mode Toggle */}
          <TouchableOpacity
            style={styles.switchModeLink}
            onPress={() => {
              setMode(activeMode === 'login' ? 'register' : 'login');
              setError('');
              dispatch(clearAuthError());
              dispatch(clearRegistered());
            }}
            activeOpacity={0.7}
          >
            <Text style={styles.switchModeText}>
              {activeMode === 'login'
                ? 'Need an account? '
                : 'Already registered? '}
              <Text style={styles.switchModeBold}>
                {activeMode === 'login' ? 'Register' : 'Log in'}
              </Text>
            </Text>
          </TouchableOpacity>

          <Text style={styles.footerNote}>
            Group 5, Smart QR Attendance System
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.beige,
  },
  scroll: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxxl,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.rule,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topLabel: {
    fontFamily: FontFamily.mono,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
  header: {
    gap: Spacing.xs,
    marginBottom: Spacing.lg,
  },
  headerTitle: {
    fontFamily: FontFamily.display,
    fontSize: FontSize.xxl,
    color: Colors.textPrimary,
    letterSpacing: -0.6,
  },
  headerSubtitle: {
    fontFamily: FontFamily.body,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },

  // Segmented Switcher
  segmentedContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.paperWell,
    borderRadius: Radius.md,
    padding: 4,
    marginBottom: Spacing.lg,
  },
  segmentButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: Radius.sm + 2,
  },
  segmentButtonActive: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.rule,
  },
  segmentText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: FontSize.sm,
    color: Colors.textMuted,
  },
  segmentTextActive: {
    color: Colors.textPrimary,
  },

  // Form Sheet
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.rule,
    padding: Spacing.lg,
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  fieldGroup: {
    gap: Spacing.xs,
  },
  fieldLabel: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.beige,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.rule,
    paddingHorizontal: Spacing.md,
    height: 52,
  },
  inputWrapperFocused: {
    borderColor: Colors.leafGreen,
    backgroundColor: Colors.white,
  },
  inputIcon: {
    marginRight: Spacing.sm,
  },
  input: {
    flex: 1,
    fontFamily: FontFamily.body,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
  },
  inputMono: {
    fontFamily: FontFamily.mono,
    fontVariant: ['tabular-nums'],
  },
  eyeButton: {
    padding: Spacing.xs,
  },

  // Success
  successBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.presentBg,
    borderWidth: 1,
    borderColor: Colors.present,
    padding: Spacing.md,
    borderRadius: Radius.md,
  },
  successText: {
    fontFamily: FontFamily.body,
    fontSize: FontSize.sm,
    color: Colors.present,
    flex: 1,
  },

  // Error
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.absentBg,
    borderWidth: 1,
    borderColor: Colors.absent,
    padding: Spacing.md,
    borderRadius: Radius.md,
  },
  errorText: {
    fontFamily: FontFamily.body,
    fontSize: FontSize.sm,
    color: Colors.absent,
    flex: 1,
  },

  // Primary Action
  btnPrimary: {
    backgroundColor: Colors.leafGreen,
    height: 52,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.midGreen,
    borderBottomWidth: 3,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  btnDisabled: {
    opacity: 0.65,
  },
  btnPrimaryText: {
    fontFamily: FontFamily.bodyMedium,
    color: Colors.white,
    fontSize: FontSize.md,
  },

  // Mode Toggle & Footer
  switchModeLink: {
    alignItems: 'center',
    marginTop: Spacing.lg,
    paddingVertical: Spacing.xs,
  },
  switchModeText: {
    fontFamily: FontFamily.body,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  switchModeBold: {
    fontFamily: FontFamily.bodyMedium,
    color: Colors.leafGreen,
  },
  footerNote: {
    fontFamily: FontFamily.body,
    textAlign: 'center',
    marginTop: Spacing.xl,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
});
