import * as Linking from 'expo-linking';
import { Platform, Share } from 'react-native';

export type ShareResult = 'shared' | 'copied' | 'cancelled' | 'failed';

async function copyText(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through */
  }
  return false;
}

/**
 * Opens the system share sheet when available.
 * Falls back to copying an in-app deep link (works in this Expo demo).
 */
export async function shareDrama(title: string, dramaId: string): Promise<ShareResult> {
  const deepLink = Linking.createURL(`/drama/${dramaId}`);
  const message = `Watch "${title}" on SomPlay\n${deepLink}`;

  try {
    const result = await Share.share(
      Platform.OS === 'ios'
        ? { message, url: deepLink }
        : { message, title: `${title} · SomPlay` },
    );
    if (result.action === Share.dismissedAction) {
      return 'cancelled';
    }
    return 'shared';
  } catch {
    const copied = await copyText(message);
    return copied ? 'copied' : 'failed';
  }
}
