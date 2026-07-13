import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import {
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

interface Plan {
  id: string;
  label: string;
  price: string;
  period: string;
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
  { icon: 'infinity', label: 'Unlimited episodes, no ads' },
  { icon: 'download', label: 'Download for offline viewing' },
  { icon: 'star', label: 'Exclusive premium content' },
  { icon: 'clock-fast', label: 'Early access to new releases' },
  { icon: 'high-definition', label: 'Up to 1080p streaming quality' },
  { icon: 'devices', label: 'Watch on any device' },
];

export default function SubscriptionScreen() {
  const colors = useColors();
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
    // Guests still unlock VIP so locked episodes actually open after subscribe.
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
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingTop: topPad, paddingBottom: bottomPad + 100 }]}
      >
        <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn} hitSlop={12}>
          <Feather name="x" size={22} color={colors.mutedForeground} />
        </TouchableOpacity>

        <LinearGradient
          colors={[colors.primary + '22', 'transparent']}
          style={styles.headerGradient}
        />
        <View style={styles.heroSection}>
          <View style={[styles.crownCircle, { backgroundColor: '#FFB800' + '22' }]}>
            <MaterialCommunityIcons name="crown" size={36} color="#FFB800" />
          </View>
          <Text style={[styles.headline, { color: colors.foreground }]}>SomPlay Premium</Text>
          <Text style={[styles.subline, { color: colors.mutedForeground }]}>
            Unlock unlimited short dramas
          </Text>
        </View>

        <View style={styles.featuresList}>
          {FEATURES.map((f) => (
            <View key={f.label} style={styles.featureRow}>
              <View style={[styles.featureIcon, { backgroundColor: colors.primary + '22' }]}>
                <MaterialCommunityIcons name={f.icon as any} size={16} color={colors.primary} />
              </View>
              <Text style={[styles.featureText, { color: colors.foreground }]}>{f.label}</Text>
            </View>
          ))}
        </View>

        <View style={styles.plansContainer}>
          {PLANS.map((p) => {
            const isSelected = selectedPlan === p.id;
            return (
              <TouchableOpacity
                key={p.id}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setSelectedPlan(p.id);
                }}
                activeOpacity={0.85}
                style={[
                  styles.planCard,
                  {
                    backgroundColor: isSelected ? colors.primary + '15' : colors.card,
                    borderColor: isSelected ? colors.primary : colors.border,
                    borderWidth: isSelected ? 1.5 : StyleSheet.hairlineWidth,
                  },
                ]}
              >
                {p.badge && (
                  <View style={[styles.planBadge, { backgroundColor: isSelected ? colors.primary : '#FFB800' }]}>
                    <Text style={styles.planBadgeText}>{p.badge}</Text>
                  </View>
                )}
                <View style={styles.planContent}>
                  <View style={styles.planLeft}>
                    <View style={[styles.radio, { borderColor: isSelected ? colors.primary : colors.border }]}>
                      {isSelected && <View style={[styles.radioFill, { backgroundColor: colors.primary }]} />}
                    </View>
                    <View>
                      <Text style={[styles.planLabel, { color: colors.foreground }]}>{p.label}</Text>
                      {p.saving && (
                        <Text style={[styles.planSaving, { color: colors.primary }]}>{p.saving}</Text>
                      )}
                    </View>
                  </View>
                  <View style={styles.planRight}>
                    <Text style={[styles.planPrice, { color: isSelected ? colors.primary : colors.foreground }]}>
                      {p.price}
                    </Text>
                    <Text style={[styles.planPeriod, { color: colors.mutedForeground }]}>{p.period}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={[styles.trialNote, { color: colors.mutedForeground }]}>
          Cancel anytime. No hidden fees.
        </Text>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: bottomPad + 16, backgroundColor: colors.background, borderTopColor: colors.border }]}>
        <TouchableOpacity
          onPress={handleSubscribe}
          style={[styles.subscribeBtn, { backgroundColor: colors.primary, opacity: loading ? 0.7 : 1 }]}
          disabled={loading}
          activeOpacity={0.85}
        >
          <Text style={styles.subscribeBtnText}>
            {loading ? 'Processing...' : `Subscribe — ${plan.price} ${plan.period}`}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.restoreBtn} onPress={handleRestore} activeOpacity={0.8}>
          <Text style={[styles.restoreBtnText, { color: colors.mutedForeground }]}>
            Restore Purchase
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: {
    paddingHorizontal: 20,
    gap: 20,
  },
  closeBtn: {
    alignSelf: 'flex-end',
    padding: 4,
    zIndex: 1,
  },
  headerGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 220,
  },
  heroSection: {
    alignItems: 'center',
    gap: 10,
    marginTop: -8,
  },
  crownCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headline: {
    fontSize: 26,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.5,
  },
  subline: {
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
  },
  featuresList: {
    gap: 10,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  featureIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    flex: 1,
  },
  plansContainer: {
    gap: 10,
  },
  planCard: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  planBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 0,
    borderBottomRightRadius: 10,
  },
  planBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 0.3,
  },
  planContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  planLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioFill: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  planLabel: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
  planSaving: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    marginTop: 1,
  },
  planRight: {
    alignItems: 'flex-end',
  },
  planPrice: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
  },
  planPeriod: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    marginTop: 1,
  },
  trialNote: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  subscribeBtn: {
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  subscribeBtnText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
  restoreBtn: {
    alignItems: 'center',
    paddingBottom: 4,
  },
  restoreBtnText: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
  },
});
