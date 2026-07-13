import { Feather, Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useColors } from '@/hooks/useColors';

interface NotificationItem {
  id: string;
  title: string;
  body: string;
  time: string;
  unread: boolean;
  type: 'episode' | 'promo' | 'system' | 'cast';
  href: string;
}

const READ_KEY = '@somplay/notificationReadIds';

const INITIAL: NotificationItem[] = [
  {
    id: '1',
    title: 'Continue Moonbound',
    body: 'Episode 12 is ready — jump back in where you left off.',
    time: '2h ago',
    unread: true,
    type: 'episode',
    href: '/player/drama3?episode=12',
  },
  {
    id: '2',
    title: 'VIP weekend deal',
    body: 'Unlock unlimited episodes with yearly VIP and save 33%.',
    time: 'Yesterday',
    unread: true,
    type: 'promo',
    href: '/subscription',
  },
  {
    id: '3',
    title: 'Download complete',
    body: "The CEO's Secret — Episode 4 is ready in Downloads.",
    time: '2d ago',
    unread: false,
    type: 'system',
    href: '/(tabs)/downloads',
  },
  {
    id: '4',
    title: 'Elena Voss trending',
    body: 'New cast buzz — tap to see her filmography.',
    time: '3d ago',
    unread: false,
    type: 'cast',
    href: '/cast/Elena%20Voss',
  },
  {
    id: '5',
    title: 'New episodes: Crimson Vows',
    body: 'Fresh chapters dropped — open the drama to watch.',
    time: '4d ago',
    unread: true,
    type: 'episode',
    href: '/drama/drama2',
  },
];

function iconFor(type: NotificationItem['type']) {
  if (type === 'promo') return 'crown';
  if (type === 'system') return 'download-cloud';
  if (type === 'cast') return 'user';
  return 'play-circle';
}

export default function NotificationsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [items, setItems] = useState(INITIAL);
  const [ready, setReady] = useState(false);

  const topPad = Platform.OS === 'web' ? 67 + insets.top : insets.top + 12;
  const unreadCount = items.filter((i) => i.unread).length;

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(READ_KEY);
        const readIds: string[] = raw ? JSON.parse(raw) : [];
        setItems((prev) =>
          prev.map((n) => (readIds.includes(n.id) ? { ...n, unread: false } : n)),
        );
      } catch (_) {}
      setReady(true);
    })();
  }, []);

  const persistRead = async (next: NotificationItem[]) => {
    const readIds = next.filter((n) => !n.unread).map((n) => n.id);
    await AsyncStorage.setItem(READ_KEY, JSON.stringify(readIds));
  };

  const markAllRead = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setItems((prev) => {
      const next = prev.map((i) => ({ ...i, unread: false }));
      persistRead(next);
      return next;
    });
  };

  const openItem = (item: NotificationItem) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setItems((prev) => {
      const next = prev.map((n) => (n.id === item.id ? { ...n, unread: false } : n));
      persistRead(next);
      return next;
    });
    router.push(item.href as any);
  };

  if (!ready) {
    return <View style={[styles.container, { backgroundColor: colors.background }]} />;
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <View style={[styles.header, { paddingTop: topPad }]}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={10} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Notifications</Text>
          {unreadCount > 0 && (
            <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>
              {unreadCount} unread
            </Text>
          )}
        </View>
        <TouchableOpacity onPress={markAllRead} hitSlop={10}>
          <Text style={[styles.markAll, { color: colors.primary }]}>Read all</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: Platform.OS === 'web' ? 80 : 40,
          gap: 10,
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="bell-off" size={40} color={colors.border} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>You're all caught up</Text>
            <Text style={[styles.emptyDesc, { color: colors.mutedForeground }]}>
              New episode alerts and VIP offers will show up here.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => openItem(item)}
            style={[
              styles.card,
              {
                backgroundColor: item.unread ? 'rgba(255,42,109,0.08)' : colors.card,
                borderColor: item.unread ? 'rgba(255,42,109,0.25)' : colors.border,
              },
            ]}
          >
            <View style={[styles.iconWrap, { backgroundColor: colors.primary + '22' }]}>
              <Feather name={iconFor(item.type) as any} size={16} color={colors.primary} />
            </View>
            <View style={styles.cardBody}>
              <View style={styles.cardTop}>
                <Text style={[styles.cardTitle, { color: colors.foreground }]} numberOfLines={1}>
                  {item.title}
                </Text>
                {item.unread && <View style={[styles.dot, { backgroundColor: colors.primary }]} />}
              </View>
              <Text style={[styles.cardBodyText, { color: colors.mutedForeground }]} numberOfLines={2}>
                {item.body}
              </Text>
              <Text style={[styles.cardTime, { color: colors.mutedForeground }]}>{item.time}</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="rgba(255,255,255,0.25)" />
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingBottom: 14,
    gap: 8,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: { flex: 1 },
  headerTitle: {
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
    color: '#fff',
  },
  headerSub: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    marginTop: 2,
  },
  markAll: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    paddingHorizontal: 8,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: { flex: 1, gap: 4 },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardTitle: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  cardBodyText: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    lineHeight: 18,
  },
  cardTime: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    marginTop: 2,
  },
  empty: {
    alignItems: 'center',
    paddingTop: 80,
    gap: 10,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: 'Inter_600SemiBold',
  },
  emptyDesc: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
  },
});
