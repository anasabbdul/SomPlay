import React, { useCallback, useState } from 'react';
import { FlatList, Platform, RefreshControl, StyleSheet, View } from 'react-native';

import { HorizontalSection } from '@/components/DramaCard';
import HeroBanner from '@/components/HeroBanner';
import { DRAMAS, HOME_SECTIONS } from '@/constants/data';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';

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
      <FlatList
        data={sections}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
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
});
