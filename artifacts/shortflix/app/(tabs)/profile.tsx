import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React from 'react';
import {
  Alert,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { useApp, LANGUAGE_LABELS } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import { useI18n } from '@/hooks/useI18n';

function SettingRow({
  icon,
  iconColor,
  iconBg,
  label,
  value,
  onPress,
  danger,
  isLast,
}: {
  icon: string;
  iconColor: string;
  iconBg: string;
  label: string;
  value?: string;
  onPress: () => void;
  danger?: boolean;
  isLast?: boolean;
}) {
  const colors = useColors();
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={[styles.settingRow, { borderBottomColor: 'rgba(255,255,255,0.06)' }]}
    >
      <View style={[styles.settingIcon, { backgroundColor: iconBg }]}>
        {icon === 'bookmark-outline' ? (
          <Ionicons name="bookmark-outline" size={15} color={iconColor} />
        ) : icon === 'crown' ? (
          <MaterialCommunityIcons name="crown" size={15} color={iconColor} />
        ) : (
          <Feather name={icon as any} size={15} color={iconColor} />
        )}
      </View>
      <Text style={[styles.settingLabel, { color: danger ? colors.destructive : '#fff' }]}>
        {label}
      </Text>
      <View style={styles.settingRight}>
        {value && (
          <Text style={[styles.settingValue, { color: colors.mutedForeground }]}>{value}</Text>
        )}
        <Feather name="chevron-right" size={16} color="rgba(255,255,255,0.25)" />
      </View>
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, isGuest, logout, favorites, continueWatching, downloaded, settings, coins } = useApp();
  const { t } = useI18n();

  const topPad = Platform.OS === 'web' ? 67 + insets.top : insets.top + 12;

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          logout();
        },
      },
    ]);
  };

  if (isGuest) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.headerRow, { paddingTop: topPad }]}>
          <Text style={[styles.headerTitle, { color: '#fff' }]}>{t('profile')}</Text>
          <TouchableOpacity
            onPress={() => router.push('/settings')}
            style={styles.headerSettingsBtn}
            activeOpacity={0.7}
          >
            <Feather name="settings" size={20} color="rgba(255,255,255,0.7)" />
          </TouchableOpacity>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 100 }}
        >
          <Animated.View entering={FadeInDown.duration(400)} style={styles.guestCard}>
            <View style={styles.avatarRingPlaceholder}>
              <View style={[styles.avatarCircleGuest, { backgroundColor: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.08)' }]}>
                <Ionicons name="person-outline" size={36} color="rgba(255,255,255,0.5)" />
              </View>
            </View>
            <Text style={[styles.guestTitle, { color: '#fff' }]}>{t('welcomeGuest')}</Text>
            <Text style={[styles.guestDesc, { color: 'rgba(255,255,255,0.45)' }]}>
              Sign in to sync your watch history, save your favorite shorts, and unlock full access.
            </Text>

            <TouchableOpacity
              onPress={() => router.push('/auth')}
              activeOpacity={0.9}
              style={styles.signInBtnContainer}
            >
              <LinearGradient
                colors={[colors.primary, '#FF7E40']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.signInBtn}
              >
                <Text style={styles.signInBtnText}>{t('signIn')}</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(100).duration(500)} style={styles.proCard}>
            <LinearGradient
              colors={['#1E1600', '#100C00']}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.proLeft}>
              <View style={styles.proCrownCircle}>
                <MaterialCommunityIcons name="crown" size={20} color="#FFB800" />
              </View>
              <View style={styles.proInfo}>
                <Text style={[styles.proTitle, { color: '#FFB800' }]}>{t('unlockVip')}</Text>
                <Text style={[styles.proDesc, { color: 'rgba(255,255,255,0.55)' }]}>
                  Unlimited episodes & offline high-speed downloads
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={() => router.push('/subscription')}
              activeOpacity={0.8}
              style={styles.proBtn}
            >
              <Text style={styles.proBtnText}>Unlock</Text>
            </TouchableOpacity>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(150).duration(500)} style={styles.sectionContainer}>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Preferences</Text>
              <SettingRow
                icon="gift"
                iconColor="#FFB800"
                iconBg="rgba(255,184,0,0.12)"
                label={t('wallet')}
                value={`${coins} coins`}
                onPress={() => router.push('/(tabs)/coins')}
              />
              <SettingRow
                icon="settings"
                iconColor="#05FF90"
                iconBg="rgba(5,255,144,0.12)"
                label={t('settings')}
                onPress={() => router.push('/settings')}
              />
              <SettingRow
                icon="bell"
                iconColor="#00E5FF"
                iconBg="rgba(0,229,255,0.12)"
                label="Notifications"
                onPress={() => router.push('/notifications')}
              />
            </View>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Support</Text>
              <SettingRow
                icon="help-circle"
                iconColor="#00E5FF"
                iconBg="rgba(0,229,255,0.12)"
                label="Help Center"
                onPress={() => router.push('/support/help')}
              />
              <SettingRow
                icon="info"
                iconColor="#FFF"
                iconBg="rgba(255,255,255,0.08)"
                label="About SomPlay"
                onPress={() => router.push('/support/about')}
                isLast
              />
            </View>
          </Animated.View>
        </ScrollView>
      </View>
    );
  }

  const initials = user!.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.headerRow, { paddingTop: topPad }]}>
        <Text style={[styles.headerTitle, { color: '#fff' }]}>Profile</Text>
        <TouchableOpacity
          onPress={() => router.push('/settings')}
          style={styles.headerSettingsBtn}
          activeOpacity={0.7}
        >
          <Feather name="settings" size={20} color="rgba(255,255,255,0.7)" />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Platform.OS === 'web' ? 80 : 120 },
        ]}
      >
        <Animated.View entering={FadeInDown.duration(400)} style={styles.userSectionCard}>
          <View style={[styles.avatarRing, { borderColor: user!.isPremium ? '#FFB800' : colors.primary }]}>
            {user!.avatar ? (
              <Image source={{ uri: user!.avatar }} style={styles.avatarImage} />
            ) : (
              <View style={[styles.avatarCircle, { backgroundColor: colors.primary + '18' }]}>
                <Text style={[styles.avatarText, { color: user!.isPremium ? '#FFB800' : colors.primary }]}>{initials}</Text>
              </View>
            )}
          </View>
          
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{user!.name}</Text>
            <Text style={styles.userEmail}>{user!.email}</Text>

            {user!.isPremium ? (
              <Text style={styles.vipTag}>★ VIP MEMBER</Text>
            ) : (
              <Text style={styles.freeTag}>FREE PLAN</Text>
            )}
          </View>
        </Animated.View>

        {/* Upgrade Banner for Free Users */}
        {!user!.isPremium && (
          <Animated.View entering={FadeInDown.delay(50).duration(500)} style={styles.proCard}>
            <LinearGradient
              colors={['#1E1600', '#100C00']}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.proLeft}>
              <View style={styles.proCrownCircle}>
                <MaterialCommunityIcons name="crown" size={20} color="#FFB800" />
              </View>
              <View style={styles.proInfo}>
                <Text style={[styles.proTitle, { color: '#FFB800' }]}>Upgrade to VIP</Text>
                <Text style={[styles.proDesc, { color: 'rgba(255,255,255,0.55)' }]}>
                  Unlock all episodes & offline high-speed downloads
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={() => router.push('/subscription')}
              activeOpacity={0.8}
              style={styles.proBtn}
            >
              <Text style={styles.proBtnText}>Unlock</Text>
            </TouchableOpacity>
          </Animated.View>
        )}

        <Animated.View entering={FadeInDown.delay(100).duration(500)} style={styles.statsRow}>
          {[
            { label: 'Coins', value: coins, icon: 'dollar-sign', color: '#FFB800', route: '/(tabs)/coins' },
            { label: 'Favorites', value: favorites.length, icon: 'heart', color: '#FF2A6D', route: '/(tabs)/mylist' },
            { label: 'Downloads', value: downloaded.length, icon: 'download-cloud', color: '#05FF90', route: '/(tabs)/downloads' },
          ].map((stat) => (
            <TouchableOpacity
              key={stat.label}
              style={styles.statCard}
              activeOpacity={0.8}
              onPress={() => router.push(stat.route as any)}
            >
              <Feather name={stat.icon as any} size={15} color={stat.color} />
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </TouchableOpacity>
          ))}
        </Animated.View>

        {/* Grouped Settings Blocks */}
        <Animated.View entering={FadeInDown.delay(200).duration(500)} style={styles.sectionContainer}>

          {/* Account Settings Block */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Account</Text>
            <SettingRow
              icon="user"
              iconColor="#FF2A6D"
              iconBg="rgba(255,42,109,0.12)"
              label="Edit Profile"
              onPress={() => router.push('/profile/edit')}
            />
            <SettingRow
              icon="credit-card"
              iconColor="#FFB800"
              iconBg="rgba(255,184,0,0.12)"
              label="Subscription Plan"
              value={user!.isPremium ? 'Premium' : 'Free'}
              onPress={() => router.push('/subscription')}
            />
            <SettingRow
              icon="gift"
              iconColor="#FFB800"
              iconBg="rgba(255,184,0,0.12)"
              label="Coins"
              value={`${coins} coins`}
              onPress={() => router.push('/(tabs)/coins')}
            />
            <SettingRow
              icon="download"
              iconColor="#00E5FF"
              iconBg="rgba(0,229,255,0.12)"
              label="Downloads"
              value={`${downloaded.length}`}
              onPress={() => router.push('/(tabs)/downloads')}
            />
            <SettingRow
              icon="bookmark-outline"
              iconColor="#FF5C5C"
              iconBg="rgba(255,92,92,0.12)"
              label="My List"
              value={`${favorites.length}`}
              onPress={() => router.push('/(tabs)/mylist')}
              isLast
            />
          </View>

          {/* Preferences Settings Block */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Preferences</Text>
            <SettingRow
              icon="bell"
              iconColor="#05FF90"
              iconBg="rgba(5,255,144,0.12)"
              label="Notifications"
              onPress={() => router.push('/notifications')}
            />
            <SettingRow
              icon="globe"
              iconColor="#A072FF"
              iconBg="rgba(160,114,255,0.12)"
              label="Language"
              value={LANGUAGE_LABELS[settings.language]}
              onPress={() => router.push('/settings')}
            />
            <SettingRow
              icon="wifi"
              iconColor="#FF8F00"
              iconBg="rgba(255,143,0,0.12)"
              label="Wi-Fi Only Downloads"
              value={settings.wifiOnlyDownload ? 'On' : 'Off'}
              onPress={() => router.push('/settings')}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Support</Text>
            <SettingRow
              icon="help-circle"
              iconColor="#00E5FF"
              iconBg="rgba(0,229,255,0.12)"
              label="Help Center"
              onPress={() => router.push('/support/help')}
            />
            <SettingRow
              icon="info"
              iconColor="#FFF"
              iconBg="rgba(255,255,255,0.08)"
              label="About SomPlay"
              onPress={() => router.push('/support/about')}
            />
            <SettingRow
              icon="log-out"
              iconColor="#FF5C5C"
              iconBg="rgba(255,92,92,0.12)"
              label="Sign Out"
              onPress={handleLogout}
              danger
            />
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { gap: 0 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 16,
    backgroundColor: '#000000',
  },
  headerTitle: {
    fontSize: 26,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.5,
  },
  headerSettingsBtn: {
    padding: 6,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  guestCard: {
    alignItems: 'center',
    paddingHorizontal: 28,
    paddingTop: 32,
    gap: 14,
    marginHorizontal: 16,
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    borderRadius: 24,
    paddingBottom: 32,
  },
  avatarRingPlaceholder: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.12)',
    padding: 3,
  },
  avatarCircleGuest: {
    flex: 1,
    borderRadius: 45,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guestTitle: {
    fontSize: 21,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.3,
  },
  guestDesc: {
    fontSize: 13.5,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    lineHeight: 20,
  },
  signInBtnContainer: {
    width: '100%',
    borderRadius: 16,
    overflow: 'hidden',
    marginTop: 8,
  },
  signInBtn: {
    width: '100%',
    paddingVertical: 14,
    alignItems: 'center',
  },
  signInBtnText: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
    color: '#fff',
  },
  proCard: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: 16,
    padding: 18,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,184,0,0.22)',
    overflow: 'hidden',
    justifyContent: 'space-between',
  },
  proLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    marginRight: 12,
  },
  proCrownCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,184,0,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  proInfo: { flex: 1 },
  proTitle: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
  },
  proDesc: {
    fontSize: 11.5,
    fontFamily: 'Inter_400Regular',
    marginTop: 2,
    lineHeight: 16,
  },
  proBtn: {
    backgroundColor: '#FFB800',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  proBtnText: {
    color: '#000',
    fontSize: 13,
    fontFamily: 'Inter_700Bold',
  },
  userSectionCard: {
    backgroundColor: '#121212',
    margin: 16,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
  },
  avatarRing: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 2,
    padding: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarCircle: {
    flex: 1,
    width: '100%',
    height: '100%',
    borderRadius: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 35,
  },
  avatarText: {
    fontSize: 24,
    fontFamily: 'Inter_700Bold',
  },
  userInfo: {
    flex: 1,
    gap: 4,
  },
  userName: {
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
    color: '#fff',
    letterSpacing: -0.3,
  },
  userEmail: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: 'rgba(255,255,255,0.45)',
  },
  vipTag: {
    color: '#FFB800',
    fontSize: 10.5,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 0.8,
    marginTop: 2,
  },
  freeTag: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 10.5,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 0.8,
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 24,
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    gap: 4,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  statValue: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    color: '#fff',
    marginTop: 2,
  },
  statLabel: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    color: 'rgba(255,255,255,0.4)',
  },
  sectionContainer: {
    gap: 16,
  },
  section: {
    marginHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    backgroundColor: 'rgba(255,255,255,0.02)',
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
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    gap: 12,
  },
  settingIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingLabel: {
    flex: 1,
    fontSize: 14.5,
    fontFamily: 'Inter_500Medium',
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  settingValue: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
  },
});
