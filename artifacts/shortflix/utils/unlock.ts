import { Alert } from 'react-native';
import { router } from 'expo-router';

import {
  EPISODE_UNLOCK_COST,
  type UnlockResult,
  useApp,
} from '@/context/AppContext';

/** Offer VIP subscribe or coin unlock for a locked episode. */
export function promptEpisodeUnlock(opts: {
  episodeId: string;
  isLocked: boolean;
  title?: string;
  onUnlocked: () => void;
  unlockEpisodeWithCoins: (episodeId: string, isLocked: boolean) => UnlockResult;
  coins: number;
}) {
  const { episodeId, isLocked, title, onUnlocked, unlockEpisodeWithCoins, coins } = opts;
  if (!isLocked) {
    onUnlocked();
    return;
  }

  Alert.alert(
    title ?? 'Episode locked',
    `Unlock with ${EPISODE_UNLOCK_COST} coins (you have ${coins}) or go VIP for unlimited access.`,
    [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Get VIP',
        onPress: () => router.push('/subscription'),
      },
      {
        text: `Use ${EPISODE_UNLOCK_COST} coins`,
        onPress: () => {
          const result = unlockEpisodeWithCoins(episodeId, isLocked);
          if (result.ok) {
            Alert.alert('Unlocked', `−${result.cost} coins. Enjoy the episode!`, [
              { text: 'Watch', onPress: onUnlocked },
            ]);
            return;
          }
          if (result.reason === 'need_coins') {
            Alert.alert(
              'Not enough coins',
              `You need ${result.need} more coins. Claim your daily reward, watch an ad, or open Coins.`,
              [
                { text: 'Open Coins', onPress: () => router.push('/(tabs)/coins') },
                { text: 'Get VIP', onPress: () => router.push('/subscription') },
                { text: 'OK', style: 'cancel' },
              ],
            );
            return;
          }
          onUnlocked();
        },
      },
    ],
  );
}

export function useEpisodeUnlock() {
  const { unlockEpisodeWithCoins, coins, canAccessEpisode } = useApp();
  return { unlockEpisodeWithCoins, coins, canAccessEpisode, promptEpisodeUnlock };
}
