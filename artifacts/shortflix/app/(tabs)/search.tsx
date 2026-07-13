import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DramaCard, HorizontalSection } from '@/components/DramaCard';
import { SearchSkeleton } from '@/components/Skeleton';
import { CATEGORIES, DRAMAS } from '@/constants/data';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import { useI18n } from '@/hooks/useI18n';

function parseViews(views: string): number {
  const n = parseFloat(views);
  if (Number.isNaN(n)) return 0;
  if (views.toUpperCase().includes('M')) return n * 1_000_000;
  if (views.toUpperCase().includes('K')) return n * 1_000;
  return n;
}

const MOST_SEARCHED = [...DRAMAS]
  .sort((a, b) => parseViews(b.views) - parseViews(a.views))
  .slice(0, 8);

export default function SearchScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { recentSearches, addRecentSearch, clearRecentSearches, isLoading } = useApp();
  const { t } = useI18n();
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setBooting(false), 350);
    return () => clearTimeout(timer);
  }, []);

  const commitSearch = (value: string) => {
    const q = value.trim();
    setQuery(q);
    if (q) addRecentSearch(q);
  };

  const results = useMemo(() => {
    const q = query.toLowerCase().trim();
    return DRAMAS.filter((d) => {
      const matchesQuery =
        q === '' ||
        d.title.toLowerCase().includes(q) ||
        d.genres.some((g) => g.toLowerCase().includes(q)) ||
        d.tags.some((t) => t.toLowerCase().includes(q)) ||
        d.cast.some((c) => c.toLowerCase().includes(q));
      const matchesCategory =
        selectedCategory === 'All' || d.genres.includes(selectedCategory);
      return matchesQuery && matchesCategory;
    });
  }, [query, selectedCategory]);

  const isSearching = query.trim().length > 0 || selectedCategory !== 'All';

  const topPadding = Platform.OS === 'web' ? 67 + insets.top : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          { paddingTop: topPadding + 12, backgroundColor: colors.background },
        ]}
      >
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color="rgba(255,255,255,0.4)" />
          <TextInput
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => commitSearch(query)}
            placeholder={t('searchPlaceholder')}
            placeholderTextColor="rgba(255,255,255,0.4)"
            style={[styles.searchInput, { color: colors.foreground }]}
            returnKeyType="search"
            autoCapitalize="none"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')} hitSlop={8}>
              <Ionicons name="close-circle" size={16} color="rgba(255,255,255,0.4)" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryBar}
        contentContainerStyle={styles.categories}
      >
        {CATEGORIES.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <TouchableOpacity
              key={cat}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setSelectedCategory(cat);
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

      {isLoading || booting ? (
        <SearchSkeleton />
      ) : isSearching ? (
        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          numColumns={3}
          showsVerticalScrollIndicator={false}
          contentInsetAdjustmentBehavior="automatic"
          contentContainerStyle={[
            styles.gridContent,
            { paddingBottom: Platform.OS === 'web' ? 34 : 20 },
          ]}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="film-outline" size={40} color="rgba(255,255,255,0.3)" />
              <Text style={[styles.emptyText, { color: 'rgba(255,255,255,0.4)' }]}>
                No results found
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.gridItem}>
              <DramaCard drama={item} size="sm" />
            </View>
          )}
        />
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentInsetAdjustmentBehavior="automatic"
          contentContainerStyle={[
            styles.suggestionsContent,
            { paddingBottom: Platform.OS === 'web' ? 34 : 20 },
          ]}
        >
          <View style={styles.recentBlock}>
            <View style={styles.recentHeader}>
              <Text style={[styles.sectionLabel, { marginBottom: 0 }]}>
                Recent Searches
              </Text>
              {recentSearches.length > 0 && (
                <TouchableOpacity onPress={clearRecentSearches} hitSlop={8}>
                  <Text style={[styles.clearRecent, { color: colors.mutedForeground }]}>Clear</Text>
                </TouchableOpacity>
              )}
            </View>
            {recentSearches.length === 0 ? (
              <Text style={[styles.emptyRecent, { color: colors.mutedForeground }]}>
                Searches you run will appear here
              </Text>
            ) : (
              recentSearches.map((s) => (
                <TouchableOpacity
                  key={s}
                  onPress={() => commitSearch(s)}
                  style={styles.searchSuggestion}
                  activeOpacity={0.7}
                >
                  <Ionicons name="time-outline" size={16} color="rgba(255,255,255,0.4)" />
                  <Text style={[styles.suggestionText, { color: colors.foreground }]}>{s}</Text>
                </TouchableOpacity>
              ))
            )}
          </View>

          <View style={styles.mostSearchedBlock}>
            <HorizontalSection title="Most Searched" dramas={MOST_SEARCHED} />
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    backgroundColor: 'rgba(255,255,255,0.06)',
    paddingHorizontal: 16,
    paddingVertical: 11,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontFamily: 'Inter_500Medium',
    padding: 0,
  },
  categoryBar: {
    maxHeight: 52,
  },
  categories: {
    paddingHorizontal: 16,
    gap: 8,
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
  gridContent: {
    paddingHorizontal: 12,
    paddingTop: 16,
  },
  gridItem: {
    flex: 1,
    padding: 4,
    alignItems: 'center',
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 80,
    gap: 12,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
  suggestionsContent: {
    paddingTop: 16,
  },
  recentBlock: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  mostSearchedBlock: {
    marginTop: 12,
  },
  sectionLabel: {
    fontSize: 12,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.4)',
    marginBottom: 8,
  },
  recentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  clearRecent: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
  },
  emptyRecent: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    marginBottom: 8,
  },
  searchSuggestion: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.08)',
    gap: 12,
  },
  suggestionText: {
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
  },
});
