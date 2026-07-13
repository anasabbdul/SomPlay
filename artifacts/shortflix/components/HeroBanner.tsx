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
import type { Drama } from '@/constants/data';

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
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const handlePress = () => {
    scale.value = withSequence(withTiming(0.92, { duration: 100 }), withTiming(1, { duration: 100 }));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push(`/player/${dramaId}?episode=1`);
  };

  return (
    <Animated.View style={animStyle}>
      <TouchableOpacity
        onPress={handlePress}
        style={[styles.playBtn, { backgroundColor: colors.primary }]}
        activeOpacity={0.9}
      >
        <Ionicons name="play" size={18} color="#fff" />
        <Text style={styles.playBtnText}>Play</Text>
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
    <TouchableOpacity onPress={handlePress} style={styles.iconBtn} activeOpacity={0.7}>
      <MaterialCommunityIcons
        name={fav ? 'bookmark' : 'bookmark-outline'}
        size={20}
        color={fav ? colors.primary : '#fff'}
      />
      <Text style={[styles.iconBtnText, { color: fav ? colors.primary : '#fff' }]}>
        {fav ? 'Saved' : 'Watchlist'}
      </Text>
    </TouchableOpacity>
  );
}

export default function HeroBanner({ drama, height = 540 }: HeroBannerProps) {
  const colors = useColors();
  const heroImage = drama.heroImageIndex ? HERO_IMAGES[drama.heroImageIndex] : null;

  return (
    <View style={[styles.container, { height }]}>
      {heroImage ? (
        <Image source={heroImage} style={styles.bgImage} resizeMode="cover" />
      ) : (
        <LinearGradient
          colors={[drama.posterColors[0], drama.posterColors[1], '#0B0B0B']}
          style={StyleSheet.absoluteFill}
        />
      )}
      <LinearGradient
        colors={['transparent', 'rgba(11,11,11,0.6)', '#0B0B0B']}
        locations={[0.3, 0.7, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.content}>
        <View style={styles.genreRow}>
          {drama.genres.slice(0, 3).map((g) => (
            <View key={g} style={[styles.genreBadge, { borderColor: colors.border }]}>
              <Text style={styles.genreText}>{g}</Text>
            </View>
          ))}
        </View>
        <Text style={styles.title} numberOfLines={2}>{drama.title}</Text>
        <Text style={styles.meta}>
          {drama.episodeCount} episodes  •  {drama.episodeDuration}/ep  •  {drama.rating} ★
        </Text>
        <View style={styles.actions}>
          <PlayButton dramaId={drama.id} />
          <WatchlistButton dramaId={drama.id} />
          <TouchableOpacity
            onPress={() => router.push(`/drama/${drama.id}`)}
            style={styles.iconBtn}
            activeOpacity={0.7}
          >
            <Ionicons name="information-circle-outline" size={20} color="#fff" />
            <Text style={styles.iconBtnText}>More Info</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    justifyContent: 'flex-end',
  },
  bgImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 8,
  },
  genreRow: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  genreBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  genreText: {
    color: '#fff',
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    letterSpacing: 0.3,
  },
  title: {
    color: '#fff',
    fontSize: 28,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.5,
    lineHeight: 34,
  },
  meta: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginTop: 4,
  },
  playBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  playBtnText: {
    color: '#fff',
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  iconBtn: {
    alignItems: 'center',
    gap: 3,
  },
  iconBtnText: {
    color: '#fff',
    fontSize: 10,
    fontFamily: 'Inter_400Regular',
  },
});
