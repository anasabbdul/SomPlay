import { Alert } from 'react-native';
import { router } from 'expo-router';

import {
  EPISODE_UNLOCK_COST,
  type UnlockResult,
  useApp,
} from '@/context/AppContext';
import { getEpisodes } from '@/constants/data';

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

/** Gate navigation into the player for any episode. */
export function openEpisodeWithUnlock(opts: {
  dramaId: string;
  episodeNumber: number;
  canAccessEpisode: (isLocked: boolean, episodeId?: string) => boolean;
  unlockEpisodeWithCoins: (episodeId: string, isLocked: boolean) => UnlockResult;
  coins: number;
}) {
  const { dramaId, episodeNumber, canAccessEpisode, unlockEpisodeWithCoins, coins } = opts;
  const episode = getEpisodes(dramaId).find((e) => e.episodeNumber === episodeNumber);
  if (!episode) {
    router.push(`/player/${dramaId}?episode=${episodeNumber}`);
    return;
  }
  const locked = !canAccessEpisode(episode.isLocked, episode.id);
  promptEpisodeUnlock({
    episodeId: episode.id,
    isLocked: locked,
    title: `EP ${episode.episodeNumber} locked`,
    unlockEpisodeWithCoins,
    coins,
    onUnlocked: () => router.push(`/player/${dramaId}?episode=${episodeNumber}`),
  });
}

export function useEpisodeUnlock() {
  const { unlockEpisodeWithCoins, coins, canAccessEpisode } = useApp();
  return {
    unlockEpisodeWithCoins,
    coins,
    canAccessEpisode,
    promptEpisodeUnlock,
    openEpisodeWithUnlock: (dramaId: string, episodeNumber: number) =>
      openEpisodeWithUnlock({
        dramaId,
        episodeNumber,
        canAccessEpisode,
        unlockEpisodeWithCoins,
        coins,
      }),
  };
}
