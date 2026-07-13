import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React from 'react';
import { Alert, Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import type { Episode } from '@/constants/data';
import { promptEpisodeUnlock } from '@/utils/unlock';

interface EpisodeCardProps {
  episode: Episode;
  onPress: (ep: Episode) => void;
  progress?: number;
}

const { width: screenWidth } = Dimensions.get('window');
const cardSize = (Math.min(screenWidth, 500) - 32 - 24) / 4;

export default function EpisodeCard({ episode, onPress, progress = 0 }: EpisodeCardProps) {
  const colors = useColors();
  const { isDownloaded, canAccessEpisode, requestDownload, user, coins, unlockEpisodeWithCoins } =
    useApp();
  const downloaded = isDownloaded(episode.id);
  const locked = !canAccessEpisode(episode.isLocked, episode.id);
  const vipNeeded = !user?.isPremium && !downloaded;

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (locked) {
      promptEpisodeUnlock({
        episodeId: episode.id,
        isLocked: episode.isLocked,
        title: `EP ${episode.episodeNumber} locked`,
        coins,
        unlockEpisodeWithCoins,
        onUnlocked: () => onPress(episode),
      });
      return;
    }
    onPress(episode);
  };

  const handleDownload = () => {
    if (locked) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      router.push('/subscription');
      return;
    }
    const result = requestDownload(episode.id);
    if (result === 'need_vip') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      router.push('/subscription');
      return;
    }
    if (result === 'wifi_queued') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(
        'Queued for Wi‑Fi',
        'Wi‑Fi only downloads is on. Episode is saved in Downloads for this demo.',
      );
      return;
    }
    Haptics.notificationAsync(
      result === 'added'
        ? Haptics.NotificationFeedbackType.Success
        : Haptics.NotificationFeedbackType.Warning,
    );
  };

  return (
    <View
      style={[
        styles.container,
        {
          borderColor: locked ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.12)',
          opacity: locked ? 0.65 : 1,
        },
      ]}
    >
      <TouchableOpacity
        onPress={handlePress}
        activeOpacity={locked ? 0.7 : 0.85}
        style={styles.playArea}
      >
        {locked && (
          <View style={styles.lockBadge}>
            <Ionicons name="lock-closed" size={10} color="#FFD700" />
          </View>
        )}

        <Text style={[styles.epNum, { color: locked ? 'rgba(255,255,255,0.45)' : '#fff' }]}>
          {episode.episodeNumber}
        </Text>

        {progress > 0 && (
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { backgroundColor: colors.primary, width: `${progress * 100}%` },
              ]}
            />
          </View>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        onPress={handleDownload}
        hitSlop={6}
        style={[
          styles.downloadBtn,
          {
            backgroundColor: downloaded
              ? colors.primary + '22'
              : 'rgba(0,0,0,0.55)',
          },
        ]}
      >
        <Ionicons
          name={
            downloaded ? 'checkmark' : vipNeeded ? 'lock-closed' : 'download-outline'
          }
          size={11}
          color={downloaded ? colors.primary : vipNeeded ? '#FFB800' : '#fff'}
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: cardSize,
    height: cardSize,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    position: 'relative',
    marginBottom: 8,
    overflow: 'hidden',
  },
  playArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  epNum: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
  },
  lockBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: 'rgba(0,0,0,0.65)',
    borderRadius: 8,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 0.5,
    borderColor: 'rgba(255,215,0,0.35)',
  },
  downloadBtn: {
    position: 'absolute',
    left: 6,
    bottom: 6,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  progressBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.1)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
});
