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
import { DRAMAS, getEpisodes } from '@/constants/data';
import type { ReelData } from '@/constants/data';

function buildFeed(): ReelData[] {
  const items: ReelData[] = [];
  const seed = [0, 2, 1, 3, 4, 5, 6, 7, 8, 9, 0, 2, 1, 4];
  for (const idx of seed) {
    const drama = DRAMAS[idx % DRAMAS.length];
    const episodes = getEpisodes(drama.id);
    for (const ep of episodes.slice(0, 4)) {
      items.push({
        id: `${drama.id}-${ep.id}`,
        drama,
        episode: ep,
        likes: Math.floor(Math.random() * 900000) + 50000,
        comments: Math.floor(Math.random() * 30000) + 1000,
        shares: Math.floor(Math.random() * 50000) + 2000,
        hashtags: drama.tags
          .slice(0, 3)
          .map((t) => t.replace(/\s+/g, '')),
        creator: `@${drama.cast[0]?.split(' ')[1]?.toLowerCase() ?? 'shortflix'}`,
      });
    }
  }
  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

const FEED = buildFeed();

export default function ReelsScreen() {
  const { height: screenHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList<ReelData>>(null);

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

  const renderItem = useCallback(
    ({ item, index }: ListRenderItemInfo<ReelData>) => (
      <ReelItem
        data={item}
        isActive={index === currentIndex}
        itemHeight={itemHeight}
      />
    ),
    [currentIndex, itemHeight],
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
    backgroundColor: '#000',
  },
});
