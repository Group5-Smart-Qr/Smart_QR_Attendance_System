// ============================================================
// GROUP 5 – Smart QR Attendance System
// Screen: Welcome Screen (index.tsx)
// Design: Hallmark Dose (Warm Morning Paper + Stamped Register Slip)
// ============================================================

import { loadSessionRequest } from '@/store/authSlice';
import { AppDispatch, RootState } from '@/store/store';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';

import { Colors, FontFamily, FontSize, Radius, Spacing } from '@/constants/theme';

// ── QR Mark with animated scan line ────────────────────────
function AnimatedQRMark() {
    const [scanAnim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(scanAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(scanAnim, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [scanAnim]);

  const scanLineTranslate = scanAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-46, 46],
  });

  return (
    <View style={styles.qrWrapper}>
      <View style={[styles.corner, styles.cornerTL]} />
      <View style={[styles.corner, styles.cornerTR]} />
      <View style={[styles.corner, styles.cornerBL]} />
      <View style={[styles.corner, styles.cornerBR]} />

      <View style={styles.qrGrid}>
        <View style={styles.qrRow}>
          <View style={[styles.qrBlock, styles.qrBlockLg]} />
          <View style={styles.qrBlockSm} />
          <View style={[styles.qrBlock, styles.qrBlockLg]} />
        </View>
        <View style={styles.qrRow}>
          <View style={styles.qrBlockSm} />
          <View style={styles.qrBlockMd} />
          <View style={styles.qrBlockSm} />
        </View>
        <View style={styles.qrRow}>
          <View style={[styles.qrBlock, styles.qrBlockLg]} />
          <View style={styles.qrBlockSm} />
          <View style={styles.qrBlockMd} />
        </View>
      </View>

      <Animated.View
        style={[
          styles.scanLine,
          { transform: [{ translateY: scanLineTranslate }] },
        ]}
      />
    </View>
  );
}

export default function WelcomeScreen() {
    const dispatch = useDispatch<AppDispatch>();
  const { profile } = useSelector((state: RootState) => state.auth);
  const [fadeAnim] = useState(() => new Animated.Value(0.85));
  const [slideAnim] = useState(() => new Animated.Value(12));

  useEffect(() => {
    dispatch(loadSessionRequest());
  }, [dispatch]);

  useEffect(() => {
    if (profile) {
      router.replace('/dashboard');
    }
  }, [profile]);
  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 320,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 360,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.beige} />

      <View style={styles.inner}>
        {/* Top Register Identifier */}
        <View style={styles.topRow}>
          <Text style={styles.courseCode}>CS101</Text>
          <Text style={styles.groupTag}>Group 5</Text>
        </View>

        {/* Signature Visual: Tinted Tray + Stamped Attendance Slip */}
        <View style={styles.tray}>
          <View style={styles.slipCard}>
            <View style={styles.slipHeader}>
              <Text style={styles.slipTitle}>Session check-in</Text>
              <View style={styles.stampBadge}>
                <Text style={styles.stampText}>Verified</Text>
              </View>
            </View>

            <View style={styles.dashedRule} />

            <View style={styles.qrStage}>
              <AnimatedQRMark />
            </View>

            <View style={styles.slipFooter}>
              <Text style={styles.slipMeta}>15 min window</Text>
              <Text style={styles.slipMeta}>QR register</Text>
            </View>
          </View>
        </View>

        {/* Bottom Copy + Primary Action */}
        <Animated.View
          style={[
            styles.bottomSection,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          <View style={styles.titleBlock}>
            <Text style={styles.title}>Smart QR{'\n'}Attendance</Text>
            <Text style={styles.tagline}>
              Scan student and person ID QR codes to log and verify attendance on the spot.
            </Text>
          </View>

          <TouchableOpacity
            style={styles.btnPrimary}
            onPress={() => router.push('/login')}
            activeOpacity={0.85}
            accessibilityRole="button"
          >
            <Ionicons name="scan-outline" size={20} color={Colors.white} />
            <Text style={styles.btnPrimaryText}>Get started</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.beige,
  },
  inner: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xl,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.rule,
  },
  courseCode: {
    fontFamily: FontFamily.monoMedium,
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  groupTag: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: FontSize.sm,
    color: Colors.textMuted,
  },

  // Tinted Tray & Register Slip
  tray: {
    backgroundColor: Colors.creamWhite,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
  },
  slipCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.rule,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  slipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  slipTitle: {
    fontFamily: FontFamily.bodyMedium,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  stampBadge: {
    borderWidth: 1.5,
    borderColor: Colors.leafGreen,
    backgroundColor: Colors.presentBg,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    transform: [{ rotate: '-2deg' }],
  },
  stampText: {
    fontFamily: FontFamily.monoMedium,
    fontSize: FontSize.xs,
    color: Colors.leafGreen,
  },
  dashedRule: {
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderColor: Colors.rule,
  },
  qrStage: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm,
  },
  qrWrapper: {
    width: 132,
    height: 132,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  corner: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderColor: Colors.textPrimary,
    borderWidth: 2.5,
  },
  cornerTL: { top: 0, left: 0, borderRightWidth: 0, borderBottomWidth: 0 },
  cornerTR: { top: 0, right: 0, borderLeftWidth: 0, borderBottomWidth: 0 },
  cornerBL: { bottom: 0, left: 0, borderRightWidth: 0, borderTopWidth: 0 },
  cornerBR: { bottom: 0, right: 0, borderLeftWidth: 0, borderTopWidth: 0 },
  qrGrid: {
    gap: Spacing.sm,
    alignItems: 'center',
  },
  qrRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'center',
  },
  qrBlock: { backgroundColor: Colors.textPrimary, borderRadius: 2 },
  qrBlockLg: { width: 28, height: 28 },
  qrBlockMd: { width: 16, height: 16, backgroundColor: Colors.leafGreen, borderRadius: 2 },
  qrBlockSm: { width: 8, height: 8, backgroundColor: Colors.rule, borderRadius: 2 },
  scanLine: {
    position: 'absolute',
    width: '86%',
    height: 2,
    backgroundColor: Colors.leafGreen,
  },
  slipFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: Colors.rule,
  },
  slipMeta: {
    fontFamily: FontFamily.mono,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    fontVariant: ['tabular-nums'],
  },

  // Bottom Copy & CTA
  bottomSection: {
    gap: Spacing.lg,
  },
  titleBlock: {
    gap: Spacing.sm,
  },
  title: {
    fontFamily: FontFamily.display,
    fontSize: FontSize.hero,
    color: Colors.textPrimary,
    lineHeight: 38,
    letterSpacing: -0.9,
  },
  tagline: {
    fontFamily: FontFamily.body,
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    lineHeight: 23,
  },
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
  btnPrimaryText: {
    fontFamily: FontFamily.bodyMedium,
    color: Colors.white,
    fontSize: FontSize.md,
  },
});
