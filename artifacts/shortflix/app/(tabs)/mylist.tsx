import { Feather, Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DRAMAS } from '@/constants/data';
import type { Drama } from '@/constants/data';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import { useI18n } from '@/hooks/useI18n';
import { useEpisodeUnlock } from '@/utils/unlock';

type FilterKey = 'all' | 'watching' | 'saved';

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'watching', label: 'Watching' },
  { key: 'saved', label: 'Not Started' },
];

const { width: SCREEN_W } = Dimensions.get('window');
const H_PAD = 20;
const GAP = 14;
const COLS = 2;
const CARD_W = (SCREEN_W - H_PAD * 2 - GAP) / COLS;
const CARD_H = CARD_W * 1.45;

export default function MyListScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { favorites, toggleFavorite, getProgress } = useApp();
  const { t } = useI18n();
  const { openEpisodeWithUnlock } = useEpisodeUnlock();
  const [filter, setFilter] = useState<FilterKey>('all');
  const [refreshing, setRefreshing] = useState(false);

  const topPad = Platform.OS === 'web' ? 67 + insets.top : insets.top + 14;

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setTimeout(() => setRefreshing(false), 600);
  }, []);

  const myDramas = useMemo(() => {
    const list = favorites
      .map((id) => DRAMAS.find((d) => d.id === id))
      .filter((d): d is Drama => Boolean(d));

    if (filter === 'watching') {
      return list.filter((d) => Boolean(getProgress(d.id)));
    }
    if (filter === 'saved') {
      return list.filter((d) => !getProgress(d.id));
    }
    return list;
  }, [favorites, filter, getProgress]);

  const watchingCount = useMemo(
    () => favorites.filter((id) => Boolean(getProgress(id))).length,
    [favorites, getProgress],
  );

  const removeItem = (dramaId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    toggleFavorite(dramaId);
  };

  const renderCard = ({ item }: { item: Drama }) => {
    const progress = getProgress(item.id);
    const progressPct = progress ? Math.round(progress.progress * 100) : 0;

    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.88}
        onPress={() => {
          if (progress) {
            openEpisodeWithUnlock(item.id, progress.episodeNumber);
          } else {
            router.push(`/drama/${item.id}`);
          }
        }}
      >
        <View style={styles.posterWrap}>
          {item.posterUrl ? (
            <Image source={{ uri: item.posterUrl }} style={styles.poster} resizeMode="cover" />
          ) : (
            <LinearGradient
              colors={[item.posterColors[1], item.posterColors[0]]}
              start={{ x: 0.2, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.poster}
            />
          )}

          <LinearGradient
            colors={['rgba(0,0,0,0.15)', 'transparent', 'rgba(0,0,0,0.88)']}
            locations={[0, 0.45, 1]}
            style={StyleSheet.absoluteFill}
          />

          <View style={styles.cardTopRow}>
            <View style={styles.ratingPill}>
              <Ionicons name="star" size={9} color="#FFB800" />
              <Text style={styles.ratingText}>{item.rating}</Text>
            </View>

            <TouchableOpacity
              style={styles.removeBtn}
              hitSlop={10}
              onPress={() => removeItem(item.id)}
              activeOpacity={0.75}
            >
              <Ionicons name="bookmark" size={14} color="#FFB800" />
            </TouchableOpacity>
          </View>

          {progress ? (
            <View style={styles.progressBlock}>
              <Text style={styles.epLabel}>EP {progress.episodeNumber}</Text>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${Math.max(progressPct, 4)}%` }]} />
              </View>
            </View>
          ) : (
            <View style={styles.playHint}>
              <Ionicons name="play" size={12} color="#fff" />
              <Text style={styles.playHintText}>{item.episodeCount} eps</Text>
            </View>
          )}
        </View>

        <Text style={[styles.cardTitle, { color: colors.foreground }]} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={[styles.cardMeta, { color: colors.mutedForeground }]} numberOfLines={1}>
          {item.genres.slice(0, 2).join(' · ')}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Ambient top wash */}
      <LinearGradient
        colors={['rgba(255,184,0,0.06)', 'transparent']}
        style={styles.ambient}
        pointerEvents="none"
      />

      <View style={[styles.header, { paddingTop: topPad }]}>
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.headerTitle, { color: colors.foreground }]}>{t('myList')}</Text>
            <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>
              Your saved short dramas
            </Text>
          </View>

          {favorites.length > 0 && (
            <View style={styles.countPill}>
              <Ionicons name="bookmark" size={12} color="#FFB800" />
              <Text style={styles.countText}>{favorites.length}</Text>
            </View>
          )}
        </View>

        {favorites.length > 0 && (
          <View style={styles.filterRow}>
            {FILTERS.map((f) => {
              const active = filter === f.key;
              const count =
                f.key === 'all'
                  ? favorites.length
                  : f.key === 'watching'
                    ? watchingCount
                    : favorites.length - watchingCount;

              return (
                <TouchableOpacity
                  key={f.key}
                  onPress={() => {
                    Haptics.selectionAsync();
                    setFilter(f.key);
                  }}
                  activeOpacity={0.8}
                  style={[
                    styles.filterChip,
                    active && styles.filterChipActive,
                  ]}
                >
                  <Text style={[styles.filterLabel, active && styles.filterLabelActive]}>
                    {f.label}
                  </Text>
                  <Text style={[styles.filterCount, active && styles.filterCountActive]}>
                    {count}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </View>

      {favorites.length === 0 ? (
        <View style={styles.emptyState}>
          <View style={styles.emptyIconRing}>
            <LinearGradient
              colors={['rgba(255,184,0,0.18)', 'rgba(255,184,0,0.04)']}
              style={styles.emptyIconInner}
            >
              <Ionicons name="bookmark-outline" size={34} color="#FFB800" />
            </LinearGradient>
          </View>
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
            Nothing saved yet
          </Text>
          <Text style={[styles.emptyDesc, { color: colors.mutedForeground }]}>
            Tap the bookmark on Home, Plays, or a drama page — then come back here to resume
            anything you start.
          </Text>
          <View style={styles.emptyActions}>
            <TouchableOpacity
              onPress={() => router.push('/(tabs)/reels')}
              style={styles.primaryBtn}
              activeOpacity={0.85}
            >
              <Ionicons name="play" size={15} color="#000" />
              <Text style={styles.primaryBtnText}>Browse Plays</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push('/')}
              style={styles.secondaryBtn}
              activeOpacity={0.85}
            >
              <Text style={styles.secondaryBtnText}>Find something on Home</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : myDramas.length === 0 ? (
        <View style={styles.emptyState}>
          <Feather name="film" size={36} color="rgba(255,255,255,0.25)" />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
            No titles here
          </Text>
          <Text style={[styles.emptyDesc, { color: colors.mutedForeground }]}>
            Switch filters to see the rest of your list.
          </Text>
        </View>
      ) : (
        <FlatList
          data={myDramas}
          keyExtractor={(item) => item.id}
          numColumns={COLS}
          showsVerticalScrollIndicator={false}
          contentInsetAdjustmentBehavior="automatic"
          contentContainerStyle={[
            styles.list,
            { paddingBottom: Platform.OS === 'web' ? 48 : insets.bottom + 96 },
          ]}
          columnWrapperStyle={styles.columnWrapper}
          renderItem={renderCard}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor="#FFB800"
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  ambient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 180,
  },
  header: {
    paddingHorizontal: H_PAD,
    paddingBottom: 14,
    gap: 18,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  headerTitle: {
    fontSize: 30,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.8,
  },
  headerSub: {
    marginTop: 4,
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    letterSpacing: 0.1,
  },
  countPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: 'rgba(255,184,0,0.12)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,184,0,0.28)',
  },
  countText: {
    color: '#FFB800',
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  filterChipActive: {
    backgroundColor: '#FFFFFF',
    borderColor: '#FFFFFF',
  },
  filterLabel: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 12.5,
    fontFamily: 'Inter_500Medium',
  },
  filterLabelActive: {
    color: '#000000',
  },
  filterCount: {
    color: 'rgba(255,255,255,0.35)',
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
  },
  filterCountActive: {
    color: 'rgba(0,0,0,0.45)',
  },
  list: {
    paddingHorizontal: H_PAD,
    paddingTop: 4,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: 22,
  },
  card: {
    width: CARD_W,
    gap: 8,
  },
  posterWrap: {
    width: CARD_W,
    height: CARD_H,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#121212',
  },
  poster: {
    ...StyleSheet.absoluteFillObject,
  },
  cardTopRow: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  ratingText: {
    color: '#fff',
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
  },
  removeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  progressBlock: {
    position: 'absolute',
    left: 10,
    right: 10,
    bottom: 12,
    gap: 5,
  },
  epLabel: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 0.4,
  },
  progressTrack: {
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.22)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
    backgroundColor: '#FFB800',
  },
  playHint: {
    position: 'absolute',
    left: 10,
    bottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  playHintText: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
  },
  cardTitle: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: -0.2,
    lineHeight: 18,
    minHeight: 36,
  },
  cardMeta: {
    fontSize: 11.5,
    fontFamily: 'Inter_400Regular',
    marginTop: -4,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 36,
    gap: 12,
    marginBottom: 72,
  },
  emptyIconRing: {
    marginBottom: 8,
    padding: 2,
    borderRadius: 48,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,184,0,0.25)',
  },
  emptyIconInner: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.4,
    textAlign: 'center',
  },
  emptyDesc: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    lineHeight: 21,
    maxWidth: 290,
  },
  emptyActions: {
    marginTop: 10,
    gap: 10,
    width: '100%',
    maxWidth: 260,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    paddingVertical: 14,
    borderRadius: 12,
  },
  primaryBtnText: {
    color: '#000000',
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
  secondaryBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.14)',
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  secondaryBtnText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
});
