import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';

/** Set false before release so onboarding only shows once. */
export const ALWAYS_SHOW_ONBOARDING = false;

/** First-launch full-page onboarding (4 image pages). */
export const SEEN_ONBOARDING_KEY = '@somplay/seenOnboarding.v3';
export const PENDING_WELCOME_KEY = '@somplay/pendingWelcome';

export async function hasSeenOnboarding(): Promise<boolean> {
  if (ALWAYS_SHOW_ONBOARDING) return false;
  const seen = await AsyncStorage.getItem(SEEN_ONBOARDING_KEY);
  return seen === '1';
}

export async function markOnboardingSeen(): Promise<void> {
  if (ALWAYS_SHOW_ONBOARDING) return;
  await AsyncStorage.setItem(SEEN_ONBOARDING_KEY, '1');
}

export async function goToOnboarding() {
  try {
    if (router.canDismiss()) {
      router.dismissAll();
    }
  } catch {
    // ignore
  }
  router.replace('/onboarding');
}

export async function goHomeAfterAuth() {
  try {
    if (router.canDismiss()) {
      router.dismissAll();
    }
  } catch {
    // ignore
  }
  router.replace('/');
}

/** Kept for older auth paths — first launch is handled in root layout. */
export async function markWelcomePending() {
  await AsyncStorage.setItem(PENDING_WELCOME_KEY, '1');
}
