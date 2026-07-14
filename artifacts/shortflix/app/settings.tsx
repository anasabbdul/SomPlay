import { Feather, Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import {
  Alert,
  I18nManager,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  LANGUAGE_LABELS,
  type AppLanguage,
  type DownloadResolution,
  useApp,
} from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import { useI18n } from '@/hooks/useI18n';

const LANGUAGES: AppLanguage[] = ['en', 'es', 'fr', 'ar'];
const RESOLUTIONS: DownloadResolution[] = ['720p', '1080p'];

export default function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const {
    settings,
    updateSettings,
    clearCache,
    clearWatchHistory,
    deleteAccount,
    logout,
  } = useApp();

  const handleClearCache = () => {
    Alert.alert(
      'Clear watch history',
      'This clears continue watching and watch history on this device. It does not delete app install files.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            await clearCache();
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            Alert.alert('Done', 'Watch history cleared.');
          },
        },
      ],
    );
  };

  const handlePlaybackHistory = () => {
    Alert.alert(
      'Playback History',
      'Clear continue watching and watch history from this device?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear History',
          style: 'destructive',
          onPress: async () => {
            await clearWatchHistory();
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            Alert.alert('Done', 'Playback history cleared.');
          },
        },
      ],
    );
  };

  const handleDownloadResolution = () => {
    const next =
      RESOLUTIONS[(RESOLUTIONS.indexOf(settings.downloadResolution) + 1) % RESOLUTIONS.length];
    updateSettings({ downloadResolution: next });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleLanguage = () => {
    const idx = LANGUAGES.indexOf(settings.language);
    const next = LANGUAGES[(idx + 1) % LANGUAGES.length];
    const wasRtl = settings.language === 'ar';
    const nextRtl = next === 'ar';
    updateSettings({ language: next });
    I18nManager.allowRTL(true);
    if (I18nManager.isRTL !== nextRtl) {
      I18nManager.forceRTL(nextRtl);
    }
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.documentElement.dir = nextRtl ? 'rtl' : 'ltr';
      document.documentElement.lang = next;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (wasRtl !== nextRtl && Platform.OS !== 'web') {
      Alert.alert(
        'Layout direction',
        nextRtl
          ? 'Arabic uses right-to-left. Reload the app to fully flip navigation.'
          : 'Switched back to left-to-right. Reload the app if layout looks mixed.',
      );
    }
  };

  const handleDeleteAccount = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    Alert.alert(
      'Delete Account',
      'Permanently erase your SomPlay profile and local data on this device? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteAccount();
            await logout();
            router.replace('/');
          },
        },
      ],
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />

      <View style={{ height: insets.top, backgroundColor: '#000000', width: '100%', zIndex: 100 }} />

      <View style={[styles.header, { top: insets.top }]}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backBtn}
          activeOpacity={0.8}
          hitSlop={8}
        >
          <BlurView intensity={30} tint="dark" style={styles.backBtnBlur}>
            <Ionicons name="chevron-back" size={22} color="#fff" />
          </BlurView>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: 72,
          paddingBottom: Platform.OS === 'web' ? 80 : 120,
        }}
      >
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Video Playback</Text>

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingLabel}>Cellular Streaming</Text>
              <Text style={styles.settingSubLabel}>
                When off, Plays & Player ask before continuing (demo — local clip still used)
              </Text>
            </View>
            <Switch
              value={!settings.wifiOnlyStream}
              onValueChange={(val) => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                updateSettings({ wifiOnlyStream: !val });
              }}
              trackColor={{ false: '#333', true: colors.primary }}
              thumbColor={Platform.OS === 'android' ? '#fff' : undefined}
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingLabel}>{t('dataSaver')}</Text>
              <Text style={styles.settingSubLabel}>
                Starts muted and prefers the lighter local demo clip
              </Text>
            </View>
            <Switch
              value={settings.dataSaver}
              onValueChange={(val) => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                updateSettings({ dataSaver: val });
              }}
              trackColor={{ false: '#333', true: colors.primary }}
              thumbColor={Platform.OS === 'android' ? '#fff' : undefined}
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingLabel}>{t('streamQuality')}</Text>
              <Text style={styles.settingSubLabel}>
                Preference label only — this demo ships one local video
              </Text>
            </View>
            <View style={styles.qualityContainer}>
              <TouchableOpacity
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  updateSettings({ streamQuality: 'standard' });
                }}
                style={[
                  styles.qualityBtn,
                  settings.streamQuality === 'standard' && {
                    backgroundColor: 'rgba(255,255,255,0.1)',
                    borderColor: 'rgba(255,255,255,0.2)',
                  },
                ]}
              >
                <Text
                  style={[
                    styles.qualityText,
                    settings.streamQuality === 'standard' && styles.qualityTextActive,
                  ]}
                >
                  SD
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  updateSettings({ streamQuality: 'high' });
                }}
                style={[
                  styles.qualityBtn,
                  settings.streamQuality === 'high' && {
                    backgroundColor: 'rgba(255,255,255,0.1)',
                    borderColor: 'rgba(255,255,255,0.2)',
                  },
                ]}
              >
                <Text
                  style={[
                    styles.qualityText,
                    settings.streamQuality === 'high' && styles.qualityTextActive,
                  ]}
                >
                  HD
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Downloads</Text>

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingLabel}>{t('wifiOnlyDownloads')}</Text>
              <Text style={styles.settingSubLabel}>
                Queues saves as Wi‑Fi-only in this demo (no real offline files yet)
              </Text>
            </View>
            <Switch
              value={settings.wifiOnlyDownload}
              onValueChange={(val) => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                updateSettings({ wifiOnlyDownload: val });
              }}
              trackColor={{ false: '#333', true: colors.primary }}
              thumbColor={Platform.OS === 'android' ? '#fff' : undefined}
            />
          </View>

          <TouchableOpacity
            style={styles.settingRow}
            activeOpacity={0.8}
            onPress={handleDownloadResolution}
          >
            <View style={styles.settingLeft}>
              <Text style={styles.settingLabel}>Download Resolution</Text>
              <Text style={styles.settingSubLabel}>Saved preference for a future offline build</Text>
            </View>
            <View style={styles.settingRight}>
              <Text style={[styles.settingValue, { color: colors.mutedForeground }]}>
                {settings.downloadResolution === '1080p' ? '1080p (FHD)' : '720p (HD)'}
              </Text>
              <Feather name="chevron-right" size={15} color="rgba(255,255,255,0.2)" />
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Language & Privacy</Text>

          <TouchableOpacity style={styles.settingRow} activeOpacity={0.8} onPress={handleLanguage}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingLabel}>{t('language')}</Text>
              <Text style={styles.settingSubLabel}>Preferred language for SomPlay menus</Text>
            </View>
            <View style={styles.settingRight}>
              <Text style={[styles.settingValue, { color: colors.mutedForeground }]}>
                {LANGUAGE_LABELS[settings.language]}
              </Text>
              <Feather name="chevron-right" size={15} color="rgba(255,255,255,0.2)" />
            </View>
          </TouchableOpacity>

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingLabel}>Push Notifications</Text>
              <Text style={styles.settingSubLabel}>
                Preference only — device push isn’t wired in this demo
              </Text>
            </View>
            <Switch
              value={settings.notifications}
              onValueChange={(val) => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                updateSettings({ notifications: val });
                if (val) {
                  Alert.alert(
                    'Notifications preference saved',
                    'In-app alerts still work. System push will need a later build.',
                  );
                }
              }}
              trackColor={{ false: '#333', true: colors.primary }}
              thumbColor={Platform.OS === 'android' ? '#fff' : undefined}
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingLabel}>App Lock (Face ID)</Text>
              <Text style={styles.settingSubLabel}>
                Preference saved — Face ID / Touch ID isn’t available in this demo
              </Text>
            </View>
            <Switch
              value={settings.faceId}
              onValueChange={(val) => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                updateSettings({ faceId: val });
                Alert.alert(
                  val ? 'App Lock preferred' : 'App Lock off',
                  'Biometric unlock isn’t built into this demo yet. Your choice is stored locally.',
                );
              }}
              trackColor={{ false: '#333', true: colors.primary }}
              thumbColor={Platform.OS === 'android' ? '#fff' : undefined}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Utility</Text>

          <TouchableOpacity onPress={handleClearCache} style={styles.settingRow} activeOpacity={0.8}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingLabel}>Clear Watch History</Text>
              <Text style={styles.settingSubLabel}>Clears continue watching & watch history</Text>
            </View>
            <View style={styles.settingRight}>
              <Feather name="chevron-right" size={15} color="rgba(255,255,255,0.2)" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handlePlaybackHistory}
            style={styles.settingRow}
            activeOpacity={0.8}
          >
            <View style={styles.settingLeft}>
              <Text style={styles.settingLabel}>Playback History</Text>
              <Text style={styles.settingSubLabel}>Clear continue watching & watched items</Text>
            </View>
            <View style={styles.settingRight}>
              <Feather name="chevron-right" size={15} color="rgba(255,255,255,0.2)" />
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>More Info</Text>

          <TouchableOpacity
            style={styles.settingRow}
            activeOpacity={0.8}
            onPress={() => router.push('/legal/terms')}
          >
            <View style={styles.settingLeft}>
              <Text style={styles.settingLabel}>Terms of Service</Text>
            </View>
            <Feather name="chevron-right" size={15} color="rgba(255,255,255,0.2)" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.settingRow}
            activeOpacity={0.8}
            onPress={() => router.push('/legal/privacy')}
          >
            <View style={styles.settingLeft}>
              <Text style={styles.settingLabel}>Privacy Policy</Text>
            </View>
            <Feather name="chevron-right" size={15} color="rgba(255,255,255,0.2)" />
          </TouchableOpacity>

          <TouchableOpacity onPress={handleDeleteAccount} style={styles.settingRow} activeOpacity={0.8}>
            <View style={styles.settingLeft}>
              <Text style={[styles.settingLabel, { color: colors.destructive }]}>Delete Account</Text>
              <Text style={styles.settingSubLabel}>Permanently erase all local profile data</Text>
            </View>
            <Feather name="trash-2" size={16} color={colors.destructive} />
          </TouchableOpacity>
        </View>

        <Text style={styles.versionText}>SomPlay v1.4.2</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    zIndex: 90,
    backgroundColor: '#000000',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  headerTitle: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    color: '#fff',
    textAlign: 'center',
    flex: 1,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    overflow: 'hidden',
  },
  backBtnBlur: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    marginHorizontal: 16,
    marginTop: 20,
    backgroundColor: '#121212',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    borderRadius: 16,
    overflow: 'hidden',
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 1,
    textTransform: 'uppercase',
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: 'rgba(255,255,255,0.3)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.04)',
    gap: 12,
  },
  settingLeft: {
    flex: 1,
    gap: 2,
  },
  settingLabel: {
    fontSize: 14.5,
    fontFamily: 'Inter_500Medium',
    color: '#fff',
  },
  settingSubLabel: {
    fontSize: 11.5,
    fontFamily: 'Inter_400Regular',
    color: 'rgba(255,255,255,0.4)',
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  settingValue: {
    fontSize: 13.5,
    fontFamily: 'Inter_400Regular',
  },
  qualityContainer: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  qualityBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  qualityText: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    color: 'rgba(255,255,255,0.4)',
  },
  qualityTextActive: {
    color: '#fff',
  },
  versionText: {
    textAlign: 'center',
    color: 'rgba(255,255,255,0.25)',
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    marginTop: 24,
    marginBottom: 8,
  },
});
