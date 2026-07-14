import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React from 'react';
import {
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { useColors } from '@/hooks/useColors';
import { useI18n } from '@/hooks/useI18n';
import type { Drama } from '@/constants/data';
import { useEpisodeUnlock } from '@/utils/unlock';

interface DramaCardProps {
  drama: Drama;
  size?: 'sm' | 'md' | 'lg';
}

export function DramaCard({ drama, size = 'md' }: DramaCardProps) {
  const colors = useColors();
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const cardW = size === 'sm' ? 110 : size === 'lg' ? 160 : 130;
  const cardH = size === 'sm' ? 195 : size === 'lg' ? 280 : 230;

  const handlePress = () => {
    scale.value = withSequence(
      withTiming(0.94, { duration: 90 }),
      withTiming(1, { duration: 90 }),
    );
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(`/drama/${drama.id}`);
  };

  return (
    <Animated.View style={[animStyle, { width: cardW }]}>
      <TouchableOpacity onPress={handlePress} activeOpacity={0.9}>
        <View style={[styles.poster, { width: cardW, height: cardH, borderRadius: 0 }]}>
          {drama.posterUrl ? (
            <Image
              source={{ uri: drama.posterUrl }}
              style={StyleSheet.absoluteFill}
              resizeMode="cover"
            />
          ) : (
            <LinearGradient
              colors={[drama.posterColors[1], drama.posterColors[0]]}
              start={{ x: 0.3, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
          )}
          <LinearGradient
            colors={['rgba(0,0,0,0.3)', 'transparent', 'rgba(0,0,0,0.85)']}
            locations={[0, 0.4, 1]}
            style={StyleSheet.absoluteFill}
          />
          
          {/* Top badges row */}
          <View style={styles.topBadgeRow}>
            {/* Rating pill */}
            <View style={styles.ratingBadge}>
              <Ionicons name="star" size={8} color="#FFB800" />
              <Text style={styles.ratingText}>{drama.rating}</Text>
            </View>
            
            {drama.isPremium && (
              <LinearGradient
                colors={['#FFD700', '#FFA500']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.premiumBadge}
              >
                <MaterialCommunityIcons name="crown" size={8} color="#fff" style={{ marginRight: 2 }} />
                <Text style={styles.premiumText}>VIP</Text>
              </LinearGradient>
            )}
          </View>

          {/* Bottom metadata overlay inside the poster */}
          <View style={styles.bottomOverlay}>
            <Text style={styles.cardTitle} numberOfLines={1}>
              {drama.title}
            </Text>
            <Text style={styles.metaText} numberOfLines={1}>
              {drama.episodeCount} EP  •  {drama.views} plays
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

interface HorizontalSectionProps {
  title: string;
  dramas: Drama[];
  onSeeAll?: () => void;
}

export function HorizontalSection({ title, dramas, onSeeAll }: HorizontalSectionProps) {
  const colors = useColors();

  if (dramas.length === 0) return null;

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{title}</Text>
        {onSeeAll && (
          <TouchableOpacity onPress={onSeeAll} activeOpacity={0.7}>
            <Text style={[styles.seeAll, { color: colors.primary }]}>See All</Text>
          </TouchableOpacity>
        )}
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {dramas.map((drama) => (
          <DramaCard key={drama.id} drama={drama} />
        ))}
      </ScrollView>
    </View>
  );
}

interface ContinueItem {
  drama: Drama;
  episodeNumber: number;
  progress: number;
}

export function ContinueWatchingSection({ items }: { items: ContinueItem[] }) {
  const colors = useColors();
  const { t } = useI18n();
  const { openEpisodeWithUnlock } = useEpisodeUnlock();

  if (items.length === 0) return null;

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{t('continueWatching')}</Text>
        <TouchableOpacity onPress={() => router.push('/(tabs)/mylist')} activeOpacity={0.7}>
          <Text style={[styles.seeAll, { color: colors.primary }]}>{t('myList')}</Text>
        </TouchableOpacity>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {items.map(({ drama, episodeNumber, progress }) => {
          const pct = Math.round(progress * 100);
          return (
            <TouchableOpacity
              key={drama.id}
              style={styles.cwCard}
              activeOpacity={0.88}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                openEpisodeWithUnlock(drama.id, episodeNumber);
              }}
            >
              <View style={styles.cwPoster}>
                {drama.posterUrl ? (
                  <Image
                    source={{ uri: drama.posterUrl }}
                    style={StyleSheet.absoluteFill}
                    resizeMode="cover"
                  />
                ) : (
                  <LinearGradient
                    colors={[drama.posterColors[1], drama.posterColors[0]]}
                    style={StyleSheet.absoluteFill}
                  />
                )}
                <LinearGradient
                  colors={['transparent', 'rgba(0,0,0,0.85)']}
                  style={StyleSheet.absoluteFill}
                />
                <View style={styles.cwPlay}>
                  <Ionicons name="play" size={16} color="#fff" />
                </View>
                <View style={styles.cwTrack}>
                  <View style={[styles.cwFill, { width: `${Math.max(pct, 4)}%` }]} />
                </View>
              </View>
              <Text style={styles.cwTitle} numberOfLines={1}>
                {drama.title}
              </Text>
              <Text style={styles.cwMeta}>
                Resume EP {episodeNumber} · {pct}%
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

export function StartWatchingEmptyCard() {
  return (
    <View style={styles.emptyCwWrap}>
      <TouchableOpacity
        style={styles.emptyCw}
        activeOpacity={0.9}
        onPress={() => router.push('/(tabs)/reels')}
      >
        <Ionicons name="play-circle" size={28} color="#FFB800" />
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={styles.emptyCwTitle}>Start watching</Text>
          <Text style={styles.emptyCwBody}>
            Your continue list is empty — open Plays and pick a short drama.
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color="rgba(255,255,255,0.4)" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  poster: {
    overflow: 'hidden',
    justifyContent: 'space-between',
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  topBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    gap: 3,
    borderWidth: 0.5,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  ratingText: {
    color: '#FFB800',
    fontSize: 9.5,
    fontFamily: 'Inter_700Bold',
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    borderWidth: 0.5,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  premiumText: {
    color: '#fff',
    fontSize: 9,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 0.5,
  },
  bottomOverlay: {
    width: '100%',
    gap: 2,
    paddingHorizontal: 2,
    paddingBottom: 2,
  },
  cardTitle: {
    color: '#fff',
    fontSize: 13,
    fontFamily: 'Inter_700Bold',
    textShadowColor: 'rgba(0,0,0,0.85)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  metaText: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 9.5,
    fontFamily: 'Inter_600SemiBold',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  section: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.3,
  },
  seeAll: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  scrollContent: {
    paddingHorizontal: 16,
    gap: 12,
  },
  cwCard: {
    width: 130,
    gap: 6,
  },
  cwPoster: {
    width: 130,
    height: 230,
    borderRadius: 0,
    overflow: 'hidden',
    backgroundColor: '#111',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  cwPlay: {
    position: 'absolute',
    top: '42%',
    alignSelf: 'center',
    left: '50%',
    marginLeft: -16,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cwTrack: {
    position: 'absolute',
    left: 8,
    right: 8,
    bottom: 8,
    height: 3,
    borderRadius: 0,
    backgroundColor: 'rgba(255,255,255,0.25)',
    overflow: 'hidden',
  },
  cwFill: {
    height: '100%',
    backgroundColor: '#FF2A6D',
    borderRadius: 0,
  },
  cwTitle: {
    color: '#fff',
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  cwMeta: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
  },
  emptyCwWrap: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  emptyCw: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#121212',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,184,0,0.22)',
    padding: 14,
  },
  emptyCwTitle: {
    color: '#fff',
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
  emptyCwBody: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    lineHeight: 16,
  },
});
