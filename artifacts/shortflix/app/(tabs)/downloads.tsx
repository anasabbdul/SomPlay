import { Feather, Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React from 'react';
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DRAMAS, getEpisodes } from '@/constants/data';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';

export default function DownloadsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { downloaded, toggleDownload } = useApp();

  const topPad = Platform.OS === 'web' ? 67 + insets.top : insets.top + 12;

  const downloadedEpisodes = DRAMAS.flatMap((drama) =>
    getEpisodes(drama.id)
      .filter((ep) => downloaded.includes(ep.id))
      .map((ep) => ({ ...ep, drama })),
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad }]}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Downloads</Text>
        {downloadedEpisodes.length > 0 && (
          <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>
            {downloadedEpisodes.length} episodes
          </Text>
        )}
      </View>

      {downloadedEpisodes.length === 0 ? (
        <View style={styles.emptyState}>
          <Feather name="download" size={52} color={colors.border} />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
            No Downloads
          </Text>
          <Text style={[styles.emptyDesc, { color: colors.mutedForeground }]}>
            Download episodes to watch offline anytime
          </Text>
          <TouchableOpacity
            onPress={() => router.push('/(tabs)/')}
            style={[styles.browseBtn, { backgroundColor: colors.primary }]}
          >
            <Text style={[styles.browseBtnText, { color: colors.primaryForeground }]}>
              Browse Dramas
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={downloadedEpisodes}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentInsetAdjustmentBehavior="automatic"
          contentContainerStyle={[
            styles.list,
            { paddingBottom: Platform.OS === 'web' ? 34 : 20 },
          ]}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => router.push(`/player/${item.dramaId}?episode=${item.episodeNumber}`)}
              activeOpacity={0.8}
              style={[styles.episodeRow, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <View style={[styles.posterPlaceholder, { backgroundColor: item.drama.posterColors[0] }]}>
                <Ionicons name="play" size={18} color="rgba(255,255,255,0.7)" />
              </View>
              <View style={styles.episodeInfo}>
                <Text style={[styles.dramaTitle, { color: colors.foreground }]} numberOfLines={1}>
                  {item.drama.title}
                </Text>
                <Text style={[styles.epMeta, { color: colors.mutedForeground }]}>
                  Ep {item.episodeNumber} • {item.title}
                </Text>
                <Text style={[styles.duration, { color: colors.mutedForeground }]}>
                  {item.duration}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => {
                  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
                  toggleDownload(item.id);
                }}
                style={styles.deleteBtn}
                hitSlop={8}
              >
                <Feather name="trash-2" size={16} color={colors.destructive} />
              </TouchableOpacity>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 2,
  },
  headerTitle: {
    fontSize: 28,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.5,
  },
  headerSub: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontFamily: 'Inter_600SemiBold',
  },
  emptyDesc: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    lineHeight: 20,
  },
  browseBtn: {
    marginTop: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  browseBtnText: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
  list: {
    padding: 16,
    gap: 10,
  },
  episodeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 10,
    gap: 12,
  },
  posterPlaceholder: {
    width: 64,
    height: 64,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  episodeInfo: {
    flex: 1,
    gap: 3,
  },
  dramaTitle: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  epMeta: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  duration: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
  },
  deleteBtn: {
    padding: 6,
  },
});
