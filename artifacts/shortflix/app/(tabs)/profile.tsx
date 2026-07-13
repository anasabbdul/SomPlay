import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React from 'react';
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';

function SettingRow({
  icon,
  label,
  value,
  onPress,
  danger,
}: {
  icon: string;
  label: string;
  value?: string;
  onPress: () => void;
  danger?: boolean;
}) {
  const colors = useColors();
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={[styles.settingRow, { borderBottomColor: colors.border }]}
    >
      <View style={[styles.settingIcon, { backgroundColor: colors.card }]}>
        <Feather name={icon as any} size={16} color={danger ? colors.destructive : colors.primary} />
      </View>
      <Text style={[styles.settingLabel, { color: danger ? colors.destructive : colors.foreground }]}>
        {label}
      </Text>
      <View style={styles.settingRight}>
        {value && (
          <Text style={[styles.settingValue, { color: colors.mutedForeground }]}>{value}</Text>
        )}
        <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
      </View>
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, isGuest, logout, favorites, continueWatching, downloaded } = useApp();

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
        <View style={[styles.header, { paddingTop: topPad }]}>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>Profile</Text>
        </View>
        <View style={styles.guestCard}>
          <View style={[styles.avatarCircle, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="person-outline" size={40} color={colors.mutedForeground} />
          </View>
          <Text style={[styles.guestTitle, { color: colors.foreground }]}>You're a Guest</Text>
          <Text style={[styles.guestDesc, { color: colors.mutedForeground }]}>
            Sign in to save your progress, favorites, and unlock all features
          </Text>
          <TouchableOpacity
            onPress={() => router.push('/auth')}
            style={[styles.signInBtn, { backgroundColor: colors.primary }]}
          >
            <Text style={[styles.signInBtnText, { color: colors.primaryForeground }]}>
              Sign In
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.push('/auth')}
            style={[styles.registerBtn, { borderColor: colors.border }]}
          >
            <Text style={[styles.registerBtnText, { color: colors.foreground }]}>
              Create Account
            </Text>
          </TouchableOpacity>
        </View>
        <View style={[styles.proCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <MaterialCommunityIcons name="crown" size={20} color="#FFB800" />
          <View style={styles.proInfo}>
            <Text style={[styles.proTitle, { color: colors.foreground }]}>Go Premium</Text>
            <Text style={[styles.proDesc, { color: colors.mutedForeground }]}>
              Unlock unlimited episodes & offline downloads
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push('/subscription')}
            style={[styles.proBtn, { backgroundColor: colors.primary }]}
          >
            <Text style={styles.proBtnText}>Upgrade</Text>
          </TouchableOpacity>
        </View>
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
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Platform.OS === 'web' ? 34 : 20 },
        ]}
      >
        <View style={[styles.header, { paddingTop: topPad }]}>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>Profile</Text>
        </View>

        <View style={styles.userSection}>
          <View style={[styles.avatarCircle, { backgroundColor: colors.primary + '33', borderColor: colors.primary + '55' }]}>
            <Text style={[styles.avatarText, { color: colors.primary }]}>{initials}</Text>
          </View>
          <Text style={[styles.userName, { color: colors.foreground }]}>{user!.name}</Text>
          <Text style={[styles.userEmail, { color: colors.mutedForeground }]}>{user!.email}</Text>
          {user!.isPremium ? (
            <View style={[styles.premiumBadge, { backgroundColor: '#FFB800' + '22' }]}>
              <MaterialCommunityIcons name="crown" size={12} color="#FFB800" />
              <Text style={styles.premiumBadgeText}>Premium Member</Text>
            </View>
          ) : (
            <TouchableOpacity
              onPress={() => router.push('/subscription')}
              style={[styles.premiumBadge, { backgroundColor: colors.primary + '22' }]}
            >
              <Text style={[styles.premiumBadgeText, { color: colors.primary }]}>
                Upgrade to Premium
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.statsRow}>
          {[
            { label: 'Watching', value: continueWatching.length },
            { label: 'Favorites', value: favorites.length },
            { label: 'Downloads', value: downloaded.length },
          ].map((stat) => (
            <View key={stat.label} style={[styles.statItem, { borderColor: colors.border }]}>
              <Text style={[styles.statValue, { color: colors.primary }]}>{stat.value}</Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{stat.label}</Text>
            </View>
          ))}
        </View>

        <View style={[styles.section, { borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>Account</Text>
          <SettingRow icon="user" label="Edit Profile" onPress={() => {}} />
          <SettingRow icon="credit-card" label="Subscription" value={user!.isPremium ? 'Premium' : 'Free'} onPress={() => router.push('/subscription')} />
          <SettingRow icon="download" label="Downloads" value={`${downloaded.length}`} onPress={() => router.push('/(tabs)/downloads')} />
          <SettingRow icon="heart" label="Favorites" value={`${favorites.length}`} onPress={() => {}} />
        </View>

        <View style={[styles.section, { borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>Preferences</Text>
          <SettingRow icon="bell" label="Notifications" onPress={() => {}} />
          <SettingRow icon="globe" label="Language" value="English" onPress={() => {}} />
          <SettingRow icon="moon" label="Appearance" value="Dark" onPress={() => {}} />
          <SettingRow icon="wifi" label="Wi-Fi Only Downloads" onPress={() => {}} />
        </View>

        <View style={[styles.section, { borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>Support</Text>
          <SettingRow icon="help-circle" label="Help Center" onPress={() => {}} />
          <SettingRow icon="info" label="About ShortFlix" onPress={() => {}} />
          <SettingRow icon="log-out" label="Sign Out" onPress={handleLogout} danger />
        </View>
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
  headerTitle: {
    fontSize: 28,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.5,
  },
  guestCard: {
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingTop: 24,
    gap: 12,
  },
  avatarCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  guestTitle: {
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.3,
  },
  guestDesc: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    lineHeight: 20,
  },
  signInBtn: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  signInBtnText: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
  registerBtn: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
  },
  registerBtnText: {
    fontSize: 16,
    fontFamily: 'Inter_500Medium',
  },
  proCard: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: 16,
    padding: 16,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  proInfo: { flex: 1 },
  proTitle: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
  proDesc: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    marginTop: 2,
  },
  proBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  proBtnText: {
    color: '#fff',
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  userSection: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 24,
    gap: 6,
  },
  avatarText: {
    fontSize: 32,
    fontFamily: 'Inter_700Bold',
  },
  userName: {
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.3,
  },
  userEmail: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: 4,
  },
  premiumBadgeText: {
    color: '#FFB800',
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  statsRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 24,
    borderRadius: 14,
    overflow: 'hidden',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 2,
  },
  statValue: {
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
  },
  statLabel: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
  },
  section: {
    marginHorizontal: 16,
    marginBottom: 20,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  sectionTitle: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  settingIcon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingLabel: {
    flex: 1,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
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
