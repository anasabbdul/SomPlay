import AsyncStorage from '@react-native-async-storage/async-storage';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useApp } from '@/context/AppContext';

const SEEN_KEY = '@somplay/seenOnboarding';

const STEPS = [
  {
    icon: 'gift' as const,
    tint: '#FFB800',
    title: 'Claim free coins daily',
    body: 'Open Coins and tap Claim — unlock locked episodes without VIP.',
    cta: 'Open Coins',
    href: '/(tabs)/coins',
  },
  {
    icon: 'play-circle' as const,
    tint: '#FF2A6D',
    title: 'Swipe Plays',
    body: 'Vertical short dramas — like, save, and jump into full episodes.',
    cta: 'Browse Plays',
    href: '/(tabs)/reels',
  },
  {
    icon: 'bookmark' as const,
    tint: '#05FF90',
    title: 'Build your list',
    body: 'Save titles from Home or Plays. They are waiting in My List.',
    cta: 'Go Home',
    href: '/',
  },
];

interface OnboardingModalProps {
  visible: boolean;
  onDone: () => void;
}

export function OnboardingModal({ visible, onDone }: OnboardingModalProps) {
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(0);
  const current = STEPS[step];

  const finish = async (href?: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await AsyncStorage.setItem(SEEN_KEY, '1');
    onDone();
    if (href) router.push(href as any);
  };

  const next = () => {
    Haptics.selectionAsync();
    if (step >= STEPS.length - 1) {
      finish(current.href);
      return;
    }
    setStep((s) => s + 1);
  };

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent>
      <View style={[styles.backdrop, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}>
        <View style={styles.card}>
          <View style={[styles.iconRing, { backgroundColor: current.tint + '22' }]}>
            <Feather name={current.icon} size={28} color={current.tint} />
          </View>
          <Text style={styles.title}>{current.title}</Text>
          <Text style={styles.body}>{current.body}</Text>

          <View style={styles.dots}>
            {STEPS.map((_, i) => (
              <View key={i} style={[styles.dot, i === step && styles.dotActive]} />
            ))}
          </View>

          <TouchableOpacity style={styles.primary} onPress={next} activeOpacity={0.9}>
            <Text style={styles.primaryText}>
              {step >= STEPS.length - 1 ? current.cta : 'Next'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => finish()} hitSlop={12}>
            <Text style={styles.skip}>Skip for now</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

/** Shows soft tips once after first successful auth. */
export function useWelcomeOnboarding() {
  const { user, isGuest } = useApp();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (isGuest || !user) return;
      const seen = await AsyncStorage.getItem(SEEN_KEY);
      const pending = await AsyncStorage.getItem('@somplay/pendingWelcome');
      if (!cancelled && pending === '1' && seen !== '1') {
        setVisible(true);
        await AsyncStorage.removeItem('@somplay/pendingWelcome');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user, isGuest]);

  return {
    visible,
    dismiss: () => setVisible(false),
  };
}

export async function markWelcomePending() {
  await AsyncStorage.setItem('@somplay/pendingWelcome', '1');
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  card: {
    backgroundColor: '#121212',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    padding: 22,
    gap: 12,
    alignItems: 'center',
  },
  iconRing: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  title: {
    color: '#fff',
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
    textAlign: 'center',
  },
  body: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    lineHeight: 20,
  },
  dots: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 6,
    marginBottom: 4,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  dotActive: {
    backgroundColor: '#FFB800',
    width: 18,
  },
  primary: {
    alignSelf: 'stretch',
    backgroundColor: '#FFB800',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  primaryText: {
    color: '#000',
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
  },
  skip: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    marginTop: 4,
  },
});
