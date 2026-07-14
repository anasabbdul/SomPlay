import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  Pressable,
  View,
  Alert,
  Image,
  FlatList,
  ListRenderItemInfo,
  useWindowDimensions,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useVideoPlayer, VideoView } from 'expo-video';
import { BlurView } from 'expo-blur';

import { DRAMAS, getEpisodes } from '@/constants/data';
import type { Drama, Episode } from '@/constants/data';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import SeekableProgressBar from '@/components/SeekableProgressBar';
import VideoErrorOverlay from '@/components/VideoErrorOverlay';
import EpisodeDrawer from '@/components/EpisodeDrawer';
import { usePlaybackPrefs } from '@/hooks/usePlaybackPrefs';
import { useI18n } from '@/hooks/useI18n';
import { shareDrama } from '@/utils/share';
import { promptEpisodeUnlock } from '@/utils/unlock';

function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(0)}K`;
  return String(n);
}

// -------------------------------------------------------------
// Individual Episode Player Item Component
// -------------------------------------------------------------
interface PlayerReelItemProps {
  drama: Drama;
  episode: Episode;
  isActive: boolean;
  itemHeight: number;
  itemWidth: number;
  episodes: Episode[];
  onOpenEpisodes: (ep: Episode) => void;
  onSeekInteractionChange?: (active: boolean) => void;
}

function PlayerReelItem({
  drama,
  episode,
  isActive,
  itemHeight,
  itemWidth,
  episodes,
  onOpenEpisodes,
  onSeekInteractionChange,
}: PlayerReelItemProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    isFavorite,
    toggleFavorite,
    getProgress,
    updateProgress,
    canAccessEpisode,
    isLiked: isDramaLiked,
    toggleLike,
    unlockEpisodeWithCoins,
    coins,
  } = useApp();
  const prefs = usePlaybackPrefs(drama.id);
  const { t } = useI18n();

  const liked = isDramaLiked(drama.id);
  const stableLikes = Math.max(
    1200,
    Math.round(
      (parseFloat(drama.views) || 1) *
        (drama.views.toUpperCase().includes('M') ? 1_000_000 : drama.views.toUpperCase().includes('K') ? 1_000 : 1) *
        0.08,
    ),
  );
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(prefs.startMuted);
  const [likesCount, setLikesCount] = useState(stableLikes + (liked ? 1 : 0));
  const [isLiked, setIsLiked] = useState(liked);
  const [wifiBlocked, setWifiBlocked] = useState(false);
  const wifiPrompted = useRef(false);
  const [progress, setProgress] = useState(0);
  const [hasError, setHasError] = useState(false);
  const [isSeeking, setIsSeeking] = useState(false);
  const [duration, setDuration] = useState(0);

  const heartScale = useSharedValue(0);
  const heartOpacity = useSharedValue(0);
  const playPauseScale = useSharedValue(1);
  const playPauseOpacity = useSharedValue(0);
  const lastTap = useRef(0);
  const didSeek = useRef(false);
  const progressRef = useRef(0);
  const lockPrompted = useRef(false);

  const saved = isFavorite(drama.id);
  const unlocked = canAccessEpisode(episode.isLocked, episode.id);
  const videoSource = prefs.videoSource;

  useEffect(() => {
    setIsLiked(liked);
  }, [liked]);

  useEffect(() => {
    setIsMuted(prefs.startMuted);
  }, [prefs.startMuted, episode.id]);

  const player = useVideoPlayer(videoSource, (playerInstance) => {
    playerInstance.loop = true;
    playerInstance.muted = isMuted;
    // Don't auto-play here — the isActive effect owns play/pause
  });

  useEffect(() => {
    player.muted = isMuted;
  }, [isMuted, player]);

  useEffect(() => {
    const sub = player.addListener('statusChange', ({ status, error }) => {
      if (status === 'error' || error) setHasError(true);
      else if (status === 'readyToPlay') setHasError(false);
    });
    return () => sub.remove();
  }, [player]);

  const askUnlock = useCallback(() => {
    player.pause();
    setIsPlaying(false);
    promptEpisodeUnlock({
      episodeId: episode.id,
      isLocked: episode.isLocked,
      title: `EP ${episode.episodeNumber} locked`,
      coins,
      unlockEpisodeWithCoins,
      onUnlocked: () => {
        setIsPlaying(true);
        try {
          player.play();
        } catch {
          /* recycled */
        }
      },
    });
  }, [player, episode.id, episode.isLocked, episode.episodeNumber, coins, unlockEpisodeWithCoins]);

  // Block locked episodes for non-premium users (offer coin unlock)
  useEffect(() => {
    if (unlocked) {
      lockPrompted.current = false;
      return;
    }
    if (isActive && !unlocked && !lockPrompted.current) {
      lockPrompted.current = true;
      askUnlock();
    }
  }, [isActive, unlocked, askUnlock]);

  // Wi‑Fi-only preference: demo app uses local video, so we warn once instead of hard-blocking.
  useEffect(() => {
    if (!prefs.wifiOnlyStream || !isActive || wifiPrompted.current) return;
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
      'Cellular streaming is off in Settings. This demo still plays a local clip — continue, or turn cellular streaming back on.',
      [
        {
          text: 'Keep paused',
          style: 'cancel',
        },
        {
          text: 'Continue anyway',
          onPress: () => {
            setWifiBlocked(false);
            if (unlocked) {
              setIsPlaying(true);
              try {
                player.play();
              } catch {
                /* recycled */
              }
            }
          },
        },
      ],
    );
  }, [prefs.wifiOnlyStream, isActive, player, unlocked]);

  // Pause / Play based on viewable status + screen focus
  useEffect(() => {
    if (!unlocked || hasError || wifiBlocked) {
      try {
        player.pause();
      } catch {
        /* recycled */
      }
      return;
    }
    if (isActive) {
      if (isPlaying) {
        try {
          player.play();
        } catch {
          /* recycled */
        }
      } else {
        try {
          player.pause();
        } catch {
          /* recycled */
        }
      }
    } else {
      try {
        player.pause();
      } catch {
        /* recycled */
      }
    }
  }, [isActive, isPlaying, player, unlocked, hasError, wifiBlocked]);

  // Always stop audio/video if this instance unmounts (leaving player screen)
  useEffect(() => {
    return () => {
      try {
        player.pause();
      } catch {
        /* already released */
      }
    };
  }, [player]);

  // Resume mid-episode once when this item becomes active
  useEffect(() => {
    if (!isActive || !unlocked) {
      didSeek.current = false;
      return;
    }
    const savedProgress = getProgress(drama.id);
    if (
      !savedProgress ||
      savedProgress.episodeNumber !== episode.episodeNumber ||
      savedProgress.progress < 0.02 ||
      savedProgress.progress > 0.95
    ) {
      return;
    }

    const trySeek = () => {
      if (didSeek.current) return;
      const dur = player.duration;
      if (dur > 0) {
        player.currentTime = savedProgress.progress * dur;
        didSeek.current = true;
      }
    };

    trySeek();
    const sub = player.addListener('statusChange', trySeek);
    return () => sub.remove();
  }, [isActive, unlocked, drama.id, episode.episodeNumber, getProgress, player]);

  // Explicit Play To End Loop Listener
  useEffect(() => {
    const endSubscription = player.addListener('playToEnd', () => {
      player.currentTime = 0;
      if (isActive && isPlaying && unlocked) {
        player.play();
      }
      setProgress(0);
      progressRef.current = 0;
      updateProgress(drama.id, episode.episodeNumber, 0.99);
    });
    return () => {
      endSubscription.remove();
    };
  }, [player, drama.id, episode.episodeNumber, updateProgress, isActive, isPlaying, unlocked]);

  // Robust Interval Progress Poller + persistence
  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval> | undefined;
    if (isActive && isPlaying && unlocked && !isSeeking) {
      intervalId = setInterval(() => {
        const dur = player.duration;
        if (dur > 0) {
          const ratio = player.currentTime / dur;
          setDuration(dur);
          setProgress(ratio);
          progressRef.current = ratio;
        }
      }, 250);
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isActive, isPlaying, player, unlocked, isSeeking]);

  useEffect(() => {
    if (!isActive || !unlocked) return;
    const saveId = setInterval(() => {
      if (progressRef.current > 0.01) {
        updateProgress(drama.id, episode.episodeNumber, progressRef.current);
      }
    }, 2000);
    return () => {
      clearInterval(saveId);
      if (progressRef.current > 0.01) {
        updateProgress(drama.id, episode.episodeNumber, progressRef.current);
      }
    };
  }, [isActive, unlocked, drama.id, episode.episodeNumber, updateProgress]);

  const handleSeek = useCallback(
    (ratio: number) => {
      if (!unlocked) return;
      const dur = player.duration;
      if (!(dur > 0)) return;
      try {
        player.currentTime = ratio * dur;
      } catch {
        /* ignore */
      }
      setProgress(ratio);
      progressRef.current = ratio;
    },
    [player, unlocked],
  );

  const heartStyle = useAnimatedStyle(() => ({
    transform: [{ scale: heartScale.value }],
    opacity: heartOpacity.value,
  }));
  const playPauseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: playPauseScale.value }],
    opacity: playPauseOpacity.value,
  }));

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
    if (!unlocked) {
      askUnlock();
      return;
    }
    if (wifiBlocked) {
      setWifiBlocked(false);
    }
    setIsPlaying((p) => {
      const next = !p;
      if (next) {
        player.play();
      } else {
        player.pause();
      }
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
  }, [triggerLike, player, unlocked, askUnlock, wifiBlocked]);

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

  return (
    <View style={[styles.itemContainer, { height: itemHeight, width: itemWidth }]}>
      <Pressable onPress={handleTap} style={styles.videoPressable}>
        {/* Opaque black behind everything */}
        <View style={styles.videoBase} pointerEvents="none" />

        <View style={styles.videoClip}>
          <VideoView
            style={styles.videoBleed}
            player={player}
            nativeControls={false}
            contentFit="cover"
          />
        </View>

        <LinearGradient
          colors={['rgba(0,0,0,0.45)', 'transparent', 'rgba(0,0,0,0.85)']}
          locations={[0, 0.42, 1]}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />

        {/* Wide solid side covers — hides VideoView / slide hairlines */}
        <View style={styles.edgeMaskLeft} pointerEvents="none" />
        <View style={styles.edgeMaskRight} pointerEvents="none" />

        {hasError && unlocked && (
          <VideoErrorOverlay
            onRetry={() => {
              if (!unlocked) {
                askUnlock();
                return;
              }
              setHasError(false);
              try {
                player.currentTime = 0;
                player.play();
              } catch {}
              setIsPlaying(true);
            }}
          />
        )}

        {!unlocked && (
          <View style={styles.lockOverlay} pointerEvents="box-none">
            <View style={styles.lockCard}>
              <Feather name="lock" size={28} color="#FFB800" />
              <Text style={styles.lockTitle}>Episode locked</Text>
              <Text style={styles.lockBody}>
                Unlock with coins or go VIP to watch this episode.
              </Text>
              <TouchableOpacity style={styles.lockBtn} onPress={askUnlock} activeOpacity={0.85}>
                <Text style={styles.lockBtnText}>Unlock</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {!isPlaying && (
          <View style={[styles.topRow, { paddingTop: topPad + 12 }]} pointerEvents="box-none">
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.backButton}
              activeOpacity={0.8}
            >
              <Feather name="chevron-left" size={26} color="#fff" />
            </TouchableOpacity>

            <View style={styles.playsMeta} pointerEvents="none">
              <Ionicons name="play" size={11} color="rgba(255,255,255,0.75)" />
              <Text style={styles.playsCount}>
                EP {episode.episodeNumber}  ·  {episode.views} plays
              </Text>
            </View>
          </View>
        )}

        {/* HUD Bottom Content Area */}
        <View
          style={[styles.bottomContainer, { bottom: bottomPad + 58 }]}
          pointerEvents="box-none"
        >
          {/* Borderless Floating Info Column */}
          <View style={styles.floatingInfoColumn}>
            {!isPlaying && (
              <>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => router.push(`/drama/${drama.id}`)}
                  style={styles.titleContainer}
                >
                  <Text style={styles.showTitle} numberOfLines={1}>{drama.title}</Text>
                  <Feather name="chevron-right" size={16} color="#fff" style={styles.titleChevron} />
                </TouchableOpacity>

                <View style={styles.descBlock}>
                  <Text style={styles.showDesc} numberOfLines={3}>
                    {drama.description}
                  </Text>
                </View>
              </>
            )}
          </View>

          {/* Floating Actions Sidebar (Only when paused) */}
          {!isPlaying && (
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
                label={saved ? t('saved') : t('save')}
                active={saved}
                activeColor="#FFB800"
              />

              <ActionButton
                onPress={handleShare}
                icon={<Feather name="share-2" size={31} color="#fff" />}
                label={t('share')}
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
            </View>
          )}
        </View>

        {/* Double-Tap Flame Burst */}
        <Animated.View style={[styles.heartBurst, heartStyle]} pointerEvents="none">
          <Ionicons name="flame" size={90} color="#FF7A00" />
        </Animated.View>

        {/* Play Icon Overlay when Paused */}
        {!isPlaying && unlocked && !wifiBlocked && (
          <View style={styles.playOverlay} pointerEvents="none">
            <View style={styles.playOverlayCircle}>
              <Ionicons name="play" size={28} color="#fff" style={{ marginLeft: 3 }} />
            </View>
          </View>
        )}
      </Pressable>

      {/* Episodes Quick Bar */}
      <BlurView intensity={25} tint="dark" style={[styles.playingBottomBar, { bottom: 0, height: 52 + bottomPad, paddingBottom: bottomPad }]}>
        {/* Progress Line on top of the bar — hold & drag to seek */}
        <SeekableProgressBar
          progress={progress}
          duration={duration > 0 ? duration : player.duration || 0}
          onSeek={handleSeek}
          onSeekStart={() => {
            setIsSeeking(true);
            onSeekInteractionChange?.(true);
          }}
          onSeekEnd={(ratio) => {
            setIsSeeking(false);
            onSeekInteractionChange?.(false);
            if (ratio > 0.01) {
              updateProgress(drama.id, episode.episodeNumber, ratio);
            }
          }}
          trackColor="rgba(255,255,255,0.2)"
          trackHeight={3}
          hitSlopHeight={24}
          style={styles.playingProgressHit}
        />

        {/* Centered Episodes Button */}
        <TouchableOpacity
          onPress={() => onOpenEpisodes(episode)}
          style={styles.playingEpisodesBtn}
          activeOpacity={0.7}
        >
          <Text style={styles.playingEpisodesText}>EP {episode.episodeNumber} / {drama.episodeCount}</Text>
          <Feather name="chevron-up" size={13} color="#FFB800" />
        </TouchableOpacity>
      </BlurView>
    </View>
  );
}

// -------------------------------------------------------------
// Parent Player Screen Component
// -------------------------------------------------------------
export default function PlayerScreen() {
  const { id, episode } = useLocalSearchParams<{ id: string; episode?: string }>();
  const { height: screenHeight, width: screenWidth } = useWindowDimensions();
  const flatListRef = useRef<FlatList<Episode>>(null);
  const { canAccessEpisode, unlockEpisodeWithCoins, coins } = useApp();

  const drama = DRAMAS.find((d) => d.id === id);
  const epNum = parseInt(episode ?? '1', 10);
  const episodes = drama ? getEpisodes(drama.id) : [];

  const [currentIndex, setCurrentIndex] = useState(epNum - 1);
  const [showEpisodes, setShowEpisodes] = useState(false);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [isFocused, setIsFocused] = useState(true);

  useFocusEffect(
    useCallback(() => {
      setIsFocused(true);
      return () => {
        setIsFocused(false);
      };
    }, []),
  );

  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 50 });
  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: Array<{ index: number | null }> }) => {
      if (viewableItems.length > 0 && viewableItems[0].index !== null) {
        setCurrentIndex(viewableItems[0].index);
      }
    },
    [],
  );

  const handleSeekInteractionChange = useCallback((active: boolean) => {
    setIsScrubbing(active);
    // Lock native scroll immediately — don't wait for React re-render
    const list = flatListRef.current as unknown as {
      getNativeScrollRef?: () => { setNativeProps?: (p: object) => void };
      setNativeProps?: (p: object) => void;
    } | null;
    const native =
      list?.getNativeScrollRef?.() ??
      list;
    native?.setNativeProps?.({ scrollEnabled: !active });
  }, []);

  const handleEpisodeSelect = (ep: Episode) => {
    setShowEpisodes(false);
    const go = () => {
      const idx = episodes.findIndex((e) => e.episodeNumber === ep.episodeNumber);
      if (idx !== -1 && flatListRef.current) {
        flatListRef.current.scrollToIndex({ index: idx, animated: false });
        setCurrentIndex(idx);
      }
    };
    promptEpisodeUnlock({
      episodeId: ep.id,
      isLocked: !canAccessEpisode(ep.isLocked, ep.id),
      title: `EP ${ep.episodeNumber} locked`,
      coins,
      unlockEpisodeWithCoins,
      onUnlocked: go,
    });
  };

  const renderItem = useCallback(
    ({ item, index }: ListRenderItemInfo<Episode>) => {
      if (!drama) return null;
      return (
        <PlayerReelItem
          drama={drama}
          episode={item}
          isActive={isFocused && index === currentIndex}
          itemHeight={screenHeight}
          itemWidth={screenWidth}
          episodes={episodes}
          onOpenEpisodes={() => setShowEpisodes(true)}
          onSeekInteractionChange={handleSeekInteractionChange}
        />
      );
    },
    [currentIndex, screenHeight, screenWidth, drama, episodes, handleSeekInteractionChange, isFocused],
  );

  const getItemLayout = useCallback(
    (_: unknown, index: number) => ({
      length: screenHeight,
      offset: screenHeight * index,
      index,
    }),
    [screenHeight],
  );

  const keyExtractor = useCallback((item: Episode) => item.id, []);

  if (!drama) return null;

  return (
    <View style={[styles.container, { width: screenWidth }]}>
      <FlatList
        ref={flatListRef}
        style={[styles.list, { width: screenWidth }]}
        data={episodes}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        getItemLayout={getItemLayout}
        pagingEnabled
        snapToInterval={screenHeight}
        snapToAlignment="start"
        decelerationRate="fast"
        showsVerticalScrollIndicator={false}
        disableIntervalMomentum
        scrollEnabled={!isScrubbing}
        bounces={false}
        overScrollMode="never"
        viewabilityConfig={viewabilityConfig.current}
        onViewableItemsChanged={onViewableItemsChanged}
        initialScrollIndex={epNum - 1}
        removeClippedSubviews={Platform.OS !== 'web'}
        contentContainerStyle={{ flexGrow: 0, backgroundColor: '#000000' }}
      />

      {showEpisodes && (
        <EpisodeDrawer
          visible={showEpisodes}
          drama={drama}
          currentEpisode={episodes[currentIndex] ?? episodes[0]}
          onClose={() => setShowEpisodes(false)}
          onSelectEpisode={handleEpisodeSelect}
        />
      )}
    </View>
  );
}

// -------------------------------------------------------------
// Action Button Helper Sub-Component
// -------------------------------------------------------------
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
      <View style={styles.iconCircle}>
        {icon}
      </View>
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
    width: '100%',
    backgroundColor: '#000000',
    overflow: 'hidden',
  },
  list: {
    flex: 1,
    width: '100%',
    backgroundColor: '#000000',
  },
  itemContainer: {
    backgroundColor: '#000000',
    overflow: 'hidden',
  },
  videoPressable: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000000',
    overflow: 'hidden',
  },
  videoClip: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000000',
    overflow: 'hidden',
  },
  videoBase: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000000',
  },
  videoBleed: {
    position: 'absolute',
    // Overscan past every edge so native video seams never paint into view
    top: -8,
    right: -14,
    bottom: -8,
    left: -14,
    backgroundColor: '#000000',
    transform: [{ scale: 1.04 }],
  },
  edgeMaskLeft: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: 8,
    backgroundColor: '#000000',
    zIndex: 12,
  },
  edgeMaskRight: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
    width: 8,
    backgroundColor: '#000000',
    zIndex: 12,
  },
  topRow: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderWidth: 0.8,
    borderColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playsMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  playsCount: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 12,
    lineHeight: 16,
    fontFamily: 'Inter_600SemiBold',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
    includeFontPadding: false,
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
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
    marginBottom: 6,
  },
  showTitle: {
    color: '#fff',
    fontSize: 17,
    fontFamily: 'Inter_600SemiBold',
    flexShrink: 1,
  },
  titleChevron: {
    marginLeft: 3,
    opacity: 0.8,
  },
  descBlock: {
    marginBottom: 8,
  },
  showDesc: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12.5,
    fontFamily: 'Inter_400Regular',
    lineHeight: 17,
  },
  progressRow: {
    marginTop: 4,
    marginBottom: 21,
  },
  progressTrack: {
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: '#ffffff',
    borderRadius: 2,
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
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  actionLabel: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 10.5,
    fontFamily: 'Inter_600SemiBold',
    textAlign: 'center',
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
  lockOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 28,
  },
  lockCard: {
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 24,
    paddingVertical: 22,
    borderRadius: 18,
    backgroundColor: 'rgba(18,18,18,0.92)',
    borderWidth: 1,
    borderColor: 'rgba(255,184,0,0.28)',
    maxWidth: 280,
  },
  lockTitle: {
    color: '#fff',
    fontSize: 17,
    fontFamily: 'Inter_700Bold',
  },
  lockBody: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    lineHeight: 18,
  },
  lockBtn: {
    marginTop: 6,
    backgroundColor: '#FFB800',
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: 22,
  },
  lockBtnText: {
    color: '#111',
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
  },
  heartBurst: {
    position: 'absolute',
    alignSelf: 'center',
    top: '35%',
  },
  playingBottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 52,
    backgroundColor: 'rgba(0,0,0,0.65)',
    borderTopWidth: 0.8,
    borderTopColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 25,
  },
  playingProgressHit: {
    position: 'absolute',
    top: -10,
    left: 0,
    right: 0,
    zIndex: 30,
  },
  playingEpisodesBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginTop: 4,
  },
  playingEpisodesText: {
    color: '#FFB800',
    fontSize: 12.8,
    fontFamily: 'Inter_700Bold',
    marginRight: 4,
    letterSpacing: 0.3,
  },
});
