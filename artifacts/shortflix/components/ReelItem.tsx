import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useVideoPlayer, VideoView } from 'expo-video';

import { useApp } from '@/context/AppContext';
import type { ReelData } from '@/constants/data';
import SeekableProgressBar from '@/components/SeekableProgressBar';
import VideoErrorOverlay from '@/components/VideoErrorOverlay';
import { usePlaybackPrefs } from '@/hooks/usePlaybackPrefs';
import { shareDrama } from '@/utils/share';
import { useEpisodeUnlock } from '@/utils/unlock';

interface ReelItemProps {
  data: ReelData;
  isActive: boolean;
  itemHeight: number;
  /** Locks parent FlatList scroll while scrubbing. */
  onSeekInteractionChange?: (active: boolean) => void;
}

function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(0)}K`;
  return String(n);
}

/** Film-discovery reel. Episodes live only in Watch Full Series / player. */
const WATCH_REWARD_SECONDS = 10;

export default function ReelItem({
  data,
  isActive,
  itemHeight,
  onSeekInteractionChange,
}: ReelItemProps) {
  const { drama, likes: initialLikes, hashtags } = data;
  const insets = useSafeAreaInsets();
  const {
    isFavorite,
    toggleFavorite,
    getProgress,
    isLiked: isDramaLiked,
    toggleLike,
    claimWatchReward,
    hasWatchReward,
  } = useApp();

  const liked = isDramaLiked(drama.id);
  const prefs = usePlaybackPrefs(drama.id);
  const { openEpisodeWithUnlock } = useEpisodeUnlock();
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(prefs.startMuted);
  const [likesCount, setLikesCount] = useState(initialLikes + (liked ? 1 : 0));
  const [isLiked, setIsLiked] = useState(liked);
  const [isDescExpanded, setIsDescExpanded] = useState(false);
  const [progress, setProgress] = useState(0);
  const [hasError, setHasError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const [wifiBlocked, setWifiBlocked] = useState(false);
  const [isSeeking, setIsSeeking] = useState(false);
  const [duration, setDuration] = useState(0);

  const heartScale = useSharedValue(0);
  const heartOpacity = useSharedValue(0);
  const playPauseScale = useSharedValue(1);
  const playPauseOpacity = useSharedValue(0);
  const rotation = useSharedValue(0);

  const lastTap = useRef(0);
  const wifiPrompted = useRef(false);
  const watchSeconds = useRef(0);
  const rewardPrompted = useRef(false);
  const saved = isFavorite(drama.id);
  const videoSource = prefs.videoSource;
  const watchRewardKey = `plays:${drama.id}`;

  useEffect(() => {
    setIsLiked(liked);
    setLikesCount(initialLikes + (liked ? 1 : 0));
  }, [liked, initialLikes]);

  useEffect(() => {
    setIsMuted(prefs.startMuted);
  }, [prefs.startMuted, drama.id]);

  useEffect(() => {
    setHasError(false);
    watchSeconds.current = 0;
    rewardPrompted.current = false;
  }, [drama.id]);

  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval> | undefined;
    if (isActive && isPlaying && !wifiBlocked && !hasError) {
      intervalId = setInterval(() => {
        watchSeconds.current += 1;
        if (
          watchSeconds.current >= WATCH_REWARD_SECONDS &&
          !rewardPrompted.current &&
          !hasWatchReward(watchRewardKey)
        ) {
          rewardPrompted.current = true;
          const result = claimWatchReward(watchRewardKey);
          if (result.ok) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            Alert.alert('Coins earned', `+${result.amount} coins for watching this trailer.`);
          }
        }
      }, 1000);
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [
    isActive,
    isPlaying,
    wifiBlocked,
    hasError,
    watchRewardKey,
    claimWatchReward,
    hasWatchReward,
  ]);

  const player = useVideoPlayer(videoSource, (playerInstance) => {
    playerInstance.loop = true;
    playerInstance.muted = isMuted;
    // Don't autoplay here — only the active reel should play (avoids scroll errors).
  });

  useEffect(() => {
    player.muted = isMuted;
  }, [isMuted, player]);

  useEffect(() => {
    const sub = player.addListener('statusChange', ({ status, error }) => {
      if (!isActive) return;
      if (status === 'error' || error) {
        setHasError(true);
      } else if (status === 'readyToPlay') {
        setHasError(false);
      }
    });
    return () => sub.remove();
  }, [player, retryKey, isActive]);

  useEffect(() => {
    if (prefs.wifiOnlyStream && isActive && !wifiPrompted.current) {
      wifiPrompted.current = true;
      setWifiBlocked(true);
      setIsPlaying(false);
      try {
        player.pause();
      } catch {
        /* recycled */
      }
      Alert.alert(
        'Wi‑Fi only is on',
        'Cellular streaming is off in Settings. This demo uses a local clip — continue watching, or enable cellular streaming.',
        [
          { text: 'Keep paused', style: 'cancel' },
          {
            text: 'Continue anyway',
            onPress: () => {
              setWifiBlocked(false);
              setIsPlaying(true);
            },
          },
        ],
      );
    }
  }, [prefs.wifiOnlyStream, isActive, player]);

  useEffect(() => {
    if (wifiBlocked) {
      player.pause();
      return;
    }
    if (isActive && isPlaying && !hasError) {
      try {
        player.play();
      } catch {
        setHasError(true);
      }
    } else {
      try {
        player.pause();
      } catch {
        /* player may already be released while recycling */
      }
    }
  }, [isActive, isPlaying, player, hasError, wifiBlocked]);

  useEffect(() => {
    if (isActive && isPlaying) {
      rotation.value = withRepeat(
        withTiming(360, { duration: 12000, easing: Easing.linear }),
        -1,
        false,
      );
    } else {
      cancelAnimation(rotation);
    }
  }, [isActive, isPlaying]);

  useEffect(() => {
    const endSubscription = player.addListener('playToEnd', () => {
      player.currentTime = 0;
      player.play();
      setProgress(0);
    });
    return () => {
      endSubscription.remove();
    };
  }, [player]);

  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval> | undefined;
    if (isActive && isPlaying && !isSeeking) {
      intervalId = setInterval(() => {
        const dur = player.duration;
        if (dur > 0) {
          setDuration(dur);
          setProgress(player.currentTime / dur);
        }
      }, 250);
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isActive, isPlaying, player, isSeeking]);

  const handleSeek = useCallback(
    (ratio: number) => {
      const dur = player.duration;
      if (!(dur > 0)) return;
      try {
        player.currentTime = ratio * dur;
      } catch {
        /* ignore seek while player recycling */
      }
      setProgress(ratio);
    },
    [player],
  );

  const heartStyle = useAnimatedStyle(() => ({
    transform: [{ scale: heartScale.value }],
    opacity: heartOpacity.value,
  }));
  const playPauseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: playPauseScale.value }],
    opacity: playPauseOpacity.value,
  }));
  const rotationStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  const openFullSeries = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    player.pause();
    const resume = getProgress(drama.id);
    const episode = resume?.episodeNumber ?? 1;
    openEpisodeWithUnlock(drama.id, episode);
  }, [drama.id, getProgress, player, openEpisodeWithUnlock]);

  const openFilmDetails = useCallback(() => {
    player.pause();
    router.push(`/drama/${drama.id}`);
  }, [drama.id, player]);

  const triggerLike = useCallback(() => {
    if (!isLiked) {
      toggleLike(drama.id);
      setIsLiked(true);
      setLikesCount((n) => n + 1);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    heartScale.value = withSequence(
      withSpring(1.3, { damping: 6, stiffness: 200 }),
      withTiming(1, { duration: 200 }),
      withDelay(400, withTiming(0, { duration: 300 })),
    );
    heartOpacity.value = withSequence(
      withTiming(1, { duration: 100 }),
      withDelay(500, withTiming(0, { duration: 300 })),
    );
  }, [isLiked, drama.id, toggleLike]);

  const handleTap = useCallback(() => {
    const now = Date.now();
    const delta = now - lastTap.current;
    lastTap.current = now;
    if (delta < 300) {
      triggerLike();
      return;
    }
    setIsPlaying((p) => {
      const next = !p;
      playPauseScale.value = withSequence(
        withSpring(1.3, { damping: 8 }),
        withTiming(1, { duration: 150 }),
      );
      playPauseOpacity.value = withSequence(
        withTiming(1, { duration: 80 }),
        withDelay(600, withTiming(0, { duration: 300 })),
      );
      return next;
    });
  }, [triggerLike]);

  const handleLikePress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const nowLiked = toggleLike(drama.id);
    setIsLiked(nowLiked);
    setLikesCount((n) => (nowLiked ? n + 1 : Math.max(0, n - 1)));
  }, [drama.id, toggleLike]);

  const handleSave = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleFavorite(drama.id);
  }, [drama.id, toggleFavorite]);

  const handleShare = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const result = await shareDrama(drama.title, drama.id);
    if (result === 'copied') {
      Alert.alert('Link copied', 'Share link copied — paste it anywhere to send this series.');
    } else if (result === 'failed') {
      Alert.alert('Share', 'Couldn’t open share. Try again in a moment.');
    }
  }, [drama.id, drama.title]);

  const topPad = Platform.OS === 'web' ? insets.top : insets.top + 4;
  const bottomPad = Platform.OS === 'web' ? insets.bottom : insets.bottom + 8;
  const filmMeta = `${drama.episodeCount} EPS  ·  ${drama.genres.slice(0, 2).join(' · ')}`;

  return (
    <View style={[styles.container, { height: itemHeight }]} key={`reel-${drama.id}-${retryKey}`}>
      <Pressable onPress={handleTap} style={StyleSheet.absoluteFill}>
        <VideoView
          style={StyleSheet.absoluteFill}
          player={player}
          nativeControls={false}
          contentFit="cover"
        />

        <LinearGradient
          colors={['rgba(0,0,0,0.4)', 'transparent', 'rgba(0,0,0,0.8)']}
          locations={[0, 0.4, 1]}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />

        {hasError && isActive && (
          <VideoErrorOverlay
            onRetry={() => {
              setHasError(false);
              setRetryKey((k) => k + 1);
              try {
                player.currentTime = 0;
                player.play();
              } catch {
                /* remount via retryKey for VideoView parent */
              }
              setIsPlaying(true);
            }}
          />
        )}

        {wifiBlocked && (
          <View style={styles.wifiGate}>
            <Feather name="wifi-off" size={22} color="#fff" />
            <Text style={styles.wifiTitle}>Wi‑Fi only streaming</Text>
            <Text style={styles.wifiDesc}>
              Wi‑Fi only is on in Settings. Continue on this network for the demo, or turn it off later.
            </Text>
            <TouchableOpacity
              style={styles.wifiBtn}
              onPress={() => {
                setWifiBlocked(false);
                setIsPlaying(true);
              }}
            >
              <Text style={styles.wifiBtnText}>Continue</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={[styles.topRow, { paddingTop: topPad + 12 }]} pointerEvents="box-none">
          <Text style={styles.logoPlays}>SomPlay</Text>
          <View style={styles.playsMeta}>
            <Ionicons name="play" size={11} color="rgba(255,255,255,0.75)" />
            <Text style={styles.playsCount}>{drama.views} plays</Text>
          </View>
        </View>

        <View
          style={[
            styles.bottomContainer,
            { bottom: bottomPad + (Platform.OS === 'web' ? 68 : 64) },
          ]}
          pointerEvents="box-none"
        >
          <View style={styles.floatingInfoColumn}>
            <TouchableOpacity
              onPress={openFullSeries}
              style={styles.seriesLinkBtn}
              activeOpacity={0.8}
            >
              <Ionicons name="play-circle" size={14} color="#FFB800" />
              <Text style={styles.seriesLinkText}>Watch Full Series</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={openFilmDetails}
              style={styles.titleContainer}
            >
              <Text style={styles.showTitle} numberOfLines={1}>
                {drama.title}
              </Text>
              <Feather name="chevron-right" size={16} color="#fff" style={styles.titleChevron} />
            </TouchableOpacity>

            <Text style={styles.filmMeta}>{filmMeta}</Text>

            {hashtags.length > 0 && (
              <Text style={styles.hashtagRow} numberOfLines={1}>
                {hashtags.map((tag) => `#${tag}`).join('  ')}
              </Text>
            )}

            <TouchableOpacity
              onPress={() => setIsDescExpanded(!isDescExpanded)}
              activeOpacity={0.85}
              style={styles.descBlock}
            >
              <Text style={styles.showDesc} numberOfLines={isDescExpanded ? 5 : 2}>
                {drama.description}
              </Text>
              {drama.description.length > 60 && (
                <Text style={styles.expandLabel}>
                  {isDescExpanded ? 'Show less' : 'Read more...'}
                </Text>
              )}
            </TouchableOpacity>

            <View style={styles.progressRow}>
              <SeekableProgressBar
                progress={progress}
                duration={duration > 0 ? duration : player.duration || 0}
                onSeek={handleSeek}
                onSeekStart={() => {
                  setIsSeeking(true);
                  onSeekInteractionChange?.(true);
                }}
                onSeekEnd={() => {
                  setIsSeeking(false);
                  onSeekInteractionChange?.(false);
                }}
                trackHeight={3}
                hitSlopHeight={28}
              />
            </View>
          </View>

          <View style={styles.actionColumn} pointerEvents="box-none">
            <ActionButton
              onPress={handleLikePress}
              icon={
                <Ionicons
                  name={isLiked ? 'flame' : 'flame-outline'}
                  size={34}
                  color={isLiked ? '#FF7A00' : '#fff'}
                />
              }
              label={formatCount(likesCount)}
              active={isLiked}
              activeColor="#FF7A00"
            />

            <ActionButton
              onPress={handleSave}
              icon={
                <MaterialCommunityIcons
                  name={saved ? 'bookmark' : 'bookmark-outline'}
                  size={33}
                  color={saved ? '#FFB800' : '#fff'}
                />
              }
              label={saved ? 'Saved' : 'Save'}
              active={saved}
              activeColor="#FFB800"
            />

            <ActionButton
              onPress={handleShare}
              icon={<Feather name="share-2" size={31} color="#fff" />}
              label="Share"
            />

            <ActionButton
              onPress={() => {
                const nextMuted = !isMuted;
                setIsMuted(nextMuted);
                player.muted = nextMuted;
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              icon={
                <Ionicons
                  name={isMuted ? 'volume-mute' : 'volume-high'}
                  size={32}
                  color="#fff"
                />
              }
              label=""
            />

            <Animated.View style={[styles.miniPosterContainer, rotationStyle]}>
              <View style={[styles.miniPosterImage, { backgroundColor: drama.posterColors[0] }]} />
            </Animated.View>
          </View>
        </View>

        <Animated.View style={[styles.heartBurst, heartStyle]} pointerEvents="none">
          <Ionicons name="flame" size={90} color="#FF7A00" />
        </Animated.View>

        {!isPlaying && (
          <Animated.View style={[styles.playOverlay, playPauseStyle]} pointerEvents="none">
            <View style={styles.playOverlayCircle}>
              <Ionicons name="play" size={28} color="#fff" style={{ marginLeft: 3 }} />
            </View>
          </Animated.View>
        )}
      </Pressable>
    </View>
  );
}

