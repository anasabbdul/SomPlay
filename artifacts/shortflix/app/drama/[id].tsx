import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
  Dimensions,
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
import { BlurView } from 'expo-blur';

import EpisodeCard from '@/components/EpisodeCard';
import { HorizontalSection } from '@/components/DramaCard';
import { DRAMAS, getEpisodes } from '@/constants/data';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import { promptEpisodeUnlock, useEpisodeUnlock } from '@/utils/unlock';

const HERO_IMAGES: Record<number, ReturnType<typeof require>> = {
  1: require('../../assets/images/hero1.png'),
  2: require('../../assets/images/hero2.png'),
  3: require('../../assets/images/hero3.png'),
};

const { width: screenWidth } = Dimensions.get('window');
const cardSize = (Math.min(screenWidth, 500) - 32 - 24) / 4;

const MOCK_FACE_IMAGES = [
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop', // Female
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop', // Male
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=150&auto=format&fit=crop', // Female
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150&auto=format&fit=crop', // Male
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop', // Female
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=150&auto=format&fit=crop', // Male
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=150&auto=format&fit=crop', // Female
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=150&auto=format&fit=crop', // Male
];

function getCastAvatar(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const idx = Math.abs(hash) % MOCK_FACE_IMAGES.length;
  return MOCK_FACE_IMAGES[idx];
}

