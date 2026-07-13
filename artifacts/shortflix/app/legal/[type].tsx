import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useColors } from '@/hooks/useColors';

const TERMS = `Welcome to SomPlay.

By using SomPlay you agree to stream content for personal, non-commercial use only. Accounts are for individual use; sharing credentials or redistributing SomPlay media is not allowed.

Premium VIP memberships renew according to the plan you select and can be cancelled anytime from your store account or SomPlay subscription screen. Free episodes may include limited access windows.

SomPlay may update these terms as features change. Continued use after updates means you accept the revised terms.`;

const PRIVACY = `SomPlay cares about your privacy.

We store local preferences (watch progress, downloads, settings, language) on your device via AsyncStorage. Profile details you enter in SomPlay are kept on-device for this demo build.

When you enable notifications, we use that preference to decide whether to surface in-app alerts. Social login buttons and subscription flows currently operate as frontend demos and do not send credentials to external servers in this build.

You can clear watch history, cache, or delete your local SomPlay account data at any time from Settings.`;

export default function LegalScreen() {
  const { type } = useLocalSearchParams<{ type?: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isPrivacy = type === 'privacy';
  const title = isPrivacy ? 'Privacy Policy' : 'Terms of Service';
  const body = isPrivacy ? PRIVACY : TERMS;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <View style={{ height: insets.top, backgroundColor: '#000' }} />
      <View style={[styles.header, { top: insets.top }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.8}>
          <BlurView intensity={30} tint="dark" style={styles.backBtnBlur}>
            <Ionicons name="chevron-back" size={22} color="#fff" />
          </BlurView>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{title}</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        contentContainerStyle={{
          paddingTop: 80,
          paddingHorizontal: 20,
          paddingBottom: Platform.OS === 'web' ? 80 : 40,
          gap: 16,
        }}
      >
        <Text style={[styles.brand, { color: colors.primary }]}>SomPlay</Text>
        <Text style={[styles.updated, { color: colors.mutedForeground }]}>
          Last updated · July 2026
        </Text>
        <Text style={[styles.body, { color: 'rgba(255,255,255,0.78)' }]}>{body}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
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
    backgroundColor: '#000',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  headerTitle: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    color: '#fff',
    flex: 1,
    textAlign: 'center',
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
  brand: {
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
  },
  updated: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    marginTop: -8,
  },
  body: {
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    lineHeight: 24,
  },
});
