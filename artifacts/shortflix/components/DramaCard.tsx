import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React from 'react';
import {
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
import type { Drama } from '@/constants/data';

interface DramaCardProps {
  drama: Drama;
  size?: 'sm' | 'md' | 'lg';
}

export function DramaCard({ drama, size = 'md' }: DramaCardProps) {
  const colors = useColors();
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const cardW = size === 'sm' ? 110 : size === 'lg' ? 160 : 130;
  const cardH = size === 'sm' ? 155 : size === 'lg' ? 225 : 185;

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
        <View style={[styles.poster, { width: cardW, height: cardH, borderRadius: colors.radius }]}>
          <LinearGradient
            colors={[drama.posterColors[1], drama.posterColors[0]]}
            start={{ x: 0.3, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.7)']}
            locations={[0.5, 1]}
            style={StyleSheet.absoluteFill}
          />
          {drama.isPremium && (
            <View style={styles.premiumBadge}>
              <Text style={styles.premiumText}>PRO</Text>
            </View>
          )}
          <View style={styles.bottomInfo}>
            <Text style={styles.episodeCount} numberOfLines={1}>
              {drama.episodeCount} EP
            </Text>
          </View>
        </View>
        <Text style={[styles.cardTitle, { color: colors.foreground }]} numberOfLines={2}>
          {drama.title}
        </Text>
        <View style={styles.ratingRow}>
          <Ionicons name="star" size={10} color="#FFB800" />
          <Text style={[styles.ratingText, { color: colors.mutedForeground }]}>
            {drama.rating}
          </Text>
          <Text style={[styles.viewsText, { color: colors.mutedForeground }]}>
            {' '}• {drama.views}
          </Text>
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

const styles = StyleSheet.create({
  poster: {
    overflow: 'hidden',
    justifyContent: 'space-between',
    padding: 8,
  },
  premiumBadge: {
    alignSelf: 'flex-end',
    backgroundColor: '#FFB800',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  premiumText: {
    color: '#000',
    fontSize: 9,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 0.5,
  },
  bottomInfo: {
    alignSelf: 'flex-end',
  },
  episodeCount: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 10,
    fontFamily: 'Inter_500Medium',
  },
  cardTitle: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    marginTop: 7,
    lineHeight: 16,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
  },
  ratingText: {
    fontSize: 10,
    fontFamily: 'Inter_400Regular',
    marginLeft: 3,
  },
  viewsText: {
    fontSize: 10,
    fontFamily: 'Inter_400Regular',
  },
  section: {
    marginBottom: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.2,
  },
  seeAll: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
  },
  scrollContent: {
    paddingHorizontal: 16,
    gap: 10,
  },
});
