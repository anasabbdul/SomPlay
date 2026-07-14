import { useMemo } from 'react';

import { useApp } from '@/context/AppContext';
import { getDramaVideoSource, type DramaVideoSource } from '@/constants/videos';

export function usePlaybackPrefs(dramaId: string) {
  const { settings } = useApp();

  return useMemo(() => {
    const dataSaver = settings.dataSaver;
    const standard = settings.streamQuality === 'standard';
    const lowBandwidth = dataSaver || standard;

    const videoSource: DramaVideoSource = getDramaVideoSource(dramaId, {
      lowBandwidth,
    });

    const qualityLabel = dataSaver
      ? 'Data Saver · local'
      : settings.streamQuality === 'high'
        ? `HD · preferred ${settings.downloadResolution}`
        : 'SD · preferred';

    return {
      videoSource,
      qualityLabel,
      startMuted: dataSaver,
      wifiOnlyStream: settings.wifiOnlyStream,
      dataSaver,
    };
  }, [dramaId, settings]);
}
