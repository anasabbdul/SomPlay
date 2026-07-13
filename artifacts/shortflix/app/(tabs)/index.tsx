import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HorizontalSection, ContinueWatchingSection, StartWatchingEmptyCard } from '@/components/DramaCard';
import HeroBanner from '@/components/HeroBanner';
import { HomeSkeleton } from '@/components/Skeleton';
import { DRAMAS, HOME_SECTIONS, CATEGORIES } from '@/constants/data';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import { OnboardingModal, useWelcomeOnboarding } from '@/components/OnboardingModal';

function shuffle<T>(items: T[], seed: number): T[] {
  const next = [...items];
  let s = seed || 1;
  for (let i = next.length - 1; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

interface TopNavBarProps {
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
}

function TopNavBar({ selectedCategory, onSelectCategory }: TopNavBarProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === 'web' ? 67 + insets.top : insets.top;

  return (
    <View style={[styles.topNav, { paddingTop: topPad + 10, backgroundColor: colors.background }]}>
      <View style={styles.topNavRow}>
        <View style={styles.brandRow}>
          <View style={[styles.brandIcon, { backgroundColor: 'rgba(255,255,255,0.1)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' }]}>
            <Text style={[styles.brandLetter, { color: '#fff' }]}>S</Text>
          </View>
          <Text style={[styles.brandName, { color: colors.foreground }]}>SomPlay</Text>
        </View>
        <View style={styles.topNavActions}>
          <TouchableOpacity
            onPress={() => router.push('/subscription')}
            style={[styles.premiumBtn, { backgroundColor: '#FFB800' + '18', borderColor: '#FFB800' + '55' }]}
          >
            <MaterialCommunityIcons name="crown" size={13} color="#FFB800" />
            <Text style={styles.premiumBtnText}>Premium</Text>
          </TouchableOpacity>
          <TouchableOpacity
            hitSlop={10}
            style={styles.iconBtn}
            onPress={() => router.push('/notifications')}
          >
            <Ionicons name="notifications-outline" size={22} color={colors.foreground} />
          </TouchableOpacity>
        </View>
      </View>

      <Pressable
        onPress={() => router.push('/(tabs)/search')}
        style={styles.searchBar}
      >
        <Feather name="search" size={16} color={colors.mutedForeground} />
        <Text style={[styles.searchPlaceholder, { color: colors.mutedForeground }]}>
          Search dramas, genres, cast…
        </Text>
        <TouchableOpacity
          hitSlop={8}
          onPress={(e) => {
            e.stopPropagation?.();
            router.push('/(tabs)/search');
          }}
        >
          <Feather name="sliders" size={16} color={colors.mutedForeground} />
        </TouchableOpacity>
      </Pressable>

      {/* Genres horizontal scrollable list */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoriesScroll}
        contentContainerStyle={styles.categoriesContent}
      >
        {CATEGORIES.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <TouchableOpacity
              key={cat}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                onSelectCategory(cat);
              }}
              style={styles.categoryPill}
              activeOpacity={0.85}
            >
              <Text
                style={[
                  styles.categoryText,
                  active
                    ? { color: '#fff', fontFamily: 'Inter_700Bold' }
                    : { color: 'rgba(255,255,255,0.45)' },
                ]}
              >
                {cat}
              </Text>
              <View
                style={[
                  styles.activeLine,
                  active ? { backgroundColor: '#fff' } : { backgroundColor: 'transparent' },
                ]}
              />
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

export default function HomeScreen() {
  const colors = useColors();
  const { continueWatching, isLoading } = useApp();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [feedSeed, setFeedSeed] = useState(1);
  const [bootstrapping, setBootstrapping] = useState(true);
  const welcome = useWelcomeOnboarding();
  // RTL is synced at app root; keep home lean

  useEffect(() => {
    const t = setTimeout(() => setBootstrapping(false), 450);
    return () => clearTimeout(t);
  }, []);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setTimeout(() => {
      setFeedSeed((s) => s + 1);
      setRefreshing(false);
    }, 700);
  }, []);

  const sections = useMemo(() => {
    const mapped = HOME_SECTIONS.map((s) => {
      const allDramas = s.dramaIndices.map((i) => DRAMAS[i]).filter(Boolean);
      const filteredDramas =
        selectedCategory === 'All'
          ? allDramas
          : allDramas.filter((d) => d.genres.includes(selectedCategory));
      return {
        ...s,
        dramas: shuffle(filteredDramas, feedSeed + s.id.length),
      };
    }).filter((s) => s.dramas.length > 0);

    return feedSeed > 1 ? shuffle(mapped, feedSeed) : mapped;
  }, [selectedCategory, feedSeed]);

  const cwItems = useMemo(
    () =>
      continueWatching
        .map((item) => {
          const drama = DRAMAS.find((d) => d.id === item.dramaId);
          if (!drama) return null;
          return {
            drama,
            episodeNumber: item.episodeNumber,
            progress: item.progress,
          };
        })
        .filter(Boolean) as {
        drama: (typeof DRAMAS)[number];
        episodeNumber: number;
        progress: number;
      }[],
    [continueWatching],
  );

  const activeHeroDrama =
    selectedCategory === 'All'
      ? DRAMAS[feedSeed % DRAMAS.length]
      : DRAMAS.find((d) => d.genres.includes(selectedCategory)) || DRAMAS[0];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <OnboardingModal visible={welcome.visible} onDone={welcome.dismiss} />
      <TopNavBar selectedCategory={selectedCategory} onSelectCategory={setSelectedCategory} />
      {isLoading || bootstrapping ? (
        <HomeSkeleton />
      ) : (
      <FlatList
        data={sections}
        keyExtractor={(item) => `${item.id}-${feedSeed}`}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Platform.OS === 'web' ? 80 : 120, flexGrow: 1 },
        ]}
        ListHeaderComponent={
          <View>
            <HeroBanner drama={activeHeroDrama} />
            <View style={{ height: 20 }} />
            {selectedCategory === 'All' &&
              (cwItems.length > 0 ? (
                <ContinueWatchingSection items={cwItems} />
              ) : (
                <StartWatchingEmptyCard />
              ))}
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyFilter}>
            <Feather name="film" size={36} color="rgba(255,255,255,0.25)" />
            <Text style={[styles.emptyFilterTitle, { color: colors.foreground }]}>
              No titles in {selectedCategory}
            </Text>
            <Text style={[styles.emptyFilterDesc, { color: colors.mutedForeground }]}>
              Try another genre, or pull down to refresh the feed.
            </Text>
            <TouchableOpacity
              onPress={() => setSelectedCategory('All')}
              style={[styles.emptyFilterBtn, { backgroundColor: colors.primary }]}
              activeOpacity={0.85}
            >
              <Text style={styles.emptyFilterBtnText}>Show all</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item }) => (
          <HorizontalSection title={item.title} dramas={item.dramas} />
        )}
        ItemSeparatorComponent={() => <View style={{ height: 20 }} />}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
          />
        }
      />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { gap: 0 },
  emptyFilter: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingVertical: 64,
    gap: 10,
  },
  emptyFilterTitle: {
    fontSize: 18,
    fontFamily: 'Inter_600SemiBold',
    marginTop: 4,
  },
  emptyFilterDesc: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    lineHeight: 19,
  },
  emptyFilterBtn: {
    marginTop: 10,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  emptyFilterBtnText: {
    color: '#fff',
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  topNav: {
    paddingBottom: 12,
    gap: 10,
  },
  topNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandIcon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandLetter: {
    color: '#fff',
    fontSize: 17,
    fontFamily: 'Inter_700Bold',
  },
  brandName: {
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.4,
  },
  topNavActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  premiumBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
  },
  premiumBtnText: {
    color: '#FFB800',
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  iconBtn: {
    padding: 2,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    backgroundColor: 'rgba(255,255,255,0.06)',
    paddingHorizontal: 16,
    paddingVertical: 11,
    marginHorizontal: 16,
  },
  searchPlaceholder: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
  },
  categoriesScroll: {
    marginTop: 4,
  },
  categoriesContent: {
    gap: 8,
    paddingHorizontal: 16,
  },
  categoryPill: {
    paddingHorizontal: 12,
    paddingTop: 6,
    paddingBottom: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryText: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: -0.1,
  },
  activeLine: {
    height: 3,
    width: 16,
    borderRadius: 1.5,
    marginTop: 6,
  },
});
