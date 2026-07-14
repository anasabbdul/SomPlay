import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useApp } from '@/context/AppContext';

interface Plan {
  id: string;
  label: string;
  price: string;
  period: string;
  perMonth?: string;
  badge?: string;
  saving?: string;
}

const PLANS: Plan[] = [
  {
    id: 'monthly',
    label: 'Monthly',
    price: '$9.99',
    period: 'per month',
  },
  {
    id: 'yearly',
    label: 'Yearly',
    price: '$79.99',
    period: 'per year',
    perMonth: '$6.67/mo',
    badge: 'Best Value',
    saving: 'Save 33%',
  },
  {
    id: 'lifetime',
    label: 'Lifetime',
    price: '$199.99',
    period: 'one time',
    badge: 'Most Popular',
  },
];

const FEATURES = [
  { icon: 'infinity' as const, label: 'Unlimited episodes' },
  { icon: 'download' as const, label: 'Offline downloads' },
  { icon: 'high-definition' as const, label: '1080p streaming' },
  { icon: 'clock-fast' as const, label: 'Early access' },
];

export default function SubscriptionScreen() {
  const insets = useSafeAreaInsets();
  const { user, login } = useApp();
  const [selectedPlan, setSelectedPlan] = useState('yearly');
  const [loading, setLoading] = useState(false);

  const topPad = Platform.OS === 'web' ? 67 + insets.top : insets.top + 12;
  const bottomPad = Platform.OS === 'web' ? 34 + insets.bottom : insets.bottom;

  const grantPremium = async () => {
    if (user) {
      await login({ ...user, isPremium: true });
      return;
    }
    await login({
      id: 'guest-vip',
      name: 'VIP Guest',
      email: 'vip.guest@somplay.app',
      isPremium: true,
    });
  };

  const handleSubscribe = async () => {
    setLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await new Promise((r) => setTimeout(r, 1000));
    await grantPremium();
    setLoading(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  };

  const handleRestore = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await grantPremium();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  };

  const plan = PLANS.find((p) => p.id === selectedPlan)!;

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <LinearGradient
        colors={['#2A1C00', '#120D00', '#000000']}
        locations={[0, 0.38, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.glowOrb} pointerEvents="none" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: topPad, paddingBottom: bottomPad + 140 },
        ]}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.closeBtn}
          hitSlop={12}
        >
          <Feather name="x" size={20} color="rgba(255,255,255,0.55)" />
        </TouchableOpacity>

        <Animated.View entering={FadeIn.duration(500)} style={styles.heroSection}>
          <View style={styles.crownWrap}>
            <LinearGradient
              colors={['rgba(255,184,0,0.28)', 'rgba(255,184,0,0.06)']}
              style={styles.crownRing}
            >
              <View style={styles.crownInner}>
                <MaterialCommunityIcons name="crown" size={34} color="#FFB800" />
              </View>
            </LinearGradient>
          </View>

          <Text style={styles.brand}>SomPlay</Text>
          <Text style={styles.headline}>Premium</Text>
          <Text style={styles.subline}>
            Unlock every episode — binge without limits
          </Text>
        </Animated.View>

        <Animated.View
          entering={FadeInDown.delay(80).duration(450)}
          style={styles.featuresGrid}
        >
          {FEATURES.map((f) => (
            <View key={f.label} style={styles.featureChip}>
              <MaterialCommunityIcons name={f.icon} size={16} color="#FFB800" />
              <Text style={styles.featureText}>{f.label}</Text>
            </View>
          ))}
        </Animated.View>

        <Animated.View
          entering={FadeInDown.delay(140).duration(450)}
          style={styles.plansContainer}
        >
          <Text style={styles.sectionLabel}>Choose your plan</Text>

          {PLANS.map((p) => {
            const isSelected = selectedPlan === p.id;
            const isYearly = p.id === 'yearly';

            return (
              <TouchableOpacity
                key={p.id}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setSelectedPlan(p.id);
                }}
                activeOpacity={0.9}
                style={[
                  styles.planCard,
                  isSelected && styles.planCardSelected,
                  isYearly && !isSelected && styles.planCardYearlyIdle,
                ]}
              >
                {isSelected && (
                  <LinearGradient
                    colors={['rgba(255,184,0,0.14)', 'rgba(255,184,0,0.03)']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={StyleSheet.absoluteFill}
                  />
                )}

                {p.badge && (
                  <View
                    style={[
                      styles.planBadge,
                      isSelected ? styles.planBadgeActive : styles.planBadgeIdle,
                    ]}
                  >
                    <Text
                      style={[
                        styles.planBadgeText,
                        !isSelected && styles.planBadgeTextIdle,
                      ]}
                    >
                      {p.badge}
                    </Text>
                  </View>
                )}

                <View style={styles.planContent}>
                  <View style={styles.planLeft}>
                    <View
                      style={[
                        styles.radio,
                        isSelected && styles.radioSelected,
                      ]}
                    >
                      {isSelected && <View style={styles.radioFill} />}
                    </View>
                    <View style={styles.planMeta}>
                      <Text style={styles.planLabel}>{p.label}</Text>
                      {p.saving ? (
                        <Text style={styles.planSaving}>{p.saving}</Text>
                      ) : p.perMonth ? (
                        <Text style={styles.planHint}>{p.perMonth}</Text>
                      ) : (
                        <Text style={styles.planHint}>{p.period}</Text>
                      )}
                    </View>
                  </View>

                  <View style={styles.planRight}>
                    <Text
                      style={[
                        styles.planPrice,
                        isSelected && styles.planPriceSelected,
                      ]}
                    >
                      {p.price}
                    </Text>
                    {p.perMonth && p.saving ? (
                      <Text style={styles.planPeriod}>{p.perMonth}</Text>
                    ) : (
                      <Text style={styles.planPeriod}>{p.period}</Text>
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </Animated.View>

        <Text style={styles.trialNote}>Cancel anytime · No hidden fees</Text>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: bottomPad + 14 }]}>
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.92)', '#000000']}
          style={styles.footerFade}
          pointerEvents="none"
        />

        <TouchableOpacity
          onPress={handleSubscribe}
          disabled={loading}
          activeOpacity={0.88}
          style={[styles.subscribeBtnWrap, { opacity: loading ? 0.72 : 1 }]}
        >
          <LinearGradient
            colors={['#FFD56A', '#FFB800', '#E09600']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.subscribeBtn}
          >
            <Text style={styles.subscribeBtnText}>
              {loading
                ? 'Unlocking…'
                : `Unlock Premium · ${plan.price}`}
            </Text>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.restoreBtn}
          onPress={handleRestore}
          activeOpacity={0.75}
        >
          <Text style={styles.restoreBtnText}>Restore purchase</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  glowOrb: {
    position: 'absolute',
    top: -40,
    alignSelf: 'center',
    left: '18%',
    right: '18%',
    height: 220,
    borderRadius: 220,
    backgroundColor: 'rgba(255,184,0,0.08)',
  },
  scroll: {
    paddingHorizontal: 22,
    gap: 22,
  },
  closeBtn: {
    alignSelf: 'flex-end',
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  heroSection: {
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  crownWrap: {
    marginBottom: 10,
  },
  crownRing: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,184,0,0.35)',
  },
  crownInner: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,184,0,0.2)',
  },
  brand: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 3.2,
    textTransform: 'uppercase',
  },
  headline: {
    color: '#FFF8E7',
    fontSize: 36,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.8,
    lineHeight: 40,
  },
  subline: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    marginTop: 4,
    maxWidth: 260,
    lineHeight: 20,
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  featureChip: {
    width: '48.5%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,184,0,0.12)',
  },
  featureText: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    flex: 1,
  },
  plansContainer: {
    gap: 10,
  },
  sectionLabel: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  planCard: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.035)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  planCardSelected: {
    borderColor: 'rgba(255,184,0,0.55)',
  },
  planCardYearlyIdle: {
    borderColor: 'rgba(255,184,0,0.22)',
  },
  planBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  planBadgeActive: {
    backgroundColor: '#FFB800',
  },
  planBadgeIdle: {
    backgroundColor: 'rgba(255,184,0,0.2)',
  },
  planBadgeText: {
    color: '#1A1200',
    fontSize: 10,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  planBadgeTextIdle: {
    color: '#FFB800',
  },
  planContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  planLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    borderColor: '#FFB800',
  },
  radioFill: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FFB800',
  },
  planMeta: {
    gap: 2,
    flexShrink: 1,
  },
  planLabel: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
  planSaving: {
    color: '#FFB800',
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
  },
  planHint: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  planRight: {
    alignItems: 'flex-end',
    marginLeft: 12,
  },
  planPrice: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
  },
  planPriceSelected: {
    color: '#FFB800',
  },
  planPeriod: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    marginTop: 2,
  },
  trialNote: {
    color: 'rgba(255,255,255,0.32)',
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 22,
    paddingTop: 28,
    gap: 10,
  },
  footerFade: {
    ...StyleSheet.absoluteFillObject,
    top: -40,
  },
  subscribeBtnWrap: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  subscribeBtn: {
    paddingVertical: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subscribeBtnText: {
    color: '#1A1200',
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 0.2,
  },
  restoreBtn: {
    alignItems: 'center',
    paddingBottom: 2,
    paddingTop: 2,
  },
  restoreBtnText: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
  },
});
