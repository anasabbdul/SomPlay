import AsyncStorage from '@react-native-async-storage/async-storage';
import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ONBOARDING_PAGES } from '@/constants/onboarding';
import {
  markOnboardingSeen,
  PENDING_WELCOME_KEY,
} from '@/utils/welcomeOnboarding';

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(0);
  const current = ONBOARDING_PAGES[step];
  const isLast = step >= ONBOARDING_PAGES.length - 1;
  const topPad = Platform.OS === 'web' ? 67 + insets.top : insets.top + 16;
  const bottomPad = Platform.OS === 'web' ? 34 + insets.bottom : insets.bottom + 20;

  const finish = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await markOnboardingSeen();
    await AsyncStorage.removeItem(PENDING_WELCOME_KEY);
    router.replace('/');
  };

  const next = () => {
    Haptics.selectionAsync();
    if (isLast) {
      finish();
      return;
    }
    setStep((s) => s + 1);
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <Animated.View
        key={`img-${step}`}
        entering={FadeIn.duration(500)}
        style={styles.imageStage}
      >
        <Image
          source={current.image}
          style={styles.image}
          contentFit="cover"
          transition={320}
        />
        <LinearGradient
          colors={[
            'rgba(0,0,0,0.62)',
            'rgba(0,0,0,0.12)',
            'transparent',
            'rgba(0,0,0,0.55)',
            'rgba(0,0,0,0.96)',
            '#000000',
          ]}
          locations={[0, 0.18, 0.38, 0.58, 0.78, 1]}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      {/* Soft vignette edges */}
      <LinearGradient
        colors={['rgba(0,0,0,0.35)', 'transparent']}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 0.2, y: 0.5 }}
        style={styles.edgeLeft}
        pointerEvents="none"
      />
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.35)']}
        start={{ x: 0.8, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={styles.edgeRight}
        pointerEvents="none"
      />

      <View style={[styles.topBar, { paddingTop: topPad }]}>
        <View>
          <Text style={styles.brand}>SomPlay</Text>
          <View style={styles.brandUnderline} />
        </View>
        <TouchableOpacity onPress={finish} hitSlop={16}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.footer, { paddingBottom: bottomPad }]}>
        <View style={styles.segments}>
          {ONBOARDING_PAGES.map((page, i) => (
            <View key={page.id} style={styles.segmentTrack}>
              <View
                style={[
                  styles.segmentFill,
                  { opacity: i <= step ? 1 : 0 },
                ]}
              />
            </View>
          ))}
        </View>

        <View style={styles.copyBlock}>
          <Animated.View
            key={`meta-${step}`}
            entering={FadeInUp.duration(360)}
            style={styles.metaRow}
          >
            <Text style={styles.stepNum}>
              {String(step + 1).padStart(2, '0')}
            </Text>
            <View style={styles.metaDot} />
            <Text style={styles.eyebrow}>{current.eyebrow}</Text>
          </Animated.View>

          <Animated.Text
            key={`title-${step}`}
            entering={FadeInDown.delay(40).duration(420)}
            style={styles.title}
          >
            {current.title}
          </Animated.Text>

          <Animated.Text
            key={`body-${step}`}
            entering={FadeInDown.delay(100).duration(420)}
            style={styles.body}
          >
            {current.body}
          </Animated.Text>
        </View>

        <Animated.View entering={FadeInUp.delay(140).duration(400)}>
          <TouchableOpacity onPress={next} activeOpacity={0.88}>
            {isLast ? (
              <LinearGradient
                colors={['#FFE9A8', '#FFB800', '#C98900']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.ctaFill}
              >
                <Text style={styles.ctaFillText}>{current.cta}</Text>
                <Feather name="arrow-right" size={18} color="#1A1200" />
              </LinearGradient>
            ) : (
              <View style={styles.ctaGhost}>
                <Text style={styles.ctaGhostText}>{current.cta}</Text>
                <Feather name="arrow-right" size={18} color="#FFB800" />
              </View>
            )}
          </TouchableOpacity>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  imageStage: {
    ...StyleSheet.absoluteFillObject,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  edgeLeft: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: 48,
    zIndex: 1,
  },
  edgeRight: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
    width: 48,
    zIndex: 1,
  },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 3,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: 26,
  },
  brand: {
    color: '#FFF8E7',
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 4.5,
    textTransform: 'uppercase',
  },
  brandUnderline: {
    marginTop: 7,
    width: 28,
    height: 1,
    backgroundColor: '#FFB800',
  },
  skipText: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    letterSpacing: 0.8,
    marginTop: 2,
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 3,
    paddingHorizontal: 26,
    gap: 28,
  },
  segments: {
    flexDirection: 'row',
    gap: 6,
  },
  segmentTrack: {
    flex: 1,
    height: 1.5,
    backgroundColor: 'rgba(255,255,255,0.14)',
    overflow: 'hidden',
  },
  segmentFill: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#FFB800',
  },
  copyBlock: {
    gap: 16,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stepNum: {
    color: 'rgba(255,255,255,0.35)',
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    letterSpacing: 1.5,
  },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: 'rgba(255,184,0,0.7)',
  },
  eyebrow: {
    color: 'rgba(255,184,0,0.9)',
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 2.8,
    textTransform: 'uppercase',
  },
  title: {
    color: '#FFF8E7',
    fontSize: 38,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -1.2,
    lineHeight: 44,
  },
  body: {
    color: 'rgba(255,255,255,0.52)',
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    lineHeight: 24,
    maxWidth: 300,
    letterSpacing: 0.15,
  },
  ctaGhost: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,184,0,0.45)',
    backgroundColor: 'rgba(255,184,0,0.04)',
  },
  ctaGhostText: {
    color: '#FFF8E7',
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  ctaFill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 17,
  },
  ctaFillText: {
    color: '#1A1200',
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
});
