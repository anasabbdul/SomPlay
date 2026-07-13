import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  Pressable,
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

import CommentsSheet from '@/components/CommentsSheet';
import EpisodeDrawer from '@/components/EpisodeDrawer';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import type { Episode, ReelData } from '@/constants/data';

interface ReelItemProps {
  data: ReelData;
  isActive: boolean;
  itemHeight: number;
}

const EPISODE_SECS = 480;

function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(0)}K`;
  return String(n);
}

export default function ReelItem({ data, isActive, itemHeight }: ReelItemProps) {
  const { drama, episode, likes: initialLikes, comments, shares, hashtags, creator } = data;
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { isFavorite, toggleFavorite, updateProgress, getProgress } = useApp();

  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [likesCount, setLikesCount] = useState(initialLikes);
  const [isLiked, setIsLiked] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [showEpisodes, setShowEpisodes] = useState(false);
  const [isLongPressing, setIsLongPressing] = useState(false);

  const progressSV = useSharedValue(0);
  const heartScale = useSharedValue(0);
  const heartOpacity = useSharedValue(0);
  const scanlinePos = useSharedValue(0);
  const shimmerX = useSharedValue(-300);
  const longPressScale = useSharedValue(1);
  const playPauseScale = useSharedValue(1);
  const playPauseOpacity = useSharedValue(0);

  const lastTap = useRef(0);
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const savedProgress = getProgress(drama.id);

  useEffect(() => {
    if (isActive) {
      const startFraction = savedProgress?.episodeNumber === episode.episodeNumber
        ? (savedProgress?.progress ?? 0)
        : 0;
      progressSV.value = startFraction;
      if (isPlaying && !isLongPressing) {
        const remaining = (1 - startFraction) * EPISODE_SECS * 1000;
        progressSV.value = withTiming(1, { duration: remaining, easing: Easing.linear });
      }
      scanlinePos.value = withRepeat(
        withTiming(1, { duration: 4000, easing: Easing.linear }),
        -1,
        false,
      );
      shimmerX.value = withRepeat(
        withSequence(
          withTiming(400, { duration: 3000 }),
          withTiming(-300, { duration: 0 }),
          withDelay(2000, withTiming(-300, { duration: 0 })),
        ),
        -1,
        false,
      );
    } else {
      cancelAnimation(progressSV);
      cancelAnimation(scanlinePos);
      cancelAnimation(shimmerX);
    }
    return () => {
      cancelAnimation(progressSV);
      if (isActive) {
        updateProgress(drama.id, episode.episodeNumber, progressSV.value);
      }
    };
  }, [isActive, isPlaying, isLongPressing]);

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progressSV.value * 100}%` as `${number}%`,
  }));
  const scanlineStyle = useAnimatedStyle(() => ({
    top: `${scanlinePos.value * 100}%` as `${number}%`,
  }));
  const shimmerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shimmerX.value }],
  }));
  const heartStyle = useAnimatedStyle(() => ({
    transform: [{ scale: heartScale.value }],
    opacity: heartOpacity.value,
  }));
  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: longPressScale.value }],
  }));
  const playPauseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: playPauseScale.value }],
    opacity: playPauseOpacity.value,
  }));

  const triggerLike = useCallback(() => {
    if (!isLiked) {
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
  }, [isLiked]);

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
      if (next) {
        const remaining = (1 - progressSV.value) * EPISODE_SECS * 1000;
        progressSV.value = withTiming(1, { duration: remaining, easing: Easing.linear });
      } else {
        cancelAnimation(progressSV);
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
  }, [triggerLike]);

  const handleLongPressIn = useCallback(() => {
    longPressTimer.current = setTimeout(() => {
      setIsLongPressing(true);
      longPressScale.value = withTiming(0.96, { duration: 200 });
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      cancelAnimation(progressSV);
      const remaining = (1 - progressSV.value) * (EPISODE_SECS / 2) * 1000;
      progressSV.value = withTiming(1, { duration: remaining, easing: Easing.linear });
    }, 300);
  }, []);

  const handleLongPressOut = useCallback(() => {
    if (longPressTimer.current) clearTimeout(longPressTimer.current);
    if (isLongPressing) {
      setIsLongPressing(false);
      longPressScale.value = withSpring(1, { damping: 12 });
      cancelAnimation(progressSV);
      const remaining = (1 - progressSV.value) * EPISODE_SECS * 1000;
      progressSV.value = withTiming(1, { duration: remaining, easing: Easing.linear });
    }
  }, [isLongPressing]);

  const handleLikePress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsLiked((v) => {
      setLikesCount((n) => (v ? n - 1 : n + 1));
      return !v;
    });
  }, []);

  const handleSave = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleFavorite(drama.id);
  }, [drama.id, toggleFavorite]);

  const saved = isFavorite(drama.id);

  const topPad = Platform.OS === 'web' ? insets.top : insets.top + 8;
  const bottomPad = Platform.OS === 'web' ? insets.bottom : insets.bottom + 8;

  return (
    <Animated.View style={[styles.container, { height: itemHeight }, containerStyle]}>
      <Pressable
        onPress={handleTap}
        onLongPress={handleLongPressIn}
        onPressOut={handleLongPressOut}
        delayLongPress={280}
        style={StyleSheet.absoluteFill}
      >
          {/* ── Video simulation background ── */}
          <LinearGradient
            colors={[drama.posterColors[1], drama.posterColors[0], '#020202']}
            locations={[0, 0.55, 1]}
            style={StyleSheet.absoluteFill}
          />
          {/* scanline */}
          <Animated.View style={[styles.scanline, scanlineStyle]} />
          {/* shimmer */}
          <Animated.View style={[styles.shimmer, shimmerStyle]} />
          {/* noise overlay */}
          <View style={styles.noiseOverlay} />

          {/* ── Top gradient ── */}
          <LinearGradient
            colors={['rgba(0,0,0,0.72)', 'transparent']}
            locations={[0, 1]}
            style={[styles.topGradient, { paddingTop: topPad + 4 }]}
            pointerEvents="none"
          >
            <View style={styles.topRow}>
              <View style={styles.topLeft}>
                <View style={styles.genreTag}>
                  <Text style={styles.genreTagText}>{drama.genres[0]}</Text>
                </View>
                {drama.isPremium && (
                  <View style={styles.premiumBadge}>
                    <MaterialCommunityIcons name="crown" size={10} color="#FFB800" />
                    <Text style={styles.premiumBadgeText}>Premium</Text>
                  </View>
                )}
              </View>
              <TouchableOpacity
                onPress={() => setIsMuted((m) => !m)}
                style={styles.muteBtn}
                hitSlop={12}
              >
                <Ionicons
                  name={isMuted ? 'volume-mute' : 'volume-high'}
                  size={18}
                  color="rgba(255,255,255,0.8)"
                />
              </TouchableOpacity>
            </View>
            <Text style={styles.topTitle}>{drama.title}</Text>
            <Text style={styles.topEpisode}>
              Episode {episode.episodeNumber} of {drama.episodeCount}
            </Text>
          </LinearGradient>

          {/* ── Bottom gradient ── */}
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.85)']}
            locations={[0, 1]}
            style={[styles.bottomGradient, { paddingBottom: bottomPad + 56 }]}
            pointerEvents="none"
          >
            <Text style={styles.bottomCreator}>{creator}</Text>
            <Text style={styles.bottomTitle}>{drama.title}</Text>
            <Text style={styles.bottomDesc} numberOfLines={2}>
              {drama.description}
            </Text>
            <View style={styles.hashtagRow}>
              {hashtags.map((tag) => (
                <Text key={tag} style={styles.hashtag}>
                  #{tag}
                </Text>
              ))}
            </View>
            <View style={styles.continueRow}>
              <View style={[styles.progressTrack]}>
                <Animated.View style={[styles.progressFill, progressStyle]} />
              </View>
              <Text style={styles.continueText}>
                {isLongPressing ? '2× speed' : isPlaying ? 'Watching...' : 'Paused'}
              </Text>
            </View>
          </LinearGradient>

          {/* ── Play/Pause flash ── */}
          <Animated.View style={[styles.playPauseFlash, playPauseStyle]} pointerEvents="none">
            <Ionicons
              name={isPlaying ? 'pause' : 'play'}
              size={56}
              color="rgba(255,255,255,0.9)"
            />
          </Animated.View>

          {/* ── Heart burst on double-tap ── */}
          <Animated.View style={[styles.heartBurst, heartStyle]} pointerEvents="none">
            <Ionicons name="heart" size={90} color="#FF2E55" />
          </Animated.View>
      </Pressable>

      {/* ── Right action bar ── */}
      <View style={[styles.actionBar, { bottom: bottomPad + 70 }]} pointerEvents="box-none">
        <ActionButton
          onPress={handleLikePress}
          icon={
            <Ionicons
              name={isLiked ? 'heart' : 'heart-outline'}
              size={28}
              color={isLiked ? '#FF2E55' : '#fff'}
            />
          }
          label={formatCount(likesCount)}
          active={isLiked}
          activeColor="#FF2E55"
        />
        <ActionButton
          onPress={() => setShowComments(true)}
          icon={<Ionicons name="chatbubble-ellipses-outline" size={26} color="#fff" />}
          label={formatCount(comments)}
        />
        <ActionButton
          onPress={handleSave}
          icon={
            <MaterialCommunityIcons
              name={saved ? 'bookmark' : 'bookmark-outline'}
              size={26}
              color={saved ? '#FFB800' : '#fff'}
            />
          }
          label={saved ? 'Saved' : 'Save'}
          active={saved}
          activeColor="#FFB800"
        />
        <ActionButton
          onPress={() => {}}
          icon={<Feather name="share-2" size={24} color="#fff" />}
          label={formatCount(shares)}
        />
        <ActionButton
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push(`/player/${drama.id}?episode=${episode.episodeNumber}`);
          }}
          icon={<Feather name="download" size={24} color="#fff" />}
          label="Save"
        />
        <ActionButton
          onPress={() => setShowEpisodes(true)}
          icon={<Feather name="list" size={24} color="#fff" />}
          label="Episodes"
        />
        <TouchableOpacity
          onPress={() => router.push(`/drama/${drama.id}`)}
          style={styles.dramaThumb}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={[drama.posterColors[1], drama.posterColors[0]]}
            style={styles.dramaThumbGrad}
          />
          <View style={styles.dramaThumbBorder} />
        </TouchableOpacity>
      </View>

      {/* ── Sheets ── */}
      {showComments && (
        <CommentsSheet
          visible={showComments}
          total={comments}
          onClose={() => setShowComments(false)}
        />
      )}
      {showEpisodes && (
        <EpisodeDrawer
          visible={showEpisodes}
          drama={drama}
          currentEpisode={episode}
          onClose={() => setShowEpisodes(false)}
          onSelectEpisode={(ep: Episode) => {
            router.push(`/player/${drama.id}?episode=${ep.episodeNumber}`);
          }}
        />
      )}
    </Animated.View>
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
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const handlePress = () => {
    scale.value = withSequence(
      withSpring(0.82, { damping: 6, stiffness: 250 }),
      withSpring(1, { damping: 8, stiffness: 200 }),
    );
    onPress();
  };

  return (
    <Animated.View style={animStyle}>
      <TouchableOpacity onPress={handlePress} style={styles.actionBtn} activeOpacity={0.8} hitSlop={6}>
        {icon}
        <Text
          style={[
            styles.actionLabel,
            active && activeColor ? { color: activeColor } : {},
          ]}
        >
          {label}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  scanline: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  shimmer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 80,
    backgroundColor: 'rgba(255,255,255,0.04)',
    transform: [{ skewX: '-20deg' }],
  },
  noiseOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.18)',
  },
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingBottom: 48,
    gap: 5,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  topLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  genreTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: 'rgba(255,46,85,0.25)',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,46,85,0.5)',
  },
  genreTagText: {
    color: '#FF2E55',
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 0.4,
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: 'rgba(255,184,0,0.18)',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,184,0,0.4)',
  },
  premiumBadgeText: {
    color: '#FFB800',
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
  },
  muteBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topTitle: {
    color: '#fff',
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.3,
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  topEpisode: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
  },
  bottomGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingTop: 60,
    gap: 5,
  },
  bottomCreator: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
  },
  bottomTitle: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.2,
  },
  bottomDesc: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    lineHeight: 18,
  },
  hashtagRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  hashtag: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
  },
  continueRow: {
    gap: 5,
    marginTop: 2,
  },
  progressTrack: {
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 1,
    overflow: 'hidden',
  },
  progressFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: '#FF2E55',
    borderRadius: 1,
  },
  continueText: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
  },
  playPauseFlash: {
    position: 'absolute',
    alignSelf: 'center',
    top: '50%',
    marginTop: -28,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartBurst: {
    position: 'absolute',
    alignSelf: 'center',
    top: '38%',
    pointerEvents: 'none',
  },
  actionBar: {
    position: 'absolute',
    right: 10,
    alignItems: 'center',
    gap: 20,
    zIndex: 10,
  },
  actionBtn: {
    alignItems: 'center',
    gap: 4,
  },
  actionLabel: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  dramaThumb: {
    width: 44,
    height: 44,
    borderRadius: 8,
    overflow: 'hidden',
    marginTop: 4,
  },
  dramaThumbGrad: {
    ...StyleSheet.absoluteFillObject,
  },
  dramaThumbBorder: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.3)',
  },
});
