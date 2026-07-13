import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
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

import { DramaCard } from '@/components/DramaCard';
import { CATEGORIES, DRAMAS } from '@/constants/data';
import { useColors } from '@/hooks/useColors';

const TRENDING_SEARCHES = [
  "The CEO's Secret", 'Moonbound', 'Pack Law', 'Revenge drama', 'Billionaire romance',
];

const RECENT_SEARCHES_DEFAULT = ['Mafia series', 'Fantasy 2024', 'CEO romance'];

export default function SearchScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [recentSearches] = useState(RECENT_SEARCHES_DEFAULT);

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

  const topPadding =
    Platform.OS === 'web'
      ? 67 + insets.top
      : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          { paddingTop: topPadding + 12, backgroundColor: colors.background },
        ]}
      >
        <View style={[styles.searchBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="search" size={18} color={colors.mutedForeground} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search dramas, genres, cast..."
            placeholderTextColor={colors.mutedForeground}
            style={[styles.searchInput, { color: colors.foreground }]}
            returnKeyType="search"
            autoCapitalize="none"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')} hitSlop={8}>
              <Ionicons name="close-circle" size={16} color={colors.mutedForeground} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categories}
        style={[styles.categoryBar, { borderBottomColor: colors.border }]}
      >
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat}
            onPress={() => setSelectedCategory(cat)}
            style={[
              styles.categoryChip,
              {
                backgroundColor:
                  selectedCategory === cat ? colors.primary : colors.card,
                borderColor: selectedCategory === cat ? colors.primary : colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.categoryText,
                {
                  color:
                    selectedCategory === cat ? colors.primaryForeground : colors.mutedForeground,
                  fontFamily:
                    selectedCategory === cat ? 'Inter_600SemiBold' : 'Inter_400Regular',
                },
              ]}
            >
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {isSearching ? (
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
              <Ionicons name="film-outline" size={40} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                No results for "{query}"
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
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
            Recent Searches
          </Text>
          {recentSearches.map((s) => (
            <TouchableOpacity
              key={s}
              onPress={() => setQuery(s)}
              style={[styles.searchSuggestion, { borderBottomColor: colors.border }]}
            >
              <Ionicons name="time-outline" size={16} color={colors.mutedForeground} />
              <Text style={[styles.suggestionText, { color: colors.foreground }]}>{s}</Text>
            </TouchableOpacity>
          ))}
          <View style={{ height: 16 }} />
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
            Trending Searches
          </Text>
          {TRENDING_SEARCHES.map((s, i) => (
            <TouchableOpacity
              key={s}
              onPress={() => setQuery(s)}
              style={[styles.searchSuggestion, { borderBottomColor: colors.border }]}
            >
              <Text style={[styles.trendingNum, { color: colors.primary }]}>{i + 1}</Text>
              <Text style={[styles.suggestionText, { color: colors.foreground }]}>{s}</Text>
              <Ionicons
                name="trending-up"
                size={14}
                color={colors.primary}
                style={{ marginLeft: 'auto' }}
              />
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
  },
  categoryBar: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    maxHeight: 52,
  },
  categories: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  categoryText: {
    fontSize: 13,
  },
  gridContent: {
    padding: 12,
    gap: 4,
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
    fontFamily: 'Inter_400Regular',
  },
  suggestionsContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  sectionLabel: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  searchSuggestion: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  suggestionText: {
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
  },
  trendingNum: {
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
    width: 20,
  },
});
