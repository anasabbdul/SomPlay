import { Feather, Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect } from 'react';
import {
  Dimensions,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getEpisodes } from '@/constants/data';
import type { Drama, Episode } from '@/constants/data';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';

const { height: SCREEN_H } = Dimensions.get('window');
const SHEET_H = SCREEN_H * 0.72;

interface EpisodeDrawerProps {
  visible: boolean;
  drama: Drama;
  currentEpisode: Episode;
  onClose: () => void;
  onSelectEpisode: (ep: Episode) => void;
}

export default function EpisodeDrawer({
  visible,
  drama,
  currentEpisode,
  onClose,
  onSelectEpisode,
}: EpisodeDrawerProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { getProgress, isDownloaded } = useApp();

  const translateY = useSharedValue(SHEET_H);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      opacity.value = withTiming(1, { duration: 180 });
      translateY.value = withSpring(0, { damping: 22, stiffness: 200 });
    } else {
      opacity.value = withTiming(0, { duration: 180 });
      translateY.value = withSpring(SHEET_H, { damping: 22, stiffness: 200 });
    }
  }, [visible]);

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));
  const backdropStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const episodes = getEpisodes(drama.id);
  const progress = getProgress(drama.id);

  return (
    <>
      <Animated.View style={[styles.backdrop, backdropStyle]} pointerEvents={visible ? 'auto' : 'none'}>
        <Pressable onPress={onClose} style={StyleSheet.absoluteFill} />
      </Animated.View>
      <Animated.View
        style={[
          styles.sheet,
          { backgroundColor: colors.card, height: SHEET_H },
          sheetStyle,
        ]}
      >
        <View style={[styles.handle, { backgroundColor: colors.border }]} />
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <View>
            <Text style={[styles.headerTitle, { color: colors.foreground }]}>
              {drama.title}
            </Text>
            <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>
              {drama.episodeCount} Episodes
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => {
              onClose();
              router.push(`/drama/${drama.id}`);
            }}
            style={[styles.viewAllBtn, { borderColor: colors.border }]}
          >
            <Text style={[styles.viewAllText, { color: colors.foreground }]}>View All</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={episodes}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: insets.bottom + 16 },
          ]}
          renderItem={({ item }) => {
            const isCurrent = item.id === currentEpisode.id;
            const epProgress =
              progress?.episodeNumber === item.episodeNumber ? progress.progress : 0;
            const downloaded = isDownloaded(item.id);

            return (
              <TouchableOpacity
                onPress={() => {
                  if (!item.isLocked) {
                    onSelectEpisode(item);
                    onClose();
                  } else {
                    router.push('/subscription');
                  }
                }}
                activeOpacity={0.75}
                style={[
                  styles.epRow,
                  isCurrent && { backgroundColor: colors.primary + '12' },
                ]}
              >
                <View
                  style={[
                    styles.epNumberBox,
                    {
                      backgroundColor: isCurrent
                        ? colors.primary
                        : colors.background,
                    },
                  ]}
                >
                  {item.isLocked ? (
                    <Ionicons name="lock-closed" size={12} color={colors.mutedForeground} />
                  ) : (
                    <Text
                      style={[
                        styles.epNumber,
                        { color: isCurrent ? '#fff' : colors.mutedForeground },
                      ]}
                    >
                      {item.episodeNumber}
                    </Text>
                  )}
                </View>

                <View style={styles.epInfo}>
                  <Text
                    style={[
                      styles.epTitle,
                      {
                        color: isCurrent ? colors.primary : colors.foreground,
                        fontFamily: isCurrent
                          ? 'Inter_600SemiBold'
                          : 'Inter_400Regular',
                      },
                    ]}
                    numberOfLines={1}
                  >
                    {item.title}
                  </Text>
                  <View style={styles.epMeta}>
                    <Text style={[styles.epDuration, { color: colors.mutedForeground }]}>
                      {item.duration}
                    </Text>
                    {item.isLocked && (
                      <View style={[styles.premiumTag, { backgroundColor: colors.primary + '22' }]}>
                        <Text style={[styles.premiumTagText, { color: colors.primary }]}>
                          Premium
                        </Text>
                      </View>
                    )}
                  </View>
                  {epProgress > 0 && (
                    <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
                      <View
                        style={[
                          styles.progressFill,
                          {
                            width: `${Math.round(epProgress * 100)}%` as `${number}%`,
                            backgroundColor: colors.primary,
                          },
                        ]}
                      />
                    </View>
                  )}
                </View>

                {downloaded && (
                  <Feather name="check-circle" size={14} color={colors.primary} />
                )}
              </TouchableOpacity>
            );
          }}
        />
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.55)',
    zIndex: 100,
  },
  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    zIndex: 101,
    overflow: 'hidden',
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 6,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerTitle: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.2,
  },
  headerSub: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    marginTop: 2,
  },
  viewAllBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
  },
  viewAllText: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    gap: 2,
  },
  epRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 11,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  epNumberBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  epNumber: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  epInfo: {
    flex: 1,
    gap: 3,
  },
  epTitle: {
    fontSize: 14,
  },
  epMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  epDuration: {
    fontSize: 11,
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
    marginTop: 3,
  },
  progressFill: {
    height: '100%',
    borderRadius: 1,
  },
});
