// ============================================================
// GROUP 5 – Smart QR Attendance System
// Screen: Login & Register Screen (login.tsx)
// Design: Hallmark Dose (Warm Morning Paper + Moulded Controls)
// ============================================================

import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useRef, useState } from 'react';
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

import { Colors, FontFamily, FontSize, Radius, Spacing } from '@/constants/theme';
import { loginStudent, registerStudent } from '@/services/auth-storage';

const COURSES = [
  'BS Information Technology',
  'BS Computer Science',
  'BS Information Systems',
  'BS Computer Engineering',
];

const SECTIONS = ['IT-3A', 'IT-3B', 'CS-3A', 'CS-3B'];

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
  keyboardType?: 'default' | 'numeric';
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

function ChipSelector({
  label,
  options,
  selected,
  onSelect,
}: {
  label: string;
  options: string[];
  selected: string;
  onSelect: (v: string) => void;
}) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.chipRow}>
          {options.map((opt) => (
            <TouchableOpacity
              key={opt}
              style={[
                styles.chip,
                selected === opt && styles.chipSelected,
              ]}
              onPress={() => onSelect(opt)}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.chipText,
                  selected === opt && styles.chipTextSelected,
                ]}
              >
                {opt}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

export default function LoginScreen() {
  const [mode, setMode] = useState<'login' | 'register'>('login');

  const [studentId, setStudentId] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [studentName, setStudentName] = useState('');
  const [course, setCourse] = useState(COURSES[0]);
  const [section, setSection] = useState(SECTIONS[0]);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const shakeAnim = useRef(new Animated.Value(0)).current;

  function shake() {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 8, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -8, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 5, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 55, useNativeDriver: true }),
    ]).start();
  }

  async function handleSubmit() {
    setError('');

    if (!studentId.trim()) {
      setError('Please enter your Student ID #.');
      shake();
      return;
    }
    if (!password.trim()) {
      setError(mode === 'login' ? 'Please enter your password.' : 'Please create a password.');
      shake();
      return;
    }
    if (mode === 'register' && password !== confirmPassword) {
      setError('Passwords do not match.');
      shake();
      return;
    }

    setIsLoading(true);

    if (mode === 'login') {
      const result = await loginStudent({
        studentId: studentId.trim(),
        password: password.trim(),
      });

      setIsLoading(false);

      if (!result.success) {
        setError(result.error || 'Login failed. Please try again.');
        shake();
        return;
      }

      const profile = result.profile!;
      router.replace({
        pathname: '/dashboard',
        params: {
          studentId: profile.studentId,
          studentName: profile.studentName,
          course: profile.course,
          section: profile.section,
        },
      });
    } else {
      const result = await registerStudent({
        studentId: studentId.trim(),
        password: password.trim(),
        studentName: studentName.trim() || `Student ${studentId.trim()}`,
        course,
        section,
      });

      setIsLoading(false);

      if (!result.success) {
        setError(result.error || 'Registration failed. Please try again.');
        shake();
        return;
      }

      const profile = result.profile!;
      router.replace({
        pathname: '/dashboard',
        params: {
          studentId: profile.studentId,
          studentName: profile.studentName,
          course: profile.course,
          section: profile.section,
        },
      });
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
              onPress={() => router.back()}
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
              {mode === 'login' ? 'Student sign in' : 'Create student account'}
            </Text>
            <Text style={styles.headerSubtitle}>
              {mode === 'login'
                ? 'Use your Student ID and password to open your attendance register.'
                : 'Register your Student ID, course, and section to begin scanning.'}
            </Text>
          </View>

          {/* Segmented Tab Switcher */}
          <View style={styles.segmentedContainer}>
            <TouchableOpacity
              style={[
                styles.segmentButton,
                mode === 'login' && styles.segmentButtonActive,
              ]}
              onPress={() => {
                setMode('login');
                setError('');
              }}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.segmentText,
                  mode === 'login' && styles.segmentTextActive,
                ]}
              >
                Log in
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.segmentButton,
                mode === 'register' && styles.segmentButtonActive,
              ]}
              onPress={() => {
                setMode('register');
                setError('');
              }}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.segmentText,
                  mode === 'register' && styles.segmentTextActive,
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
            <InputField
              label="Student ID"
              icon="id-card-outline"
              value={studentId}
              onChangeText={setStudentId}
              placeholder="e.g. 2024305392"
              keyboardType="numeric"
              mono
            />

            {mode === 'register' && (
              <InputField
                label="Full name (optional)"
                icon="person-outline"
                value={studentName}
                onChangeText={setStudentName}
                placeholder="e.g. Joebelle Dumapias"
              />
            )}

            <InputField
              label={mode === 'login' ? 'Password' : 'Create password'}
              icon="lock-closed-outline"
              value={password}
              onChangeText={setPassword}
              placeholder={mode === 'login' ? 'Enter your password' : 'Create a secure password'}
              secureTextEntry={!showPassword}
              isPassword
              showPassword={showPassword}
              onTogglePassword={() => setShowPassword(!showPassword)}
            />

            {mode === 'register' && (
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

            {mode === 'register' && (
              <>
                <ChipSelector
                  label="Course"
                  options={COURSES}
                  selected={course}
                  onSelect={setCourse}
                />

                <ChipSelector
                  label="Section"
                  options={SECTIONS}
                  selected={section}
                  onSelect={setSection}
                />
              </>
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
                name={mode === 'login' ? 'arrow-forward-outline' : 'checkmark-outline'}
                size={18}
                color={Colors.white}
              />
            )}
            <Text style={styles.btnPrimaryText}>
              {isLoading
                ? (mode === 'login' ? 'Signing in...' : 'Creating account...')
                : (mode === 'login' ? 'Open dashboard' : 'Create account')}
            </Text>
          </TouchableOpacity>

          {/* Mode Toggle */}
          <TouchableOpacity
            style={styles.switchModeLink}
            onPress={() => {
              setMode(mode === 'login' ? 'register' : 'login');
              setError('');
            }}
            activeOpacity={0.7}
          >
            <Text style={styles.switchModeText}>
              {mode === 'login'
                ? 'Need a student account? '
                : 'Already registered? '}
              <Text style={styles.switchModeBold}>
                {mode === 'login' ? 'Register' : 'Log in'}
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

  // Plastic Choice Keys
  chipRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingVertical: 2,
  },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.rule,
    backgroundColor: Colors.beige,
  },
  chipSelected: {
    backgroundColor: Colors.mintSoft,
    borderColor: Colors.leafGreen,
  },
  chipText: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
  chipTextSelected: {
    color: Colors.textPrimary,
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
