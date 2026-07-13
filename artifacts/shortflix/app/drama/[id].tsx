import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
  Image,
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import EpisodeCard from '@/components/EpisodeCard';
import { HorizontalSection } from '@/components/DramaCard';
import { DRAMAS, getEpisodes } from '@/constants/data';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';

const HERO_IMAGES: Record<number, ReturnType<typeof require>> = {
  1: require('../../assets/images/hero1.png'),
  2: require('../../assets/images/hero2.png'),
  3: require('../../assets/images/hero3.png'),
};

export default function DramaDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { isFavorite, toggleFavorite, getProgress } = useApp();
  const [expanded, setExpanded] = useState(false);

  const drama = DRAMAS.find((d) => d.id === id);
  if (!drama) return null;

  const episodes = getEpisodes(drama.id);
  const progress = getProgress(drama.id);
  const fav = isFavorite(drama.id);
  const heroImage = drama.heroImageIndex ? HERO_IMAGES[drama.heroImageIndex] : null;

  const related = DRAMAS.filter(
    (d) => d.id !== drama.id && d.genres.some((g) => drama.genres.includes(g)),
  ).slice(0, 5);

  const handleShare = async () => {
    try {
      await Share.share({ message: `Watch "${drama.title}" on ShortFlix!` });
    } catch (_) {}
  };

  const handleEpisodePress = (ep: ReturnType<typeof getEpisodes>[0]) => {
    if (ep.isLocked) {
      router.push('/subscription');
    } else {
      router.push(`/player/${drama.id}?episode=${ep.episodeNumber}`);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: Platform.OS === 'web' ? 34 : 20 }}
      >
        <View style={styles.heroContainer}>
          {heroImage ? (
            <Image source={heroImage} style={styles.heroImage} resizeMode="cover" />
          ) : (
            <LinearGradient
              colors={[drama.posterColors[1], drama.posterColors[0], '#0B0B0B']}
              style={[styles.heroImage, { height: 360 }]}
            />
          )}
          <LinearGradient
            colors={['rgba(11,11,11,0.3)', '#0B0B0B']}
            locations={[0.4, 1]}
            style={StyleSheet.absoluteFill}
          />
          <TouchableOpacity
            onPress={() => router.back()}
            style={[styles.backBtn, { top: insets.top + 8 }]}
            hitSlop={8}
          >
            <Ionicons name="chevron-back" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          <Text style={[styles.title, { color: colors.foreground }]}>{drama.title}</Text>

          <View style={styles.metaRow}>
            <View style={styles.ratingBadge}>
              <Ionicons name="star" size={12} color="#FFB800" />
              <Text style={styles.ratingText}>{drama.rating}</Text>
            </View>
            <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
              {drama.views} views
            </Text>
            <Text style={[styles.metaText, { color: colors.mutedForeground }]}>•</Text>
            <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
              {drama.releaseYear}
            </Text>
            <Text style={[styles.metaText, { color: colors.mutedForeground }]}>•</Text>
            <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
              {drama.language}
            </Text>
          </View>

          <View style={styles.genreRow}>
            {drama.genres.map((g) => (
              <View key={g} style={[styles.genreTag, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.genreTagText, { color: colors.mutedForeground }]}>{g}</Text>
              </View>
            ))}
          </View>

          <View style={styles.primaryActions}>
            <TouchableOpacity
              onPress={() => router.push(`/player/${drama.id}?episode=${progress?.episodeNumber ?? 1}`)}
              style={[styles.playBtn, { backgroundColor: colors.primary }]}
              activeOpacity={0.85}
            >
              <Ionicons name="play" size={18} color="#fff" />
              <Text style={styles.playBtnText}>
                {progress ? `Continue Ep ${progress.episodeNumber}` : 'Play Episode 1'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.secondaryActions}>
            <TouchableOpacity
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                toggleFavorite(drama.id);
              }}
              style={styles.actionBtn}
            >
              <MaterialCommunityIcons
                name={fav ? 'bookmark' : 'bookmark-outline'}
                size={22}
                color={fav ? colors.primary : colors.foreground}
              />
              <Text style={[styles.actionBtnText, { color: fav ? colors.primary : colors.mutedForeground }]}>
                {fav ? 'Saved' : 'Watchlist'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleShare} style={styles.actionBtn}>
              <Feather name="share-2" size={20} color={colors.foreground} />
              <Text style={[styles.actionBtnText, { color: colors.mutedForeground }]}>Share</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn}>
              <Feather name="flag" size={20} color={colors.foreground} />
              <Text style={[styles.actionBtnText, { color: colors.mutedForeground }]}>Report</Text>
            </TouchableOpacity>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <TouchableOpacity onPress={() => setExpanded((e) => !e)} activeOpacity={0.8}>
            <Text
              style={[styles.description, { color: colors.secondaryForeground }]}
              numberOfLines={expanded ? undefined : 3}
            >
              {drama.description}
            </Text>
            <Text style={[styles.showMore, { color: colors.primary }]}>
              {expanded ? 'Show less' : 'Show more'}
            </Text>
          </TouchableOpacity>

          <View style={styles.castSection}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Cast</Text>
            <View style={styles.castRow}>
              {drama.cast.map((name) => (
                <View key={name} style={[styles.castChip, { backgroundColor: colors.card }]}>
                  <View style={[styles.castAvatar, { backgroundColor: colors.border }]}>
                    <Text style={[styles.castInitial, { color: colors.mutedForeground }]}>
                      {name[0]}
                    </Text>
                  </View>
                  <Text style={[styles.castName, { color: colors.mutedForeground }]} numberOfLines={1}>
                    {name.split(' ')[0]}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.episodesSection}>
          <Text style={[styles.sectionTitle, { color: colors.foreground, paddingHorizontal: 16 }]}>
            Episodes ({drama.episodeCount})
          </Text>
          <View style={{ height: 10 }} />
          {episodes.map((ep) => (
            <EpisodeCard
              key={ep.id}
              episode={ep}
              onPress={handleEpisodePress}
              progress={progress?.episodeNumber === ep.episodeNumber ? progress.progress : 0}
            />
          ))}
          {drama.episodeCount > episodes.length && (
            <Text style={[styles.moreEpisodes, { color: colors.mutedForeground }]}>
              + {drama.episodeCount - episodes.length} more episodes
            </Text>
          )}
        </View>

        {related.length > 0 && (
          <View style={{ marginTop: 24 }}>
            <HorizontalSection title="You May Also Like" dramas={related} />
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  heroContainer: {
    height: 380,
    overflow: 'hidden',
  },
  heroImage: {
    width: '100%',
    height: 380,
    position: 'absolute',
  },
  backBtn: {
    position: 'absolute',
    left: 16,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: 16,
    gap: 12,
  },
  title: {
    fontSize: 26,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.5,
    lineHeight: 32,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  ratingText: {
    color: '#FFB800',
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  metaText: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
  },
  genreRow: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  genreTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
  },
  genreTagText: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  primaryActions: { gap: 8 },
  playBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  playBtnText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
  secondaryActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  actionBtn: {
    alignItems: 'center',
    gap: 5,
    padding: 8,
  },
  actionBtnText: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: 4,
  },
  description: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    lineHeight: 22,
  },
  showMore: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    marginTop: 4,
  },
  castSection: { gap: 10 },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.2,
  },
  castRow: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  castChip: {
    alignItems: 'center',
    padding: 10,
    borderRadius: 10,
    gap: 6,
    width: 72,
  },
  castAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  castInitial: {
    fontSize: 18,
    fontFamily: 'Inter_600SemiBold',
  },
  castName: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
  },
  episodesSection: {
    paddingTop: 8,
  },
  moreEpisodes: {
    textAlign: 'center',
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    paddingVertical: 16,
  },
});