export default function DramaDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { isFavorite, toggleFavorite, getProgress, canAccessEpisode, coins, unlockEpisodeWithCoins } =
    useApp();
  const { openEpisodeWithUnlock } = useEpisodeUnlock();
  const [expanded, setExpanded] = useState(false);
  const [showStickyHeader, setShowStickyHeader] = useState(false);

  const drama = DRAMAS.find((d) => d.id === id);
  if (!drama) return null;

  const episodes = getEpisodes(drama.id);
  const progress = getProgress(drama.id);
  const fav = isFavorite(drama.id);
  const heroImage = drama.heroImageIndex ? HERO_IMAGES[drama.heroImageIndex] : null;

  const related = DRAMAS.filter(
    (d) => d.id !== drama.id && d.genres.some((g) => drama.genres.includes(g)),
  ).slice(0, 5);

  const handleEpisodePress = (ep: ReturnType<typeof getEpisodes>[0]) => {
    if (!canAccessEpisode(ep.isLocked, ep.id)) {
      promptEpisodeUnlock({
        episodeId: ep.id,
        isLocked: ep.isLocked,
        title: ep.title,
        coins,
        unlockEpisodeWithCoins,
        onUnlocked: () => router.push(`/player/${drama.id}?episode=${ep.episodeNumber}`),
      });
    } else {
      router.push(`/player/${drama.id}?episode=${ep.episodeNumber}`);
    }
  };

  const handleScroll = (event: any) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    if (offsetY > 160) {
      if (!showStickyHeader) setShowStickyHeader(true);
    } else {
      if (showStickyHeader) setShowStickyHeader(false);
    }
  };

  // Chunk episodes into rows of 4
  const chunkedEpisodes = [];
  for (let i = 0; i < episodes.length; i += 4) {
    chunkedEpisodes.push(episodes.slice(i, i + 4));
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      
      {/* Top Status Bar Background */}
      <View style={{ height: insets.top, backgroundColor: '#000000', width: '100%', zIndex: 100 }} />

      {/* Sticky Top Header */}
      <View
        style={[
          styles.stickyHeader,
          {
            top: insets.top,
            backgroundColor: showStickyHeader ? '#000000' : 'transparent',
            borderBottomColor: showStickyHeader ? 'rgba(255,255,255,0.08)' : 'transparent',
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backBtn}
          activeOpacity={0.8}
          hitSlop={8}
        >
          <BlurView intensity={30} tint="dark" style={styles.backBtnBlur}>
            <Ionicons name="chevron-back" size={22} color="#fff" />
          </BlurView>
        </TouchableOpacity>
        
        {showStickyHeader && (
          <Text style={styles.stickyTitle} numberOfLines={1}>
            {drama.title}
          </Text>
        )}
      </View>
      
      <ScrollView
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingBottom: Platform.OS === 'web' ? 80 : 120 }}
      >
        {/* Banner Backdrop */}
        <View style={styles.heroContainer}>
          {heroImage ? (
            <Image source={heroImage} style={styles.heroImage} resizeMode="cover" />
          ) : drama.posterUrl ? (
            <Image source={{ uri: drama.posterUrl }} style={styles.heroImage} resizeMode="cover" />
          ) : (
            <LinearGradient
              colors={[drama.posterColors[1], drama.posterColors[0], '#000000']}
              style={styles.heroImage}
            />
          )}
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.6)', '#000000']}
            locations={[0.1, 0.75, 1]}
            style={StyleSheet.absoluteFill}
          />
        </View>

        {/* Poster Overlap Info Header */}
        <View style={styles.headerInfoRow}>
          <View style={styles.posterContainer}>
            {drama.posterUrl ? (
              <Image source={{ uri: drama.posterUrl }} style={styles.posterImage} resizeMode="cover" />
            ) : (
              <LinearGradient
                colors={[drama.posterColors[0], drama.posterColors[1]]}
                style={styles.posterImage}
              />
            )}
          </View>
          
          <View style={styles.rightHeaderInfo}>
            <Text style={styles.title} numberOfLines={2}>{drama.title}</Text>
            
            <View style={styles.metaRow}>
              <View style={styles.ratingBadge}>
                <Ionicons name="star" size={10} color="#FFB800" style={{ marginRight: 2 }} />
                <Text style={styles.ratingText}>{drama.rating}</Text>
              </View>
              <Text style={styles.metaText}>{drama.releaseYear}</Text>
              <Text style={styles.metaText}>•</Text>
              <Text style={styles.metaText}>{drama.language}</Text>
            </View>
            
            <Text style={styles.subMetaText}>
              {drama.episodeCount} Episodes  •  {drama.views} plays
            </Text>

            <View style={styles.genreRow}>
              {drama.genres.slice(0, 2).map((g) => (
                <View key={g} style={styles.genreTag}>
                  <Text style={styles.genreTagText}>{g}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Primary Actions Row */}
        <View style={styles.actionsRow}>
          <TouchableOpacity
            onPress={() => {
              const epNum = progress?.episodeNumber ?? 1;
              const ep = episodes.find((e) => e.episodeNumber === epNum) ?? episodes[0];
              if (ep && !canAccessEpisode(ep.isLocked, ep.id)) {
                promptEpisodeUnlock({
                  episodeId: ep.id,
                  isLocked: ep.isLocked,
                  title: ep.title,
                  coins,
                  unlockEpisodeWithCoins,
                  onUnlocked: () => router.push(`/player/${drama.id}?episode=${epNum}`),
                });
                return;
              }
              router.push(`/player/${drama.id}?episode=${epNum}`);
            }}
            style={styles.playBtn}
            activeOpacity={0.9}
          >
            <LinearGradient
              colors={[colors.primary, '#FF7E40']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.playBtnGrad}
            >
              <Ionicons name="play" size={16} color="#fff" style={{ marginRight: 6 }} />
              <Text style={styles.playBtnText}>
                {progress
                  ? `Resume EP ${progress.episodeNumber} · ${Math.round(progress.progress * 100)}%`
                  : 'Play Episode 1'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              toggleFavorite(drama.id);
            }}
            style={styles.circleActionBtn}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons
              name={fav ? 'bookmark' : 'bookmark-outline'}
              size={20}
              color={fav ? colors.primary : '#fff'}
            />
          </TouchableOpacity>
        </View>

        {progress && (
          <View style={styles.resumeBanner}>
            <View style={styles.resumeBannerLeft}>
              <Text style={styles.resumeBannerTitle}>Continue watching</Text>
              <Text style={styles.resumeBannerBody}>
                Episode {progress.episodeNumber} · {Math.round(progress.progress * 100)}% complete
              </Text>
            </View>
            <TouchableOpacity
              style={styles.resumeBannerBtn}
              activeOpacity={0.85}
              onPress={() => openEpisodeWithUnlock(drama.id, progress.episodeNumber)}
            >
              <Text style={styles.resumeBannerBtnText}>
                Resume EP {progress.episodeNumber}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Main Content Area */}
        <View style={styles.content}>
          <View style={styles.divider} />

          {/* Description Block */}
          <TouchableOpacity onPress={() => setExpanded((e) => !e)} activeOpacity={0.8}>
            <Text
              style={[styles.description, { color: 'rgba(255,255,255,0.75)' }]}
              numberOfLines={expanded ? undefined : 3}
            >
              {drama.description}
            </Text>
            <Text style={[styles.showMore, { color: colors.primary }]}>
              {expanded ? 'Show less' : 'Show more'}
            </Text>
          </TouchableOpacity>

          {/* Cast Horizontal list */}
          <View style={styles.castSection}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Cast</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.castScrollContent}
            >
              {drama.cast.map((name) => (
                <TouchableOpacity
                  key={name}
                  style={styles.castCard}
                  activeOpacity={0.8}
                  onPress={() => router.push(`/cast/${encodeURIComponent(name)}`)}
                >
                  <Image
                    source={{ uri: getCastAvatar(name) }}
                    style={styles.castImage}
                    resizeMode="cover"
                  />
                  <Text style={styles.castName} numberOfLines={2}>
                    {name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>

        {/* Episodes Listing */}
        <View style={styles.episodesSection}>
          <Text style={[styles.sectionTitle, { color: colors.foreground, paddingHorizontal: 16 }]}>
            Episodes ({drama.episodeCount})
          </Text>
          <View style={{ height: 12 }} />
          
          {chunkedEpisodes.map((row, rowIndex) => (
            <View key={rowIndex} style={styles.episodesRow}>
              {row.map((ep) => (
                <EpisodeCard
                  key={ep.id}
                  episode={ep}
                  onPress={handleEpisodePress}
                  progress={progress?.episodeNumber === ep.episodeNumber ? progress.progress : 0}
                />
              ))}
              {/* Spacer views to prevent styling stretch in last row */}
              {row.length < 4 && Array.from({ length: 4 - row.length }).map((_, sIndex) => (
                <View key={`spacer-${sIndex}`} style={{ width: cardSize, height: cardSize }} />
              ))}
            </View>
          ))}
          
          {drama.episodeCount > episodes.length && (
            <Text style={[styles.moreEpisodes, { color: 'rgba(255,255,255,0.4)' }]}>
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
  stickyHeader: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    zIndex: 90,
    borderBottomWidth: 1,
  },
  stickyTitle: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    color: '#fff',
    flex: 1,
  },
  heroContainer: {
    height: 400,
    width: '100%',
  },
  heroImage: {
    width: '100%',
    height: 400,
    position: 'absolute',
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    overflow: 'hidden',
    marginRight: 12,
  },
  backBtnBlur: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerInfoRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginTop: -140, // Overlaps the backdrop
    gap: 16,
    zIndex: 10,
  },
  posterContainer: {
    width: 110,
    height: 165,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    backgroundColor: '#121212',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  posterImage: {
    width: '100%',
    height: '100%',
  },
  rightHeaderInfo: {
    flex: 1,
    justifyContent: 'flex-end',
    gap: 6,
    paddingBottom: 4,
  },
  title: {
    fontSize: 22,
    fontFamily: 'Inter_900Black',
    color: '#fff',
    letterSpacing: -0.5,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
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
  metaText: {
    fontSize: 12.5,
    fontFamily: 'Inter_600SemiBold',
    color: 'rgba(255,255,255,0.6)',
  },
  subMetaText: {
    fontSize: 12.5,
    fontFamily: 'Inter_500Medium',
    color: 'rgba(255,255,255,0.5)',
  },
  genreRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 2,
  },
  genreTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 0.5,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  genreTagText: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
    color: 'rgba(255,255,255,0.7)',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginTop: 16,
    gap: 10,
    zIndex: 10,
  },
  playBtn: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
  },
  playBtnGrad: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  playBtnText: {
    color: '#fff',
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
  },
  circleActionBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 0.5,
    borderColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  resumeBanner: {
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(255,42,109,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,42,109,0.28)',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  resumeBannerLeft: { flex: 1, gap: 2 },
  resumeBannerTitle: {
    color: '#fff',
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  resumeBannerBody: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  resumeBannerBtn: {
    backgroundColor: '#FF2A6D',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
  },
  resumeBannerBtnText: {
    color: '#fff',
    fontSize: 13,
    fontFamily: 'Inter_700Bold',
  },
  content: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 14,
  },
  divider: {
    height: 0.5,
    backgroundColor: 'rgba(255,255,255,0.12)',
    marginVertical: 4,
  },
  description: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    lineHeight: 21,
  },
  showMore: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    marginTop: 6,
  },
  castSection: {
    gap: 12,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 17,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.3,
  },
  castScrollContent: {
    gap: 12,
  },
  castCard: {
    width: 72,
    alignItems: 'center',
  },
  castImage: {
    width: 72,
    height: 96,
    borderRadius: 8,
    backgroundColor: '#121212',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  castName: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    marginTop: 6,
    textAlign: 'center',
  },
  episodesSection: {
    paddingTop: 16,
  },
  episodesRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 8,
    justifyContent: 'space-between',
  },
  moreEpisodes: {
    textAlign: 'center',
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    paddingVertical: 16,
  },
});
