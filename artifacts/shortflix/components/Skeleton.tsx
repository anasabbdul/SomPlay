import React, { useEffect } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

interface SkeletonProps {
  width: number | `${number}%`;
  height: number;
  radius?: number;
  style?: ViewStyle;
}

export function Skeleton({ width, height, radius = 10, style }: SkeletonProps) {
  const opacity = useSharedValue(0.35);

  useEffect(() => {
    opacity.value = withRepeat(withTiming(0.75, { duration: 750 }), -1, true);
  }, [opacity]);

  const animStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius: radius,
          backgroundColor: 'rgba(255,255,255,0.08)',
        },
        animStyle,
        style,
      ]}
    />
  );
}

export function HomeSkeleton() {
  return (
    <View style={styles.homeWrap}>
      <Skeleton width="100%" height={420} radius={0} />
      <View style={styles.section}>
        <Skeleton width={140} height={18} />
        <View style={styles.row}>
          <Skeleton width={110} height={160} radius={12} />
          <Skeleton width={110} height={160} radius={12} />
          <Skeleton width={110} height={160} radius={12} />
        </View>
      </View>
      <View style={styles.section}>
        <Skeleton width={160} height={18} />
        <View style={styles.row}>
          <Skeleton width={110} height={160} radius={12} />
          <Skeleton width={110} height={160} radius={12} />
          <Skeleton width={110} height={160} radius={12} />
        </View>
      </View>
    </View>
  );
}

export function SearchSkeleton() {
  return (
    <View style={styles.searchWrap}>
      {Array.from({ length: 6 }).map((_, i) => (
        <View key={i} style={styles.searchCard}>
          <Skeleton width={72} height={96} radius={10} />
          <View style={{ flex: 1, gap: 8 }}>
            <Skeleton width="70%" height={14} />
            <Skeleton width="45%" height={12} />
            <Skeleton width="55%" height={12} />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  homeWrap: { gap: 22, paddingBottom: 40 },
  section: { paddingHorizontal: 16, gap: 12 },
  row: { flexDirection: 'row', gap: 12 },
  searchWrap: { padding: 16, gap: 12 },
  searchCard: { flexDirection: 'row', gap: 12, alignItems: 'center' },
});
