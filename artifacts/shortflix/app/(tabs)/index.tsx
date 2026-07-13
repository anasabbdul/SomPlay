import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HorizontalSection } from '@/components/DramaCard';
import HeroBanner from '@/components/HeroBanner';
import { DRAMAS, HOME_SECTIONS } from '@/constants/data';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';

function TopNavBar() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === 'web' ? 67 + insets.top : insets.top;

  return (
    <View style={[styles.topNav, { paddingTop: topPad + 10, backgroundColor: colors.background }]}>
      <View style={styles.topNavRow}>
        <View style={styles.brandRow}>
          <View style={[styles.brandIcon, { backgroundColor: colors.primary }]}>
            <Text style={styles.brandLetter}>S</Text>
          </View>
          <Text style={[styles.brandName, { color: colors.foreground }]}>ShortFlix</Text>
        </View>
        <View style={styles.topNavActions}>
          <TouchableOpacity
            onPress={() => router.push('/subscription')}
            style={[styles.premiumBtn, { backgroundColor: '#FFB800' + '18', borderColor: '#FFB800' + '55' }]}
          >
            <MaterialCommunityIcons name="crown" size={13} color="#FFB800" />
            <Text style={styles.premiumBtnText}>Premium</Text>
          </TouchableOpacity>
          <TouchableOpacity hitSlop={10} style={styles.iconBtn}>
            <Ionicons name="notifications-outline" size={22} color={colors.foreground} />
          </TouchableOpacity>
        </View>
      </View>

      <Pressable
        onPress={() => router.push('/(tabs)/search')}
        style={[styles.searchBar, { backgroundColor: colors.card, borderColor: colors.border }]}
      >
        <Feather name="search" size={16} color={colors.mutedForeground} />
        <Text style={[styles.searchPlaceholder, { color: colors.mutedForeground }]}>
          Search dramas, genres, cast…
        </Text>
        <Feather name="mic" size={16} color={colors.mutedForeground} />
      </Pressable>
    </View>
  );
}

export default function HomeScreen() {
  const colors = useColors();
  const { continueWatching } = useApp();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1200);
  }, []);

  const sections = HOME_SECTIONS.map((s) => ({
    ...s,
    dramas: s.dramaIndices.map((i) => DRAMAS[i]).filter(Boolean),
  }));

  const cwDramas = continueWatching
    .map((item) => DRAMAS.find((d) => d.id === item.dramaId))
    .filter(Boolean) as typeof DRAMAS;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <TopNavBar />
      <FlatList
        data={sections}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Platform.OS === 'web' ? 34 : 20 },
        ]}
        ListHeaderComponent={
          <View>
            <HeroBanner drama={DRAMAS[0]} />
            <View style={{ height: 20 }} />
            {cwDramas.length > 0 && (
              <HorizontalSection title="Continue Watching" dramas={cwDramas} />
            )}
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { gap: 0 },
  topNav: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 10,
  },
  topNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  searchPlaceholder: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
  },
});
