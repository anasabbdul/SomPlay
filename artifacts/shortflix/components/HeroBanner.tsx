import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import { getEpisodes, type Drama } from '@/constants/data';
import { promptEpisodeUnlock } from '@/utils/unlock';

const HERO_IMAGES: Record<number, ReturnType<typeof require>> = {
  1: require('../assets/images/hero1.png'),
  2: require('../assets/images/hero2.png'),
  3: require('../assets/images/hero3.png'),
};

interface HeroBannerProps {
  drama: Drama;
  height?: number;
}

function PlayButton({ dramaId }: { dramaId: string }) {
  const colors = useColors();
  const { getProgress, canAccessEpisode, coins, unlockEpisodeWithCoins } = useApp();
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const resume = getProgress(dramaId);

  const handlePress = () => {
    scale.value = withSequence(withTiming(0.92, { duration: 100 }), withTiming(1, { duration: 100 }));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const episodeNumber = resume?.episodeNumber ?? 1;
    const episode = getEpisodes(dramaId).find((ep) => ep.episodeNumber === episodeNumber);
    if (episode && !canAccessEpisode(episode.isLocked, episode.id)) {
      promptEpisodeUnlock({
        episodeId: episode.id,
        isLocked: episode.isLocked,
        title: episode.title,
        coins,
        unlockEpisodeWithCoins,
        onUnlocked: () => router.push(`/player/${dramaId}?episode=${episodeNumber}`),
      });
      return;
    }
    router.push(`/player/${dramaId}?episode=${episodeNumber}`);
  };

  return (
    <Animated.View style={animStyle}>
      <TouchableOpacity
        onPress={handlePress}
        activeOpacity={0.9}
        style={styles.playBtn}
      >
        <LinearGradient
          colors={[colors.primary, '#FF7E40']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.playBtnGrad}
        >
          <Ionicons name="play" size={14} color="#fff" style={{ marginRight: 4 }} />
          <Text style={styles.playBtnText}>
            {resume ? `Resume EP ${resume.episodeNumber}` : 'Play'}
          </Text>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}

function WatchlistButton({ dramaId }: { dramaId: string }) {
  const colors = useColors();
  const { isFavorite, toggleFavorite } = useApp();
  const fav = isFavorite(dramaId);

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleFavorite(dramaId);
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      style={[styles.watchlistBtn, fav ? { borderColor: colors.primary } : {}]}
      activeOpacity={0.7}
    >
      <MaterialCommunityIcons
        name={fav ? 'bookmark' : 'bookmark-outline'}
        size={16}
        color={fav ? colors.primary : '#fff'}
        style={{ marginRight: 4 }}
      />
      <Text style={[styles.watchlistBtnText, { color: fav ? colors.primary : '#fff' }]}>
        {fav ? 'Saved' : 'Watchlist'}
      </Text>
    </TouchableOpacity>
  );
}

export default function HeroBanner({ drama, height = 360 }: HeroBannerProps) {
  const heroImage = drama.heroImageIndex ? HERO_IMAGES[drama.heroImageIndex] : null;

  return (
    <View style={styles.container}>
      <TouchableOpacity
        activeOpacity={0.95}
        onPress={() => router.push(`/drama/${drama.id}`)}
        style={[styles.billboardCard, { height }]}
      >
        {heroImage ? (
          <Image source={heroImage} style={styles.bgImage} resizeMode="cover" />
        ) : drama.posterUrl ? (
          <Image source={{ uri: drama.posterUrl }} style={styles.bgImage} resizeMode="cover" />
        ) : (
          <LinearGradient
            colors={[drama.posterColors[0], drama.posterColors[1]]}
            style={StyleSheet.absoluteFill}
          />
        )}
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.85)']}
          locations={[0.4, 1.0]}
          style={StyleSheet.absoluteFill}
        />
        
        <View style={styles.content}>
          {/* Genre & Rating badges row */}
          <View style={styles.topRow}>
            <View style={styles.ratingBadge}>
              <Ionicons name="star" size={10} color="#FFB800" style={{ marginRight: 3 }} />
              <Text style={styles.ratingText}>{drama.rating}</Text>
            </View>
            <Text style={styles.genreText}>{drama.genres[0]}</Text>
          </View>
          
          <Text style={styles.title} numberOfLines={1}>
            {drama.title}
          </Text>
          
          <Text style={styles.description} numberOfLines={2}>
            {drama.description}
          </Text>

          {/* Action Row */}
          <View style={styles.actionsRow}>
            <PlayButton dramaId={drama.id} />
            <WatchlistButton dramaId={drama.id} />
            <TouchableOpacity
              onPress={() => router.push(`/drama/${drama.id}`)}
              style={styles.watchlistBtn}
              activeOpacity={0.7}
            >
              <Ionicons name="information-circle-outline" size={16} color="#fff" style={{ marginRight: 4 }} />
              <Text style={styles.watchlistBtnText}>Info</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: 16,
    marginTop: 10,
  },
  billboardCard: {
    width: '100%',
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    justifyContent: 'flex-end',
    backgroundColor: '#121212',
  },
  bgImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  content: {
    padding: 20,
    gap: 6,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 2,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 0.5,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  ratingText: {
    color: '#FFB800',
    fontSize: 10,
    fontFamily: 'Inter_700Bold',
  },
  genreText: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    overflow: 'hidden',
  },
  title: {
    color: '#fff',
    fontSize: 26,
    fontFamily: 'Inter_900Black',
    letterSpacing: -0.5,
  },
  description: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    lineHeight: 17,
    marginBottom: 6,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  playBtn: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  playBtnGrad: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  playBtnText: {
    color: '#fff',
    fontSize: 13,
    fontFamily: 'Inter_700Bold',
  },
  watchlistBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  watchlistBtnText: {
    color: '#fff',
    fontSize: 13,
    fontFamily: 'Inter_700Bold',
  },
});
