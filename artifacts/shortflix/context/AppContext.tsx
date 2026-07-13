import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export interface User {
  id: string;
  name: string;
  email: string;
  isPremium: boolean;
  avatar?: string;
}

export interface ContinueWatchingItem {
  dramaId: string;
  episodeNumber: number;
  progress: number;
  updatedAt: number;
}

interface AppContextType {
  user: User | null;
  isGuest: boolean;
  favorites: string[];
  continueWatching: ContinueWatchingItem[];
  watchHistory: string[];
  downloaded: string[];
  isLoading: boolean;
  login: (user: User) => Promise<void>;
  logout: () => Promise<void>;
  toggleFavorite: (dramaId: string) => void;
  updateProgress: (dramaId: string, episodeNumber: number, progress: number) => void;
  toggleDownload: (episodeId: string) => void;
  isFavorite: (dramaId: string) => boolean;
  isDownloaded: (episodeId: string) => boolean;
  getProgress: (dramaId: string) => ContinueWatchingItem | undefined;
}

const AppContext = createContext<AppContextType | null>(null);

const STORAGE_KEYS = {
  USER: '@shortflix/user',
  FAVORITES: '@shortflix/favorites',
  CONTINUE_WATCHING: '@shortflix/continueWatching',
  WATCH_HISTORY: '@shortflix/watchHistory',
  DOWNLOADED: '@shortflix/downloaded',
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [continueWatching, setContinueWatching] = useState<ContinueWatchingItem[]>([]);
  const [watchHistory, setWatchHistory] = useState<string[]>([]);
  const [downloaded, setDownloaded] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadState();
  }, []);

  const loadState = async () => {
    try {
      const [userRaw, favRaw, cwRaw, histRaw, dlRaw] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.USER),
        AsyncStorage.getItem(STORAGE_KEYS.FAVORITES),
        AsyncStorage.getItem(STORAGE_KEYS.CONTINUE_WATCHING),
        AsyncStorage.getItem(STORAGE_KEYS.WATCH_HISTORY),
        AsyncStorage.getItem(STORAGE_KEYS.DOWNLOADED),
      ]);
      if (userRaw) setUser(JSON.parse(userRaw));
      if (favRaw) setFavorites(JSON.parse(favRaw));
      if (cwRaw) setContinueWatching(JSON.parse(cwRaw));
      if (histRaw) setWatchHistory(JSON.parse(histRaw));
      if (dlRaw) setDownloaded(JSON.parse(dlRaw));
    } catch (_) {}
    setIsLoading(false);
  };

  const login = useCallback(async (u: User) => {
    setUser(u);
    await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(u));
  }, []);

  const logout = useCallback(async () => {
    setUser(null);
    await AsyncStorage.removeItem(STORAGE_KEYS.USER);
  }, []);

  const toggleFavorite = useCallback((dramaId: string) => {
    setFavorites((prev) => {
      const next = prev.includes(dramaId)
        ? prev.filter((id) => id !== dramaId)
        : [dramaId, ...prev];
      AsyncStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(next));
      return next;
    });
  }, []);

  const updateProgress = useCallback(
    (dramaId: string, episodeNumber: number, progress: number) => {
      setContinueWatching((prev) => {
        const filtered = prev.filter((item) => item.dramaId !== dramaId);
        const next = [
          { dramaId, episodeNumber, progress, updatedAt: Date.now() },
          ...filtered,
        ].slice(0, 20);
        AsyncStorage.setItem(STORAGE_KEYS.CONTINUE_WATCHING, JSON.stringify(next));
        return next;
      });
      setWatchHistory((prev) => {
        const next = [dramaId, ...prev.filter((id) => id !== dramaId)].slice(0, 50);
        AsyncStorage.setItem(STORAGE_KEYS.WATCH_HISTORY, JSON.stringify(next));
        return next;
      });
    },
    [],
  );

  const toggleDownload = useCallback((episodeId: string) => {
    setDownloaded((prev) => {
      const next = prev.includes(episodeId)
        ? prev.filter((id) => id !== episodeId)
        : [episodeId, ...prev];
      AsyncStorage.setItem(STORAGE_KEYS.DOWNLOADED, JSON.stringify(next));
      return next;
    });
  }, []);

  const isFavorite = useCallback(
    (dramaId: string) => favorites.includes(dramaId),
    [favorites],
  );

  const isDownloaded = useCallback(
    (episodeId: string) => downloaded.includes(episodeId),
    [downloaded],
  );

  const getProgress = useCallback(
    (dramaId: string) => continueWatching.find((item) => item.dramaId === dramaId),
    [continueWatching],
  );

  return (
    <AppContext.Provider
      value={{
        user,
        isGuest: user === null,
        favorites,
        continueWatching,
        watchHistory,
        downloaded,
        isLoading,
        login,
        logout,
        toggleFavorite,
        updateProgress,
        toggleDownload,
        isFavorite,
        isDownloaded,
        getProgress,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
