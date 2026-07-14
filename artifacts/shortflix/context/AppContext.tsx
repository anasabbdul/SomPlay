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

export type StreamQuality = 'standard' | 'high';
export type DownloadResolution = '720p' | '1080p';
export type AppLanguage = 'en' | 'es' | 'fr' | 'ar';
export type DownloadResult = 'added' | 'removed' | 'need_vip' | 'wifi_queued';
export type UnlockResult =
  | { ok: true; cost: number; balance: number }
  | { ok: false; reason: 'already' | 'need_coins' | 'free'; need: number; balance: number };

export interface AppSettings {
  wifiOnlyStream: boolean;
  wifiOnlyDownload: boolean;
  dataSaver: boolean;
  faceId: boolean;
  notifications: boolean;
  streamQuality: StreamQuality;
  downloadResolution: DownloadResolution;
  language: AppLanguage;
}

export interface CoinTxn {
  id: string;
  title: string;
  amount: number;
  at: number;
}

const DEFAULT_SETTINGS: AppSettings = {
  wifiOnlyStream: false,
  wifiOnlyDownload: true,
  dataSaver: false,
  faceId: true,
  notifications: true,
  streamQuality: 'high',
  downloadResolution: '1080p',
  language: 'en',
};

const DAILY_REWARD = 250;
const STARTING_COINS = 120;
export const EPISODE_UNLOCK_COST = 100;
export const AD_REWARD = 50;
export const WATCH_REWARD = 25;
export const AD_COOLDOWN_MS = 60_000;

export const COIN_PACKS = [
  { id: 'starter', label: 'Starter', coins: 200, price: '$0.99' },
  { id: 'popular', label: 'Popular', coins: 600, price: '$2.99', badge: 'Best' },
  { id: 'mega', label: 'Mega', coins: 1500, price: '$6.99' },
] as const;

export type CoinPackId = (typeof COIN_PACKS)[number]['id'];

export function msUntilNextDailyClaim(lastDailyClaim: string | null): number {
  if (!lastDailyClaim) return 0;
  const today = todayKey();
  if (lastDailyClaim !== today) return 0;
  const now = new Date();
  const next = new Date(now);
  next.setHours(24, 0, 0, 0);
  return Math.max(0, next.getTime() - now.getTime());
}

