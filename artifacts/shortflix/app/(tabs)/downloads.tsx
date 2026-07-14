import { Feather, Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  FlatList,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DRAMAS, getEpisodes } from '@/constants/data';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import { useI18n } from '@/hooks/useI18n';
import { useEpisodeUnlock } from '@/utils/unlock';

export default function DownloadsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const { downloaded, toggleDownload, user } = useApp();
  const { openEpisodeWithUnlock } = useEpisodeUnlock();
  const [refreshing, setRefreshing] = useState(false);

  const topPad = Platform.OS === 'web' ? 67 + insets.top : insets.top + 12;

  const downloadedEpisodes = DRAMAS.flatMap((drama) =>
    getEpisodes(drama.id)
      .filter((ep) => downloaded.includes(ep.id))
      .map((ep) => ({ ...ep, drama })),
  );

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setTimeout(() => setRefreshing(false), 600);
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad }]}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>{t('downloads')}</Text>
        {downloadedEpisodes.length > 0 && (
          <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>
            {t('downloadsDemoHint').replace('{count}', String(downloadedEpisodes.length))}
          </Text>
        )}
      </View>

      {downloadedEpisodes.length === 0 ? (
        <View style={styles.emptyState}>
          <View style={styles.emptyIconRing}>
            <LinearGradient
              colors={['rgba(5,255,144,0.18)', 'rgba(5,255,144,0.04)']}
              style={styles.emptyIconInner}
            >
              <Feather name="download" size={30} color="#05FF90" />
            </LinearGradient>
          </View>
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              {t('noDownloads')}
            </Text>
          <Text style={[styles.emptyDesc, { color: colors.mutedForeground }]}>
            {user?.isPremium
              ? 'Save episodes here for quick access. Files aren’t stored offline in this demo — playback still uses the app stream.'
              : 'VIP members can save episodes for quick access. Offline files aren’t included in this demo yet.'}
          </Text>
          <View style={styles.emptyActions}>
            {!user?.isPremium && (
              <TouchableOpacity
                onPress={() => router.push('/subscription')}
                style={[styles.browseBtn, { backgroundColor: '#FFB800' }]}
                activeOpacity={0.85}
              >
                <Text style={[styles.browseBtnText, { color: '#000' }]}>Get VIP</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              onPress={() => router.push('/')}
              style={[
                styles.browseBtn,
                {
                  backgroundColor: user?.isPremium ? colors.primary : 'rgba(255,255,255,0.08)',
                },
              ]}
              activeOpacity={0.85}
            >
              <Text
                style={[
                  styles.browseBtnText,
                  { color: user?.isPremium ? colors.primaryForeground : '#fff' },
                ]}
              >
                {t('browseDramas')}
              </Text>
            </TouchableOpacity>
          </View>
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
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={colors.primary}
            />
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => openEpisodeWithUnlock(item.dramaId, item.episodeNumber)}
              activeOpacity={0.8}
              style={[
                styles.episodeRow,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View
                style={[
                  styles.posterPlaceholder,
                  { backgroundColor: item.drama.posterColors[0] },
                ]}
              >
                <Ionicons name="play" size={18} color="rgba(255,255,255,0.7)" />
              </View>
              <View style={styles.episodeInfo}>
                <Text
                  style={[styles.dramaTitle, { color: colors.foreground }]}
                  numberOfLines={1}
                >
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
  emptyIconRing: {
    width: 84,
    height: 84,
    borderRadius: 42,
    marginBottom: 4,
  },
  emptyIconInner: {
    flex: 1,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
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
  emptyActions: {
    marginTop: 8,
    gap: 10,
    width: '100%',
    maxWidth: 280,
  },
  browseBtn: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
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