interface ActionButtonProps {
  onPress: () => void;
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  activeColor?: string;
}

function ActionButton({ onPress, icon, label, active, activeColor }: ActionButtonProps) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.actionBtn} activeOpacity={0.7} hitSlop={4}>
      <View style={styles.iconCircle}>{icon}</View>
      {label ? (
        <Text style={[styles.actionLabel, active && activeColor ? { color: activeColor } : {}]}>
          {label}
        </Text>
      ) : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  topRow: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    zIndex: 20,
  },
  logoPlays: {
    color: '#fff',
    fontSize: 20,
    lineHeight: 22,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.5,
    includeFontPadding: false,
  },
  playsMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  playsCount: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 12,
    lineHeight: 22,
    fontFamily: 'Inter_600SemiBold',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
    includeFontPadding: false,
  },
  wifiGate: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.78)',
    gap: 8,
    paddingHorizontal: 32,
    zIndex: 25,
  },
  wifiTitle: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    marginTop: 4,
  },
  wifiDesc: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    lineHeight: 18,
  },
  wifiBtn: {
    marginTop: 10,
    backgroundColor: '#fff',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
  },
  wifiBtnText: {
    color: '#000',
    fontSize: 13,
    fontFamily: 'Inter_700Bold',
  },
  bottomContainer: {
    position: 'absolute',
    left: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    zIndex: 10,
  },
  floatingInfoColumn: {
    flex: 1,
    marginRight: 16,
    gap: 4,
    paddingLeft: 4,
  },
  seriesLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4.5,
    alignSelf: 'flex-start',
    marginBottom: 6,
    borderWidth: 0.5,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  seriesLinkText: {
    color: '#fff',
    fontSize: 11.5,
    fontFamily: 'Inter_600SemiBold',
    marginLeft: 5,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
    marginBottom: 2,
  },
  showTitle: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    flexShrink: 1,
  },
  titleChevron: {
    marginLeft: 3,
    opacity: 0.8,
  },
  filmMeta: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 11.5,
    fontFamily: 'Inter_500Medium',
    marginBottom: 2,
  },
  hashtagRow: {
    color: 'rgba(255,184,0,0.9)',
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 4,
    letterSpacing: 0.1,
  },
  descBlock: {
    gap: 2,
    marginBottom: 8,
  },
  showDesc: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12.5,
    fontFamily: 'Inter_400Regular',
    lineHeight: 17,
  },
  expandLabel: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 11.5,
    fontFamily: 'Inter_600SemiBold',
    marginTop: 1,
  },
  progressRow: {
    marginTop: 4,
    marginBottom: 14,
  },
  actionColumn: {
    width: 50,
    alignItems: 'center',
    gap: 16,
    zIndex: 12,
  },
  actionBtn: {
    alignItems: 'center',
    gap: 4,
  },
  iconCircle: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 10.5,
    fontFamily: 'Inter_600SemiBold',
    textAlign: 'center',
  },
  miniPosterContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#FFB800',
    overflow: 'hidden',
    marginTop: 6,
  },
  miniPosterImage: {
    width: '100%',
    height: '100%',
  },
  playOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.15)',
  },
  playOverlayCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(0,0,0,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  heartBurst: {
    position: 'absolute',
    alignSelf: 'center',
    top: '35%',
  },
});
