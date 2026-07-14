import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DRAMAS, getEpisodes } from '@/constants/data';
import {
  AD_COOLDOWN_MS,
  AD_REWARD,
  COIN_PACKS,
  EPISODE_UNLOCK_COST,
  WATCH_REWARD,
  formatCountdown,
  msUntilNextDailyClaim,
  useApp,
  type CoinPackId,
} from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import { useI18n } from '@/hooks/useI18n';
import { useEpisodeUnlock } from '@/utils/unlock';

function formatTime(at: number) {
  const d = new Date(at);
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function CoinsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const { openEpisodeWithUnlock } = useEpisodeUnlock();
  const {
    coins,
    coinHistory,
    claimDailyReward,
    canClaimDaily,
    coinUnlocked,
    lastDailyClaim,
    dailyStreak,
    watchAdForCoins,
    buyCoinPack,
    lastAdClaimAt,
  } = useApp();

  const topPad = Platform.OS === 'web' ? 67 + insets.top : insets.top + 12;
  const [countdownMs, setCountdownMs] = useState(() => msUntilNextDailyClaim(lastDailyClaim));
  const [adCooldownMs, setAdCooldownMs] = useState(0);

  useEffect(() => {
    const tick = () => {
      setCountdownMs(msUntilNextDailyClaim(lastDailyClaim));
      const left = Math.max(0, AD_COOLDOWN_MS - (Date.now() - lastAdClaimAt));
      setAdCooldownMs(left);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [lastDailyClaim, lastAdClaimAt]);

  const unlockedEpisodes = useMemo(
    () =>
      DRAMAS.flatMap((drama) =>
        getEpisodes(drama.id)
          .filter((ep) => coinUnlocked.includes(ep.id))
          .map((ep) => ({ ...ep, dramaTitle: drama.title })),
      ),
    [coinUnlocked],
  );

  const sampleLocked = useMemo(() => {
    for (const drama of DRAMAS) {
      const ep = getEpisodes(drama.id).find(
        (e) => e.isLocked && !coinUnlocked.includes(e.id),
      );
      if (ep) return { ...ep, dramaTitle: drama.title };
    }
    return null;
  }, [coinUnlocked]);

  const needForUnlock = Math.max(0, EPISODE_UNLOCK_COST - coins);
  const isLowBalance = coins < EPISODE_UNLOCK_COST;

  const handleClaim = () => {
    const result = claimDailyReward();
    if (result.alreadyClaimed) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Alert.alert(
        t('alreadyClaimedTitle'),
        `${t('alreadyClaimedBody')} ${formatCountdown(countdownMs)}`,
      );
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert(
      t('rewardUnlockedTitle'),
      `+${result.amount} ${t('coinsAdded')}${
        result.streak > 1 ? `\n${t('streakLabel')}: ${result.streak}` : ''
      }`,
    );
  };

  const handleWatchAd = () => {
    const result = watchAdForCoins();
    if (!result.ok) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Alert.alert(
        t('adCooldownTitle'),
        `${t('adCooldownBody')} ${formatCountdown(result.cooldownMs)}`,
      );
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert(t('adRewardTitle'), `+${result.amount} ${t('coinsAdded')}`);
  };

  const handleBuyPack = (packId: CoinPackId, label: string, amount: number, price: string) => {
    Alert.alert(t('buyPackTitle'), `${label} · ${amount} ${t('coins')} · ${price}\n${t('buyPackDemo')}`, [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('buyDemo'),
        onPress: () => {
          const result = buyCoinPack(packId);
          if (result.ok) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            Alert.alert(t('packAddedTitle'), `+${result.amount} ${t('coinsAdded')}`);
          }
        },
      },
    ]);
  };

  const handleTryUnlock = () => {
    if (!sampleLocked) return;
    openEpisodeWithUnlock(sampleLocked.dramaId, sampleLocked.episodeNumber);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad }]}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>{t('coins')}</Text>
        <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>
          {t('coinsSubtitle')}
        </Text>
      </View>

      <FlatList
        data={coinHistory}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: Platform.OS === 'web' ? 90 : insets.bottom + 110,
          gap: 10,
        }}
        ListHeaderComponent={
          <View style={styles.headerBlock}>
            <LinearGradient colors={['#2A1800', '#100A00']} style={styles.balanceCard}>
              <Text style={styles.balanceLabel}>{t('availableCoins')}</Text>
              <View style={styles.balanceRow}>
                <MaterialCommunityIcons name="currency-usd" size={30} color="#FFB800" />
                <Text style={styles.balanceValue}>{coins}</Text>
              </View>
              {dailyStreak > 0 && (
                <View style={styles.streakChip}>
                  <Feather name="zap" size={12} color="#FFB800" />
                  <Text style={styles.streakText}>
                    {t('streakLabel')}: {dailyStreak}
                  </Text>
                </View>
              )}
              <Text style={styles.balanceHint}>{t('coinsHint')}</Text>
            </LinearGradient>

            {canClaimDaily && (
              <View style={styles.tipCard}>
                <Feather name="gift" size={16} color="#FFB800" />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={styles.tipTitle}>{t('guestTipTitle')}</Text>
                  <Text style={styles.tipBody}>{t('guestTipBody')}</Text>
                </View>
              </View>
            )}

            {isLowBalance && (
              <View style={styles.lowBalanceCard}>
                <View style={styles.lowBalanceTop}>
                  <Ionicons name="alert-circle" size={18} color="#FF2A6D" />
                  <Text style={styles.lowBalanceTitle}>{t('lowBalanceTitle')}</Text>
                </View>
                <Text style={styles.lowBalanceBody}>
                  {t('lowBalanceBody').replace('{need}', String(needForUnlock))}
                </Text>
                <View style={styles.lowBalanceActions}>
                  {canClaimDaily ? (
                    <TouchableOpacity
                      style={styles.lowBalancePrimary}
                      onPress={handleClaim}
                      activeOpacity={0.85}
                    >
                      <Text style={styles.lowBalancePrimaryText}>{t('claimNow')}</Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      style={styles.lowBalancePrimary}
                      onPress={handleWatchAd}
                      activeOpacity={0.85}
                    >
                      <Text style={styles.lowBalancePrimaryText}>{t('watchAd')}</Text>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    style={styles.lowBalanceSecondary}
                    onPress={() => router.push('/subscription')}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.lowBalanceSecondaryText}>{t('goVip')}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            <TouchableOpacity
              onPress={handleClaim}
              activeOpacity={0.9}
              style={[
                styles.claimBtn,
                { backgroundColor: canClaimDaily ? '#FFB800' : 'rgba(255,255,255,0.08)' },
              ]}
            >
              <Feather
                name="gift"
                size={16}
                color={canClaimDaily ? '#000' : 'rgba(255,255,255,0.45)'}
              />
              <View style={styles.claimTextCol}>
                <Text
                  style={[
                    styles.claimText,
                    { color: canClaimDaily ? '#000' : 'rgba(255,255,255,0.45)' },
                  ]}
                >
                  {canClaimDaily ? t('claimDaily') : t('claimedDaily')}
                </Text>
                {!canClaimDaily && countdownMs > 0 && (
                  <Text style={styles.countdownText}>
                    {t('nextRewardIn')} {formatCountdown(countdownMs)}
                  </Text>
                )}
              </View>
            </TouchableOpacity>

            <Text style={styles.sectionTitle}>{t('earnMore')}</Text>
            <View style={styles.infoCard}>
              <TouchableOpacity style={styles.infoRow} activeOpacity={0.85} onPress={handleWatchAd}>
                <View style={[styles.infoIcon, { backgroundColor: 'rgba(0,229,255,0.12)' }]}>
                  <Feather name="play-circle" size={14} color="#00E5FF" />
                </View>
                <View style={styles.infoBody}>
                  <Text style={styles.infoTitle}>{t('watchAd')}</Text>
                  <Text style={styles.infoDesc}>
                    {adCooldownMs > 0
                      ? `${t('adReadyIn')} ${formatCountdown(adCooldownMs)}`
                      : `+${AD_REWARD} ${t('coins')} · ${t('adDemoHint')}`}
                  </Text>
                </View>
                <Text style={styles.earnChip}>+{AD_REWARD}</Text>
              </TouchableOpacity>
              <View style={styles.infoDivider} />
              <View style={styles.infoRow}>
                <View style={[styles.infoIcon, { backgroundColor: 'rgba(5,255,144,0.12)' }]}>
                  <Feather name="eye" size={14} color="#05FF90" />
                </View>
                <View style={styles.infoBody}>
                  <Text style={styles.infoTitle}>{t('watchReward')}</Text>
                  <Text style={styles.infoDesc}>
                    +{WATCH_REWARD} {t('coins')} · {t('watchRewardHint')}
                  </Text>
                </View>
                <Text style={styles.earnChip}>+{WATCH_REWARD}</Text>
              </View>
              <View style={styles.infoDivider} />
              <View style={styles.infoRow}>
                <View style={[styles.infoIcon, { backgroundColor: 'rgba(255,184,0,0.12)' }]}>
                  <Feather name="zap" size={14} color="#FFB800" />
                </View>
                <View style={styles.infoBody}>
                  <Text style={styles.infoTitle}>{t('dailyStreak')}</Text>
                  <Text style={styles.infoDesc}>{t('dailyStreakHint')}</Text>
                </View>
              </View>
            </View>

            <Text style={styles.sectionTitle}>{t('buyCoins')}</Text>
            <View style={styles.packsRow}>
              {COIN_PACKS.map((pack) => (
                <TouchableOpacity
                  key={pack.id}
                  style={[styles.packCard, 'badge' in pack && pack.badge ? styles.packBest : null]}
                  activeOpacity={0.88}
                  onPress={() => handleBuyPack(pack.id, pack.label, pack.coins, pack.price)}
                >
                  {'badge' in pack && pack.badge ? (
                    <Text style={styles.packBadge}>{pack.badge}</Text>
                  ) : null}
                  <Text style={styles.packCoins}>{pack.coins}</Text>
                  <Text style={styles.packLabel}>{pack.label}</Text>
                  <Text style={styles.packPrice}>{pack.price}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.sectionTitle}>{t('howCoinsWork')}</Text>
            <View style={styles.infoCard}>
              <View style={styles.infoRow}>
                <View style={[styles.infoIcon, { backgroundColor: 'rgba(5,255,144,0.12)' }]}>
                  <Feather name="plus" size={14} color="#05FF90" />
                </View>
                <View style={styles.infoBody}>
                  <Text style={styles.infoTitle}>{t('earnDaily')}</Text>
                  <Text style={styles.infoDesc}>{t('earnDailyHint')}</Text>
                </View>
              </View>
              <View style={styles.infoDivider} />
              <View style={styles.infoRow}>
                <View style={[styles.infoIcon, { backgroundColor: 'rgba(255,184,0,0.12)' }]}>
                  <Ionicons name="lock-open" size={14} color="#FFB800" />
                </View>
                <View style={styles.infoBody}>
                  <Text style={styles.infoTitle}>{t('spendToUnlock')}</Text>
                  <Text style={styles.infoDesc}>
                    {t('spendToUnlockHint').replace('{cost}', String(EPISODE_UNLOCK_COST))}
                  </Text>
                </View>
              </View>
              <View style={styles.infoDivider} />
              <TouchableOpacity
                style={styles.infoRow}
                activeOpacity={0.8}
                onPress={() => router.push('/subscription')}
              >
                <View style={[styles.infoIcon, { backgroundColor: 'rgba(255,42,109,0.12)' }]}>
                  <MaterialCommunityIcons name="crown" size={14} color="#FF2A6D" />
                </View>
                <View style={styles.infoBody}>
                  <Text style={styles.infoTitle}>{t('orGoVip')}</Text>
                  <Text style={styles.infoDesc}>{t('orGoVipHint')}</Text>
                </View>
                <View style={styles.vipChip}>
                  <Text style={styles.vipChipText}>VIP</Text>
                </View>
              </TouchableOpacity>
            </View>

            {unlockedEpisodes.length === 0 && sampleLocked && (
              <>
                <Text style={styles.sectionTitle}>{t('trySpending')}</Text>
                <TouchableOpacity
                  style={styles.tryUnlockCard}
                  activeOpacity={0.88}
                  onPress={handleTryUnlock}
                >
                  <View style={styles.tryUnlockLeft}>
                    <Text style={styles.tryUnlockTitle}>{t('tryUnlockTitle')}</Text>
                    <Text style={styles.tryUnlockBody}>
                      {sampleLocked.dramaTitle} · EP {sampleLocked.episodeNumber} ·{' '}
                      {EPISODE_UNLOCK_COST} {t('coins')}
                    </Text>
                  </View>
                  <Ionicons name="lock-open" size={22} color="#FFB800" />
                </TouchableOpacity>
              </>
            )}

            {unlockedEpisodes.length > 0 && (
              <>
                <Text style={styles.sectionTitle}>
                  {t('unlockedWithCoins')} · {unlockedEpisodes.length}
                </Text>
                <View style={styles.unlockedList}>
                  {unlockedEpisodes.map((ep) => (
                    <TouchableOpacity
                      key={ep.id}
                      style={styles.unlockedRow}
                      activeOpacity={0.85}
                      onPress={() =>
                        openEpisodeWithUnlock(ep.dramaId, ep.episodeNumber)
                      }
                    >
                      <View style={styles.unlockedLeft}>
                        <Text style={styles.unlockedDrama} numberOfLines={1}>
                          {ep.dramaTitle}
                        </Text>
                        <Text style={styles.unlockedEp}>
                          EP {ep.episodeNumber} · {ep.title}
                        </Text>
                      </View>
                      <Ionicons name="play-circle" size={22} color="#FFB800" />
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}

            <Text style={styles.sectionTitle}>{t('activity')}</Text>
            {coinHistory.length === 0 && (
              <View style={styles.emptyHistory}>
                <Feather name="inbox" size={28} color="rgba(255,255,255,0.25)" />
                <Text style={styles.emptyHistoryText}>{t('noCoinActivity')}</Text>
              </View>
            )}
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.txnRow}>
            <View style={styles.txnLeft}>
              <Text style={styles.txnTitle}>{item.title}</Text>
              <Text style={styles.txnTime}>{formatTime(item.at)}</Text>
            </View>
            <Text
              style={[
                styles.txnAmount,
                { color: item.amount >= 0 ? '#05FF90' : colors.destructive },
              ]}
            >
              {item.amount >= 0 ? `+${item.amount}` : item.amount}
            </Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 14,
    gap: 4,
  },
  headerTitle: {
    fontSize: 28,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.5,
  },
  headerSub: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
  },
  headerBlock: { gap: 14, marginBottom: 6 },
  balanceCard: {
    borderRadius: 18,
    padding: 20,
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,184,0,0.25)',
  },
  balanceLabel: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  balanceValue: {
    color: '#FFB800',
    fontSize: 40,
    fontFamily: 'Inter_700Bold',
  },
  streakChip: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,184,0,0.12)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  streakText: {
    color: '#FFB800',
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  balanceHint: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    lineHeight: 18,
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(255,184,0,0.1)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,184,0,0.28)',
    padding: 14,
  },
  tipTitle: {
    color: '#FFB800',
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
  },
  tipBody: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    lineHeight: 16,
  },
  lowBalanceCard: {
    backgroundColor: 'rgba(255,42,109,0.1)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,42,109,0.35)',
    padding: 14,
    gap: 10,
  },
  lowBalanceTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  lowBalanceTitle: {
    color: '#FF2A6D',
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
  },
  lowBalanceBody: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    lineHeight: 18,
  },
  lowBalanceActions: {
    flexDirection: 'row',
    gap: 8,
  },
  lowBalancePrimary: {
    flex: 1,
    backgroundColor: '#FFB800',
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
  },
  lowBalancePrimaryText: {
    color: '#000',
    fontSize: 13,
    fontFamily: 'Inter_700Bold',
  },
  lowBalanceSecondary: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
  },
  lowBalanceSecondaryText: {
    color: '#fff',
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  claimBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  claimTextCol: { alignItems: 'center', gap: 2 },
  claimText: {
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
  },
  countdownText: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    fontVariant: ['tabular-nums'],
  },
  sectionTitle: {
    marginTop: 6,
    color: 'rgba(255,255,255,0.4)',
    fontSize: 11,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  packsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  packCard: {
    flex: 1,
    backgroundColor: '#121212',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 4,
  },
  packBest: {
    borderColor: 'rgba(255,184,0,0.45)',
    backgroundColor: '#1A1408',
  },
  packBadge: {
    position: 'absolute',
    top: -8,
    backgroundColor: '#FFB800',
    color: '#000',
    fontSize: 10,
    fontFamily: 'Inter_700Bold',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: 'hidden',
  },
  packCoins: {
    color: '#FFB800',
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
    marginTop: 4,
  },
  packLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
  },
  packPrice: {
    color: '#fff',
    fontSize: 13,
    fontFamily: 'Inter_700Bold',
  },
  infoCard: {
    backgroundColor: '#121212',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
  },
  infoIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoBody: { flex: 1, gap: 2 },
  infoTitle: {
    color: '#fff',
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  infoDesc: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    lineHeight: 16,
  },
  infoDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  earnChip: {
    color: '#05FF90',
    fontSize: 13,
    fontFamily: 'Inter_700Bold',
  },
  vipChip: {
    backgroundColor: '#FFB800',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    minWidth: 52,
    alignItems: 'center',
  },
  vipChipText: {
    color: '#000',
    fontSize: 12,
    fontFamily: 'Inter_700Bold',
  },
  tryUnlockCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#121212',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,184,0,0.28)',
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 12,
  },
  tryUnlockLeft: { flex: 1, gap: 4 },
  tryUnlockTitle: {
    color: '#fff',
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
  tryUnlockBody: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  unlockedList: { gap: 8 },
  unlockedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#121212',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,184,0,0.18)',
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
  },
  unlockedLeft: { flex: 1, gap: 2 },
  unlockedDrama: {
    color: '#fff',
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  unlockedEp: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  emptyHistory: {
    alignItems: 'center',
    gap: 10,
    paddingVertical: 28,
    paddingHorizontal: 20,
  },
  emptyHistoryText: {
    color: 'rgba(255,255,255,0.4)',
    textAlign: 'center',
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
  },
  txnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#121212',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  txnLeft: { gap: 2, flex: 1 },
  txnTitle: {
    color: '#fff',
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
  txnTime: {
    color: 'rgba(255,255,255,0.35)',
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
  },
  txnAmount: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
  },
});