export function formatCountdown(ms: number): string {
  const totalSec = Math.ceil(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function yesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

interface AppContextType {
  user: User | null;
  isGuest: boolean;
  favorites: string[];
  continueWatching: ContinueWatchingItem[];
  watchHistory: string[];
  downloaded: string[];
  followedCast: string[];
  recentSearches: string[];
  likedDramas: string[];
  coinUnlocked: string[];
  coins: number;
  lastDailyClaim: string | null;
  dailyStreak: number;
  lastAdClaimAt: number;
  watchRewardKeys: string[];
  coinHistory: CoinTxn[];
  settings: AppSettings;
  isLoading: boolean;
  login: (user: User) => Promise<void>;
  logout: () => Promise<void>;
  toggleFavorite: (dramaId: string) => void;
  updateProgress: (dramaId: string, episodeNumber: number, progress: number) => void;
  toggleDownload: (episodeId: string) => void;
  requestDownload: (episodeId: string) => DownloadResult;
  isFavorite: (dramaId: string) => boolean;
  isDownloaded: (episodeId: string) => boolean;
  getProgress: (dramaId: string) => ContinueWatchingItem | undefined;
  canAccessEpisode: (isLocked: boolean, episodeId?: string) => boolean;
  toggleFollowCast: (name: string) => void;
  isFollowingCast: (name: string) => boolean;
  addRecentSearch: (query: string) => void;
  clearRecentSearches: () => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  clearWatchHistory: () => Promise<void>;
  clearCache: () => Promise<void>;
  deleteAccount: () => Promise<void>;
  toggleLike: (dramaId: string) => boolean;
  isLiked: (dramaId: string) => boolean;
  claimDailyReward: () => {
    ok: boolean;
    amount: number;
    alreadyClaimed: boolean;
    streak: number;
  };
  canClaimDaily: boolean;
  watchAdForCoins: () => { ok: boolean; amount: number; cooldownMs: number };
  buyCoinPack: (packId: CoinPackId) => { ok: boolean; amount: number };
  claimWatchReward: (key: string) => { ok: boolean; amount: number };
  hasWatchReward: (key: string) => boolean;
  unlockEpisodeWithCoins: (episodeId: string, isLocked: boolean) => UnlockResult;
  isCoinUnlocked: (episodeId: string) => boolean;
}

const AppContext = createContext<AppContextType | null>(null);

const STORAGE_KEYS = {
  USER: '@somplay/user',
  FAVORITES: '@somplay/favorites',
  CONTINUE_WATCHING: '@somplay/continueWatching',
  WATCH_HISTORY: '@somplay/watchHistory',
  DOWNLOADED: '@somplay/downloaded',
  FOLLOWED_CAST: '@somplay/followedCast',
  RECENT_SEARCHES: '@somplay/recentSearches',
  SETTINGS: '@somplay/settings',
  LIKED: '@somplay/likedDramas',
  COINS: '@somplay/coins',
  DAILY_CLAIM: '@somplay/lastDailyClaim',
  COIN_HISTORY: '@somplay/coinHistory',
  COIN_UNLOCKED: '@somplay/coinUnlocked',
  DAILY_STREAK: '@somplay/dailyStreak',
  LAST_AD: '@somplay/lastAdClaimAt',
  WATCH_REWARDS: '@somplay/watchRewardKeys',
};

export const LANGUAGE_LABELS: Record<AppLanguage, string> = {
  en: 'English',
  es: 'Español',
  fr: 'Français',
  ar: 'العربية',
};

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [continueWatching, setContinueWatching] = useState<ContinueWatchingItem[]>([]);
  const [watchHistory, setWatchHistory] = useState<string[]>([]);
  const [downloaded, setDownloaded] = useState<string[]>([]);
  const [followedCast, setFollowedCast] = useState<string[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [likedDramas, setLikedDramas] = useState<string[]>([]);
  const [coinUnlocked, setCoinUnlocked] = useState<string[]>([]);
  const [coins, setCoins] = useState(STARTING_COINS);
  const [lastDailyClaim, setLastDailyClaim] = useState<string | null>(null);
  const [dailyStreak, setDailyStreak] = useState(0);
  const [lastAdClaimAt, setLastAdClaimAt] = useState(0);
  const [watchRewardKeys, setWatchRewardKeys] = useState<string[]>([]);
  const [coinHistory, setCoinHistory] = useState<CoinTxn[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadState();
  }, []);

  const loadState = async () => {
    try {
      const [
        userRaw,
        favRaw,
        cwRaw,
        histRaw,
        dlRaw,
        followRaw,
        searchRaw,
        settingsRaw,
        likedRaw,
        coinsRaw,
        dailyRaw,
        historyRaw,
        unlockedRaw,
        streakRaw,
        lastAdRaw,
        watchRewardsRaw,
      ] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.USER),
        AsyncStorage.getItem(STORAGE_KEYS.FAVORITES),
        AsyncStorage.getItem(STORAGE_KEYS.CONTINUE_WATCHING),
        AsyncStorage.getItem(STORAGE_KEYS.WATCH_HISTORY),
        AsyncStorage.getItem(STORAGE_KEYS.DOWNLOADED),
        AsyncStorage.getItem(STORAGE_KEYS.FOLLOWED_CAST),
        AsyncStorage.getItem(STORAGE_KEYS.RECENT_SEARCHES),
        AsyncStorage.getItem(STORAGE_KEYS.SETTINGS),
        AsyncStorage.getItem(STORAGE_KEYS.LIKED),
        AsyncStorage.getItem(STORAGE_KEYS.COINS),
        AsyncStorage.getItem(STORAGE_KEYS.DAILY_CLAIM),
        AsyncStorage.getItem(STORAGE_KEYS.COIN_HISTORY),
        AsyncStorage.getItem(STORAGE_KEYS.COIN_UNLOCKED),
        AsyncStorage.getItem(STORAGE_KEYS.DAILY_STREAK),
        AsyncStorage.getItem(STORAGE_KEYS.LAST_AD),
        AsyncStorage.getItem(STORAGE_KEYS.WATCH_REWARDS),
      ]);
      if (userRaw) setUser(JSON.parse(userRaw));
      if (favRaw) setFavorites(JSON.parse(favRaw));
      if (cwRaw) setContinueWatching(JSON.parse(cwRaw));
      if (histRaw) setWatchHistory(JSON.parse(histRaw));
      if (dlRaw) setDownloaded(JSON.parse(dlRaw));
      if (followRaw) setFollowedCast(JSON.parse(followRaw));
      if (searchRaw) setRecentSearches(JSON.parse(searchRaw));
      if (settingsRaw) setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(settingsRaw) });
      if (likedRaw) setLikedDramas(JSON.parse(likedRaw));
      if (coinsRaw) setCoins(JSON.parse(coinsRaw));
      if (dailyRaw) setLastDailyClaim(dailyRaw);
      if (historyRaw) setCoinHistory(JSON.parse(historyRaw));
      if (unlockedRaw) setCoinUnlocked(JSON.parse(unlockedRaw));
      if (streakRaw) setDailyStreak(JSON.parse(streakRaw));
      if (lastAdRaw) setLastAdClaimAt(JSON.parse(lastAdRaw));
      if (watchRewardsRaw) setWatchRewardKeys(JSON.parse(watchRewardsRaw));
    } catch (_) {}
    setIsLoading(false);
  };

  const login = useCallback(async (u: User) => {
    setUser(u);
    await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(u));
  }, []);

  const logout = useCallback(async () => {
    setUser(null);
    setFavorites([]);
    setContinueWatching([]);
    setWatchHistory([]);
    setDownloaded([]);
    setFollowedCast([]);
    setRecentSearches([]);
    setLikedDramas([]);
    setCoinUnlocked([]);
    setCoins(STARTING_COINS);
    setLastDailyClaim(null);
    setDailyStreak(0);
    setLastAdClaimAt(0);
    setWatchRewardKeys([]);
    setCoinHistory([]);
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.USER,
      STORAGE_KEYS.FAVORITES,
      STORAGE_KEYS.CONTINUE_WATCHING,
      STORAGE_KEYS.WATCH_HISTORY,
      STORAGE_KEYS.DOWNLOADED,
      STORAGE_KEYS.FOLLOWED_CAST,
      STORAGE_KEYS.RECENT_SEARCHES,
      STORAGE_KEYS.LIKED,
      STORAGE_KEYS.COINS,
      STORAGE_KEYS.DAILY_CLAIM,
      STORAGE_KEYS.COIN_HISTORY,
      STORAGE_KEYS.COIN_UNLOCKED,
      STORAGE_KEYS.DAILY_STREAK,
      STORAGE_KEYS.LAST_AD,
      STORAGE_KEYS.WATCH_REWARDS,
    ]);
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

      if (progress >= 0.9) {
        const key = `${dramaId}:${episodeNumber}`;
        setWatchRewardKeys((prev) => {
          if (prev.includes(key)) return prev;
          const next = [key, ...prev].slice(0, 200);
          AsyncStorage.setItem(STORAGE_KEYS.WATCH_REWARDS, JSON.stringify(next));
          setCoins((c) => {
            const balance = c + WATCH_REWARD;
            AsyncStorage.setItem(STORAGE_KEYS.COINS, JSON.stringify(balance));
            return balance;
          });
          setCoinHistory((hist) => {
            const nextHist = [
              {
                id: `${Date.now()}`,
                title: `Watch reward · EP ${episodeNumber}`,
                amount: WATCH_REWARD,
                at: Date.now(),
              },
              ...hist,
            ].slice(0, 30);
            AsyncStorage.setItem(STORAGE_KEYS.COIN_HISTORY, JSON.stringify(nextHist));
            return nextHist;
          });
          return next;
        });
      }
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

  const requestDownload = useCallback(
    (episodeId: string): DownloadResult => {
      if (downloaded.includes(episodeId)) {
        setDownloaded((prev) => {
          const next = prev.filter((id) => id !== episodeId);
          AsyncStorage.setItem(STORAGE_KEYS.DOWNLOADED, JSON.stringify(next));
          return next;
        });
        return 'removed';
      }
      if (!user?.isPremium) {
        return 'need_vip';
      }
      setDownloaded((prev) => {
        const next = [episodeId, ...prev];
        AsyncStorage.setItem(STORAGE_KEYS.DOWNLOADED, JSON.stringify(next));
        return next;
      });
      return settings.wifiOnlyDownload ? 'wifi_queued' : 'added';
    },
    [downloaded, user?.isPremium, settings.wifiOnlyDownload],
  );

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

  const canAccessEpisode = useCallback(
    (isLocked: boolean, episodeId?: string) => {
      if (!isLocked) return true;
      if (user?.isPremium) return true;
      if (episodeId && coinUnlocked.includes(episodeId)) return true;
      return false;
    },
    [user?.isPremium, coinUnlocked],
  );

  const toggleFollowCast = useCallback((name: string) => {
    setFollowedCast((prev) => {
      const next = prev.includes(name)
        ? prev.filter((n) => n !== name)
        : [name, ...prev];
      AsyncStorage.setItem(STORAGE_KEYS.FOLLOWED_CAST, JSON.stringify(next));
      return next;
    });
  }, []);

  const isFollowingCast = useCallback(
    (name: string) => followedCast.includes(name),
    [followedCast],
  );

  const addRecentSearch = useCallback((query: string) => {
    const q = query.trim();
    if (!q) return;
    setRecentSearches((prev) => {
      const next = [q, ...prev.filter((s) => s.toLowerCase() !== q.toLowerCase())].slice(0, 8);
      AsyncStorage.setItem(STORAGE_KEYS.RECENT_SEARCHES, JSON.stringify(next));
      return next;
    });
  }, []);

  const clearRecentSearches = useCallback(() => {
    setRecentSearches([]);
    AsyncStorage.setItem(STORAGE_KEYS.RECENT_SEARCHES, JSON.stringify([]));
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(next));
      return next;
    });
  }, []);

  const toggleLike = useCallback(
    (dramaId: string) => {
      const nextLiked = !likedDramas.includes(dramaId);
      setLikedDramas((prev) => {
        const next = nextLiked
          ? [dramaId, ...prev.filter((id) => id !== dramaId)]
          : prev.filter((id) => id !== dramaId);
        AsyncStorage.setItem(STORAGE_KEYS.LIKED, JSON.stringify(next));
        return next;
      });
      return nextLiked;
    },
    [likedDramas],
  );

  const isLiked = useCallback(
    (dramaId: string) => likedDramas.includes(dramaId),
    [likedDramas],
  );

  const pushCoinHistory = useCallback((title: string, amount: number) => {
    setCoinHistory((prev) => {
      const next = [
        { id: `${Date.now()}`, title, amount, at: Date.now() },
        ...prev,
      ].slice(0, 30);
      AsyncStorage.setItem(STORAGE_KEYS.COIN_HISTORY, JSON.stringify(next));
      return next;
    });
  }, []);

  const claimDailyReward = useCallback(() => {
    const today = todayKey();
    if (lastDailyClaim === today) {
      return { ok: false, amount: 0, alreadyClaimed: true, streak: dailyStreak };
    }
    const nextStreak =
      lastDailyClaim === yesterdayKey() ? Math.max(1, dailyStreak) + 1 : 1;
    setLastDailyClaim(today);
    setDailyStreak(nextStreak);
    AsyncStorage.setItem(STORAGE_KEYS.DAILY_CLAIM, today);
    AsyncStorage.setItem(STORAGE_KEYS.DAILY_STREAK, JSON.stringify(nextStreak));
    setCoins((prev) => {
      const next = prev + DAILY_REWARD;
      AsyncStorage.setItem(STORAGE_KEYS.COINS, JSON.stringify(next));
      return next;
    });
    pushCoinHistory(
      nextStreak > 1 ? `Daily reward · ${nextStreak}-day streak` : 'Daily reward',
      DAILY_REWARD,
    );
    return { ok: true, amount: DAILY_REWARD, alreadyClaimed: false, streak: nextStreak };
  }, [lastDailyClaim, dailyStreak, pushCoinHistory]);

  const watchAdForCoins = useCallback(() => {
    const elapsed = Date.now() - lastAdClaimAt;
    if (elapsed < AD_COOLDOWN_MS) {
      return { ok: false, amount: 0, cooldownMs: AD_COOLDOWN_MS - elapsed };
    }
    const now = Date.now();
    setLastAdClaimAt(now);
    AsyncStorage.setItem(STORAGE_KEYS.LAST_AD, JSON.stringify(now));
    setCoins((prev) => {
      const next = prev + AD_REWARD;
      AsyncStorage.setItem(STORAGE_KEYS.COINS, JSON.stringify(next));
      return next;
    });
    pushCoinHistory('Watch ad reward', AD_REWARD);
    return { ok: true, amount: AD_REWARD, cooldownMs: 0 };
  }, [lastAdClaimAt, pushCoinHistory]);

  const buyCoinPack = useCallback(
    (packId: CoinPackId) => {
      const pack = COIN_PACKS.find((p) => p.id === packId);
      if (!pack) return { ok: false, amount: 0 };
      setCoins((prev) => {
        const next = prev + pack.coins;
        AsyncStorage.setItem(STORAGE_KEYS.COINS, JSON.stringify(next));
        return next;
      });
      pushCoinHistory(`${pack.label} pack`, pack.coins);
      return { ok: true, amount: pack.coins };
    },
    [pushCoinHistory],
  );

  const claimWatchReward = useCallback(
    (key: string) => {
      if (!key || watchRewardKeys.includes(key)) {
        return { ok: false, amount: 0 };
      }
      setWatchRewardKeys((prev) => {
        const next = [key, ...prev.filter((k) => k !== key)].slice(0, 200);
        AsyncStorage.setItem(STORAGE_KEYS.WATCH_REWARDS, JSON.stringify(next));
        return next;
      });
      setCoins((prev) => {
        const next = prev + WATCH_REWARD;
        AsyncStorage.setItem(STORAGE_KEYS.COINS, JSON.stringify(next));
        return next;
      });
      pushCoinHistory('Watch reward', WATCH_REWARD);
      return { ok: true, amount: WATCH_REWARD };
    },
    [watchRewardKeys, pushCoinHistory],
  );

  const hasWatchReward = useCallback(
    (key: string) => watchRewardKeys.includes(key),
    [watchRewardKeys],
  );

  const unlockEpisodeWithCoins = useCallback(
    (episodeId: string, isLocked: boolean): UnlockResult => {
      if (!isLocked) {
        return { ok: false, reason: 'free', need: 0, balance: coins };
      }
      if (user?.isPremium || coinUnlocked.includes(episodeId)) {
        return { ok: false, reason: 'already', need: 0, balance: coins };
      }
      if (coins < EPISODE_UNLOCK_COST) {
        return {
          ok: false,
          reason: 'need_coins',
          need: EPISODE_UNLOCK_COST - coins,
          balance: coins,
        };
      }
      const nextBalance = coins - EPISODE_UNLOCK_COST;
      setCoins(nextBalance);
      AsyncStorage.setItem(STORAGE_KEYS.COINS, JSON.stringify(nextBalance));
      setCoinUnlocked((prev) => {
        const next = [episodeId, ...prev.filter((id) => id !== episodeId)];
        AsyncStorage.setItem(STORAGE_KEYS.COIN_UNLOCKED, JSON.stringify(next));
        return next;
      });
      pushCoinHistory('Unlocked episode', -EPISODE_UNLOCK_COST);
      return { ok: true, cost: EPISODE_UNLOCK_COST, balance: nextBalance };
    },
    [coins, coinUnlocked, user?.isPremium, pushCoinHistory],
  );

  const isCoinUnlocked = useCallback(
    (episodeId: string) => coinUnlocked.includes(episodeId),
    [coinUnlocked],
  );

  const clearWatchHistory = useCallback(async () => {
    setContinueWatching([]);
    setWatchHistory([]);
    await Promise.all([
      AsyncStorage.setItem(STORAGE_KEYS.CONTINUE_WATCHING, JSON.stringify([])),
      AsyncStorage.setItem(STORAGE_KEYS.WATCH_HISTORY, JSON.stringify([])),
    ]);
  }, []);

  const clearCache = useCallback(async () => {
    await clearWatchHistory();
  }, [clearWatchHistory]);

  const deleteAccount = useCallback(async () => {
    setUser(null);
    setFavorites([]);
    setContinueWatching([]);
    setWatchHistory([]);
    setDownloaded([]);
    setFollowedCast([]);
    setRecentSearches([]);
    setLikedDramas([]);
    setCoinUnlocked([]);
    setCoins(STARTING_COINS);
    setLastDailyClaim(null);
    setDailyStreak(0);
    setLastAdClaimAt(0);
    setWatchRewardKeys([]);
    setCoinHistory([]);
    setSettings(DEFAULT_SETTINGS);
    await AsyncStorage.multiRemove(Object.values(STORAGE_KEYS));
  }, []);

  return (
    <AppContext.Provider
      value={{
        user,
        isGuest: user === null,
        favorites,
        continueWatching,
        watchHistory,
        downloaded,
        followedCast,
        recentSearches,
        likedDramas,
        coinUnlocked,
        coins,
        lastDailyClaim,
        dailyStreak,
        lastAdClaimAt,
        watchRewardKeys,
        coinHistory,
        settings,
        isLoading,
        login,
        logout,
        toggleFavorite,
        updateProgress,
        toggleDownload,
        requestDownload,
        isFavorite,
        isDownloaded,
        getProgress,
        canAccessEpisode,
        toggleFollowCast,
        isFollowingCast,
        addRecentSearch,
        clearRecentSearches,
        updateSettings,
        clearWatchHistory,
        clearCache,
        deleteAccount,
        toggleLike,
        isLiked,
        claimDailyReward,
        canClaimDaily: lastDailyClaim !== todayKey(),
        watchAdForCoins,
        buyCoinPack,
        claimWatchReward,
        hasWatchReward,
        unlockEpisodeWithCoins,
        isCoinUnlocked,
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
