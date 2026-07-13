import { DRAMAS } from '@/constants/data';

/** Bundled demo clip — reliable for Plays scroll (remote samples often fail mid-scroll). */
export const LOCAL_VIDEO = require('../assets/videos /VIDEO-2026-07-13-20-13-14.mp4');

/**
 * Public samples kept for optional use. Prefer LOCAL_VIDEO in the feed —
 * concurrent remote loads during vertical scroll commonly hit "Couldn't play video".
 */
const REMOTE_SAMPLES = [
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTIReview.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WhatCarCanYouGetForAGrand.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
] as const;

export type DramaVideoSource = typeof LOCAL_VIDEO | (typeof REMOTE_SAMPLES)[number];

export function getDramaVideoSource(
  dramaId: string,
  opts?: { lowBandwidth?: boolean; allowRemote?: boolean },
): DramaVideoSource {
  // Data saver / standard quality, or default Plays feed: stay on the bundled clip.
  if (opts?.lowBandwidth || !opts?.allowRemote) {
    return LOCAL_VIDEO;
  }
  const idx = Math.max(0, DRAMAS.findIndex((d) => d.id === dramaId));
  // Index 0 local, then remote pool — only when explicitly allowing remotes.
  if (idx === 0) return LOCAL_VIDEO;
  return REMOTE_SAMPLES[(idx - 1) % REMOTE_SAMPLES.length];
}
