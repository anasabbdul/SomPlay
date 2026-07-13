import { Feather, Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import type { Episode } from '@/constants/data';

interface EpisodeCardProps {
  episode: Episode;
  onPress: (ep: Episode) => void;
  progress?: number;
}

export default function EpisodeCard({ episode, onPress, progress = 0 }: EpisodeCardProps) {
  const colors = useColors();
  const { isDownloaded, toggleDownload } = useApp();
  const downloaded = isDownloaded(episode.id);

  const handlePress = () => {
    if (!episode.isLocked) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onPress(episode);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }
  };

  const handleDownload = () => {
    if (!episode.isLocked) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      toggleDownload(episode.id);
    }
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={episode.isLocked ? 0.6 : 0.85}
      style={[
        styles.container,
        {
          backgroundColor: colors.card,
          borderRadius: colors.radius,
          borderColor: colors.border,
          opacity: episode.isLocked ? 0.55 : 1,
        },
      ]}
    >
      <View style={styles.numberBox}>
        {episode.isLocked ? (
          <Ionicons name="lock-closed" size={14} color={colors.primary} />
        ) : progress > 0 ? (
          <View style={[styles.progressDot, { backgroundColor: colors.primary }]} />
        ) : (
          <Text style={[styles.epNum, { color: colors.mutedForeground }]}>
            {episode.episodeNumber}
          </Text>
        )}
      </View>
      <View style={styles.info}>
        <Text style={[styles.epTitle, { color: colors.foreground }]} numberOfLines={1}>
          {episode.title}
        </Text>
        <View style={styles.metaRow}>
          <Text style={[styles.duration, { color: colors.mutedForeground }]}>
            {episode.duration}
          </Text>
          {episode.isLocked && (
            <View style={[styles.premiumTag, { backgroundColor: colors.primary + '22' }]}>
              <Text style={[styles.premiumTagText, { color: colors.primary }]}>Premium</Text>
            </View>
          )}
        </View>
        {progress > 0 && (
          <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
            <View
              style={[
                styles.progressFill,
                { backgroundColor: colors.primary, width: `${progress * 100}%` },
              ]}
            />
          </View>
        )}
      </View>
      {!episode.isLocked && (
        <TouchableOpacity onPress={handleDownload} style={styles.downloadBtn} hitSlop={8}>
          <Feather
            name={downloaded ? 'check-circle' : 'download'}
            size={16}
            color={downloaded ? colors.primary : colors.mutedForeground}
          />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginHorizontal: 16,
    marginBottom: 8,
    gap: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  numberBox: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  epNum: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  info: {
    flex: 1,
    gap: 3,
  },
  epTitle: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  duration: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  premiumTag: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  premiumTagText: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
  },
  progressBar: {
    height: 2,
    borderRadius: 1,
    overflow: 'hidden',
    marginTop: 4,
  },
  progressFill: {
    height: '100%',
    borderRadius: 1,
  },
  downloadBtn: {
    padding: 4,
  },
});
