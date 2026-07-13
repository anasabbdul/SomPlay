import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import {
  Alert,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { useColors } from '@/hooks/useColors';

const SOCIAL_LINKS = [
  { name: 'logo-instagram', color: '#E1306C', label: 'Instagram', url: 'https://instagram.com/somplay' },
  { name: 'logo-tiktok', color: '#FFF', label: 'TikTok', url: 'https://www.tiktok.com/@somplay' },
  { name: 'logo-youtube', color: '#FF0000', label: 'YouTube', url: 'https://youtube.com/@somplay' },
  { name: 'logo-twitter', color: '#1DA1F2', label: 'X (Twitter)', url: 'https://x.com/somplay' },
] as const;

export default function AboutScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();

  const openSocial = async (label: string, url: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('SomPlay', `Unable to open ${label} right now.`);
      }
    } catch {
      Alert.alert('SomPlay', `Unable to open ${label} right now.`);
    }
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
        >
          <BlurView intensity={30} tint="dark" style={styles.backBtnBlur}>
            <Ionicons name="chevron-back" size={22} color="#fff" />
          </BlurView>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>About SomPlay</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: 100,
          paddingHorizontal: 24,
          paddingBottom: Platform.OS === 'web' ? 80 : 120,
          alignItems: 'center',
          gap: 24,
        }}
      >
        <Animated.View entering={FadeInDown.duration(400)} style={styles.logoContainer}>
          <View style={[styles.logoCircle, { backgroundColor: colors.primary }]}>
            <Ionicons name="play" size={40} color="#fff" style={{ marginLeft: 4 }} />
          </View>
          <Text style={styles.brandTitle}>SomPlay</Text>
          <Text style={styles.brandSubtitle}>Premium Short Dramas</Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(100).duration(500)} style={styles.infoCard}>
          <Text style={styles.infoText}>
            SomPlay is the next generation of mobile entertainment, bringing you high-quality, professional-grade short dramas right to your fingertips.
          </Text>
          <Text style={styles.infoText}>
            We specialize in bite-sized story experiences featuring stunning cinematic values, fast-paced plotlines, and outstanding cast performances. Every single episode is designed to fit your busy life while delivering maximum emotional value.
          </Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200).duration(500)} style={styles.specsCard}>
          <View style={styles.specRow}>
            <Text style={styles.specKey}>App Version</Text>
            <Text style={styles.specVal}>1.4.2</Text>
          </View>
          <View style={styles.specRow}>
            <Text style={styles.specKey}>Bundle ID</Text>
            <Text style={styles.specVal}>com.somplay.app</Text>
          </View>
          <View style={styles.specRow}>
            <Text style={styles.specKey}>Developer Team</Text>
            <Text style={styles.specVal}>SomPlay Studios</Text>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(250).duration(500)} style={styles.socialContainer}>
          <Text style={styles.socialTitle}>Connect With Us</Text>
          <View style={styles.socialRow}>
            {SOCIAL_LINKS.map((item) => (
              <TouchableOpacity
                key={item.name}
                activeOpacity={0.8}
                onPress={() => openSocial(item.label, item.url)}
                style={styles.socialCircle}
              >
                <Ionicons name={item.name as any} size={20} color={item.color} />
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>

        <Text style={styles.copyrightText}>© 2026 SomPlay Technologies Inc. All rights reserved.</Text>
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
  logoContainer: {
    alignItems: 'center',
    gap: 10,
  },
  logoCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: {
    fontSize: 28,
    fontFamily: 'Inter_700Bold',
    color: '#fff',
  },
  brandSubtitle: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: 'rgba(255,255,255,0.45)',
  },
  infoCard: {
    width: '100%',
    backgroundColor: '#121212',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    padding: 18,
    gap: 12,
  },
  infoText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: 'rgba(255,255,255,0.7)',
    lineHeight: 22,
  },
  specsCard: {
    width: '100%',
    backgroundColor: '#121212',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    overflow: 'hidden',
  },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  specKey: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    color: 'rgba(255,255,255,0.45)',
  },
  specVal: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    color: '#fff',
  },
  socialContainer: {
    width: '100%',
    alignItems: 'center',
    gap: 14,
  },
  socialTitle: {
    fontSize: 13,
    fontFamily: 'Inter_700Bold',
    color: 'rgba(255,255,255,0.4)',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  socialRow: {
    flexDirection: 'row',
    gap: 14,
  },
  socialCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#121212',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  copyrightText: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    color: 'rgba(255,255,255,0.3)',
    textAlign: 'center',
  },
});
