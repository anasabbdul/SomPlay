import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
  useWindowDimensions,
} from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DRAMAS, getEpisodes } from '@/constants/data';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';

const EPISODE_DURATION_SECONDS = 480;

export default function PlayerScreen() {
  const { id, episode } = useLocalSearchParams<{ id: string; episode?: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const { updateProgress } = useApp();

  const drama = DRAMAS.find((d) => d.id === id);
  const epNum = parseInt(episode ?? '1', 10);
  const episodes = drama ? getEpisodes(drama.id) : [];
  const currentEp = episodes.find((e) => e.episodeNumber === epNum) ?? episodes[0];

  const [isPlaying, setIsPlaying] = useState(true);
  const [showControls, setShowControls] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const progressValue = useSharedValue(0);
  const controlsTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const barWidth = screenWidth - 32;

  const progressBarStyle = useAnimatedStyle(() => ({
    width: progressValue.value * barWidth,
  }));

  const saveProgress = useCallback(() => {
    if (drama) {
      updateProgress(drama.id, epNum, progressValue.value);
    }
  }, [drama, epNum, updateProgress, progressValue]);

  useEffect(() => {
    progressValue.value = 0;
    if (isPlaying) {
      progressValue.value = withTiming(1, {
        duration: (EPISODE_DURATION_SECONDS / speed) * 1000,
      });
    }
    return () => {
      cancelAnimation(progressValue);
      saveProgress();
    };
  }, [isPlaying, speed]);

  useEffect(() => {
    if (showControls) {
      if (controlsTimer.current) clearTimeout(controlsTimer.current);
      controlsTimer.current = setTimeout(() => setShowControls(false), 3000);
    }
    return () => {
      if (controlsTimer.current) clearTimeout(controlsTimer.current);
    };
  }, [showControls]);

  const handleTap = () => {
    setShowControls((v) => !v);
    setShowSpeedMenu(false);
  };

  const handlePlayPause = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsPlaying((v) => {
      if (!v) {
        progressValue.value = withTiming(1, {
          duration: (1 - progressValue.value) * (EPISODE_DURATION_SECONDS / speed) * 1000,
        });
      } else {
        cancelAnimation(progressValue);
      }
      return !v;
    });
    setShowControls(true);
  };

  const handleSeekForward = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const jump = 15 / EPISODE_DURATION_SECONDS;
    const newVal = Math.min(1, progressValue.value + jump);
    cancelAnimation(progressValue);
    progressValue.value = newVal;
    if (isPlaying) {
      progressValue.value = withTiming(1, {
        duration: (1 - newVal) * (EPISODE_DURATION_SECONDS / speed) * 1000,
      });
    }
  };

  const handleSeekBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const jump = 15 / EPISODE_DURATION_SECONDS;
    const newVal = Math.max(0, progressValue.value - jump);
    cancelAnimation(progressValue);
    progressValue.value = newVal;
    if (isPlaying) {
      progressValue.value = withTiming(1, {
        duration: (1 - newVal) * (EPISODE_DURATION_SECONDS / speed) * 1000,
      });
    }
  };

  const handleNextEpisode = () => {
    const nextEp = episodes.find((e) => e.episodeNumber === epNum + 1);
    if (nextEp) {
      saveProgress();
      router.replace(`/player/${id}?episode=${epNum + 1}`);
    }
  };

  const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2];
  const topPad = Platform.OS === 'web' ? 67 + insets.top : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 + insets.bottom : insets.bottom;

  if (!drama || !currentEp) return null;

  return (
    <View style={styles.container}>
      <StatusBar style="light" hidden />

      <TouchableWithoutFeedback onPress={handleTap}>
        <View style={styles.videoArea}>
          <View style={styles.videoBg}>
            <View style={styles.cinemaLines}>
              {Array.from({ length: 12 }).map((_, i) => (
                <View key={i} style={styles.cinemaLine} />
              ))}
            </View>
            <Text style={styles.watermark}>{drama.title.toUpperCase()}</Text>
          </View>
        </View>
      </TouchableWithoutFeedback>

      {showControls && (
        <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
          <View style={[styles.topBar, { paddingTop: topPad + 8 }]}>
            <TouchableOpacity onPress={() => { saveProgress(); router.back(); }} hitSlop={8}>
              <Ionicons name="chevron-down" size={28} color="#fff" />
            </TouchableOpacity>
            <View style={styles.epInfo}>
              <Text style={styles.epInfoTitle} numberOfLines={1}>{drama.title}</Text>
              <Text style={styles.epInfoSub}>Ep {epNum} · {currentEp.title}</Text>
            </View>
            <TouchableOpacity onPress={() => setShowSpeedMenu((v) => !v)} hitSlop={8}>
              <Text style={styles.speedBtn}>{speed}x</Text>
            </TouchableOpacity>
          </View>

          {showSpeedMenu && (
            <View style={[styles.speedMenu, { backgroundColor: colors.card }]}>
              {speeds.map((s) => (
                <TouchableOpacity
                  key={s}
                  onPress={() => { setSpeed(s); setShowSpeedMenu(false); }}
                  style={[
                    styles.speedItem,
                    s === speed && { backgroundColor: colors.primary + '33' },
                  ]}
                >
                  <Text style={[styles.speedItemText, { color: s === speed ? colors.primary : '#fff' }]}>
                    {s}x
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <View style={styles.centerControls}>
            <TouchableOpacity onPress={handleSeekBack} style={styles.seekBtn} hitSlop={12}>
              <MaterialCommunityIcons name="rewind-15" size={36} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity onPress={handlePlayPause} style={styles.playPauseBtn} hitSlop={12}>
              <Ionicons name={isPlaying ? 'pause' : 'play'} size={40} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleSeekForward} style={styles.seekBtn} hitSlop={12}>
              <MaterialCommunityIcons name="fast-forward-15" size={36} color="#fff" />
            </TouchableOpacity>
          </View>

          <View style={[styles.bottomControls, { paddingBottom: bottomPad + 16 }]}>
            <View style={styles.progressContainer}>
              <View style={[styles.progressTrack, { width: barWidth }]}>
                <Animated.View style={[styles.progressFill, progressBarStyle]} />
                <Animated.View style={[styles.progressThumb, progressBarStyle]} />
              </View>
              <View style={styles.progressLabels}>
                <Text style={styles.progressTime}>0:00</Text>
                <Text style={styles.progressTime}>{drama.episodeDuration}</Text>
              </View>
            </View>
            <View style={styles.bottomRow}>
              <TouchableOpacity onPress={() => {}} hitSlop={8}>
                <Feather name="lock" size={18} color="rgba(255,255,255,0.7)" />
              </TouchableOpacity>
              <TouchableOpacity onPress={handleNextEpisode} hitSlop={8} style={styles.nextBtn}>
                <Text style={styles.nextBtnText}>Next Episode</Text>
                <Ionicons name="play-skip-forward" size={16} color={colors.primary} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => {}} hitSlop={8}>
                <Feather name="list" size={18} color="rgba(255,255,255,0.7)" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  videoArea: {
    flex: 1,
  },
  videoBg: {
    flex: 1,
    backgroundColor: '#050505',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  cinemaLines: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    flexWrap: 'wrap',
    opacity: 0.03,
  },
  cinemaLine: {
    width: '100%',
    height: 1,
    backgroundColor: '#fff',
    marginVertical: 20,
  },
  watermark: {
    color: 'rgba(255,46,85,0.06)',
    fontSize: 64,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 8,
    textAlign: 'center',
  },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: 'rgba(0,0,0,0.6)',
    gap: 12,
  },
  epInfo: {
    flex: 1,
  },
  epInfoTitle: {
    color: '#fff',
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: -0.2,
  },
  epInfoSub: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    marginTop: 1,
  },
  speedBtn: {
    color: '#fff',
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  speedMenu: {
    position: 'absolute',
    top: 80,
    right: 16,
    borderRadius: 12,
    overflow: 'hidden',
    zIndex: 100,
    minWidth: 80,
  },
  speedItem: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    alignItems: 'center',
  },
  speedItemText: {
    fontSize: 15,
    fontFamily: 'Inter_500Medium',
  },
  centerControls: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 48,
  },
  seekBtn: {
    opacity: 0.85,
  },
  playPauseBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  bottomControls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 10,
  },
  progressContainer: {
    gap: 6,
  },
  progressTrack: {
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: 3,
    overflow: 'visible',
  },
  progressFill: {
    position: 'absolute',
    height: 3,
    backgroundColor: '#FF2E55',
    borderRadius: 3,
  },
  progressThumb: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#FF2E55',
    top: -4.5,
    marginLeft: -6,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressTime: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 4,
  },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  nextBtnText: {
    color: '#FF2E55',
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
});
