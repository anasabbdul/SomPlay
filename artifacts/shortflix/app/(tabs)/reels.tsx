import { useFocusEffect } from 'expo-router';
import React, { useCallback, useRef, useState } from 'react';
import {
  FlatList,
  ListRenderItemInfo,
  Platform,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ReelItem from '@/components/ReelItem';
import { DRAMAS } from '@/constants/data';
import type { Drama, ReelData } from '@/constants/data';

function parseViews(views: string): number {
  const n = parseFloat(views);
  if (Number.isNaN(n)) return 0;
  if (views.toUpperCase().includes('M')) return Math.round(n * 1_000_000);
  if (views.toUpperCase().includes('K')) return Math.round(n * 1_000);
  return Math.round(n);
}

/** Stable per drama — derived from plays so counts don't reshuffle on launch. */
function stableLikes(drama: Drama): number {
  return Math.max(2_400, Math.round(parseViews(drama.views) * 0.085));
}

function stableShares(drama: Drama): number {
  return Math.max(320, Math.round(parseViews(drama.views) * 0.012));
}

/** One reel per film — Plays is film discovery, not episode browsing. */
function buildFeed(): ReelData[] {
  return DRAMAS.map((drama) => ({
    id: drama.id,
    drama,
    likes: stableLikes(drama),
    shares: stableShares(drama),
    hashtags: drama.tags.slice(0, 3).map((t) => t.replace(/\s+/g, '')),
    creator: `@${drama.cast[0]?.split(' ')[1]?.toLowerCase() ?? 'somplay'}`,
  }));
}

const FEED = buildFeed();

export default function ReelsScreen() {
  const { height: screenHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [isFocused, setIsFocused] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const flatListRef = useRef<FlatList<ReelData>>(null);

  useFocusEffect(
    useCallback(() => {
      setIsFocused(true);
      return () => setIsFocused(false);
    }, []),
  );

  const itemHeight =
    Platform.OS === 'web'
      ? screenHeight - (67 + insets.top)
      : screenHeight;

  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 50 });
  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: Array<{ index: number | null }> }) => {
      if (viewableItems.length > 0 && viewableItems[0].index !== null) {
        setCurrentIndex(viewableItems[0].index);
      }
    },
    [],
  );

  const handleSeekInteractionChange = useCallback((active: boolean) => {
    setIsScrubbing(active);
    // Lock native scroll immediately — don't wait for React re-render
    const list = flatListRef.current as unknown as {
      getNativeScrollRef?: () => { setNativeProps?: (p: object) => void };
      setNativeProps?: (p: object) => void;
    } | null;
    const native =
      list?.getNativeScrollRef?.() ??
      list;
    native?.setNativeProps?.({ scrollEnabled: !active });
  }, []);

  const renderItem = useCallback(
    ({ item, index }: ListRenderItemInfo<ReelData>) => (
      <ReelItem
        data={item}
        isActive={isFocused && index === currentIndex}
        itemHeight={itemHeight}
        onSeekInteractionChange={handleSeekInteractionChange}
      />
    ),
    [currentIndex, itemHeight, isFocused, handleSeekInteractionChange],
  );

  const getItemLayout = useCallback(
    (_: unknown, index: number) => ({
      length: itemHeight,
      offset: itemHeight * index,
      index,
    }),
    [itemHeight],
  );

  const keyExtractor = useCallback((item: ReelData) => item.id, []);

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        style={styles.list}
        data={FEED}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        getItemLayout={getItemLayout}
        pagingEnabled
        snapToInterval={itemHeight}
        snapToAlignment="start"
        decelerationRate="fast"
        showsVerticalScrollIndicator={false}
        disableIntervalMomentum
        scrollEnabled={!isScrubbing}
        viewabilityConfig={viewabilityConfig.current}
        onViewableItemsChanged={onViewableItemsChanged}
        maxToRenderPerBatch={3}
        windowSize={5}
        initialNumToRender={2}
        removeClippedSubviews={Platform.OS !== 'web'}
        contentContainerStyle={{ flexGrow: 0 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    backgroundColor: '#000000',
    overflow: 'hidden',
  },
  list: {
    flex: 1,
    width: '100%',
    backgroundColor: '#000000',
  },
});
