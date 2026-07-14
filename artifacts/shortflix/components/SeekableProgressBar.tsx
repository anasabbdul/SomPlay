import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  LayoutChangeEvent,
  PanResponder,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import * as Haptics from 'expo-haptics';

interface SeekableProgressBarProps {
  progress: number;
  /** Video duration in seconds — used for scrub time readout. */
  duration?: number;
  onSeek: (ratio: number) => void;
  onSeekStart?: () => void;
  onSeekEnd?: (ratio: number) => void;
  trackColor?: string;
  fillColor?: string;
  trackHeight?: number;
  hitSlopHeight?: number;
  style?: StyleProp<ViewStyle>;
}

function clamp01(n: number) {
  return Math.max(0, Math.min(1, n));
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

/** Thin progress line with a tall hit area for hold-and-scrub seeking. */
export default function SeekableProgressBar({
  progress,
  duration = 0,
  onSeek,
  onSeekStart,
  onSeekEnd,
  trackColor = 'rgba(255,255,255,0.3)',
  fillColor = '#ffffff',
  trackHeight = 3,
  hitSlopHeight = 28,
  style,
}: SeekableProgressBarProps) {
  const widthRef = useRef(1);
  const [scrubRatio, setScrubRatio] = useState<number | null>(null);
  const scrubRatioRef = useRef<number | null>(null);
  const scrubbing = useRef(false);
  const onSeekRef = useRef(onSeek);
  const onSeekStartRef = useRef(onSeekStart);
  const onSeekEndRef = useRef(onSeekEnd);
  onSeekRef.current = onSeek;
  onSeekStartRef.current = onSeekStart;
  onSeekEndRef.current = onSeekEnd;

  const applySeek = useCallback((x: number, announceStart: boolean) => {
    const ratio = clamp01(x / widthRef.current);
    if (announceStart && !scrubbing.current) {
      scrubbing.current = true;
      onSeekStartRef.current?.();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    scrubRatioRef.current = ratio;
    setScrubRatio(ratio);
    onSeekRef.current(ratio);
    return ratio;
  }, []);

  const endSeek = useCallback(() => {
    if (!scrubbing.current) return;
    scrubbing.current = false;
    const finalRatio = scrubRatioRef.current;
    scrubRatioRef.current = null;
    setScrubRatio(null);
    if (finalRatio != null) {
      onSeekEndRef.current?.(finalRatio);
    }
  }, []);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onStartShouldSetPanResponderCapture: () => true,
        onMoveShouldSetPanResponderCapture: () => true,
        onPanResponderTerminationRequest: () => false,
        onShouldBlockNativeResponder: () => true,
        onPanResponderGrant: (evt) => {
          applySeek(evt.nativeEvent.locationX, true);
        },
        onPanResponderMove: (evt) => {
          applySeek(evt.nativeEvent.locationX, false);
        },
        onPanResponderRelease: () => {
          endSeek();
        },
        onPanResponderTerminate: () => {
          endSeek();
        },
      }),
    [applySeek, endSeek],
  );

  const onLayout = useCallback((e: LayoutChangeEvent) => {
    widthRef.current = Math.max(1, e.nativeEvent.layout.width);
  }, []);

  const display = scrubRatio ?? clamp01(progress);
  const showTime = scrubRatio != null && duration > 0;
  const currentLabel = formatTime(display * duration);
  const totalLabel = formatTime(duration);
  const bubbleLeft = Math.max(
    8,
    Math.min(Math.max(widthRef.current - 80, 8), display * widthRef.current - 40),
  );

  return (
    <View
      style={[styles.hitArea, { height: hitSlopHeight }, style]}
      onLayout={onLayout}
      {...panResponder.panHandlers}
    >
      {showTime && (
        <View style={[styles.timeBubble, { left: bubbleLeft }]} pointerEvents="none">
          <Text style={styles.timeText}>
            {currentLabel}
            <Text style={styles.timeTotal}> / {totalLabel}</Text>
          </Text>
        </View>
      )}

      <View
        style={[
          styles.track,
          {
            height: trackHeight,
            backgroundColor: trackColor,
            borderRadius: trackHeight / 2,
          },
        ]}
      >
        <View
          style={[
            styles.fill,
            {
              width: `${display * 100}%`,
              backgroundColor: fillColor,
              borderRadius: trackHeight / 2,
            },
          ]}
        />
        <View
          style={[
            styles.thumb,
            {
              left: `${display * 100}%`,
              opacity: scrubRatio != null ? 1 : 0,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hitArea: {
    justifyContent: 'center',
    width: '100%',
    overflow: 'visible',
  },
  timeBubble: {
    position: 'absolute',
    bottom: 30,
    minWidth: 80,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.78)',
    alignItems: 'center',
    zIndex: 5,
  },
  timeText: {
    color: '#fff',
    fontSize: 13,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 0.2,
  },
  timeTotal: {
    color: 'rgba(255,255,255,0.55)',
    fontFamily: 'Inter_500Medium',
  },
  track: {
    width: '100%',
    overflow: 'visible',
    position: 'relative',
  },
  fill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
  },
  thumb: {
    position: 'absolute',
    top: '50%',
    marginTop: -6,
    marginLeft: -6,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#fff',
  },
});
