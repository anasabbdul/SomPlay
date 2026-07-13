import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { useColors } from '@/hooks/useColors';

interface FAQItem {
  question: string;
  answer: string;
}

const FAQS: FAQItem[] = [
  {
    question: 'How do I unlock episodes?',
    answer: 'The first 10 episodes of every drama are completely free! To unlock the remaining premium episodes, you can purchase a Premium VIP plan from the Subscription page.',
  },
  {
    question: 'Can I watch offline?',
    answer: 'Yes! VIP members can download any episode directly to their device. Simply tap the download button next to the episode box. You can access downloaded items from Profile → Downloads.',
  },
  {
    question: 'Why did my download fail?',
    answer: 'Downloads might fail if your device is low on storage, or if you are on a cellular connection and the "Wi-Fi Only Downloads" setting is turned on in your Preferences.',
  },
  {
    question: 'How do I cancel my subscription?',
    answer: 'You can manage or cancel your VIP subscription at any time through the subscription options, or via your App Store / Google Play account settings.',
  },
];

function FAQCard({ faq, index }: { faq: FAQItem; index: number }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Animated.View entering={FadeInDown.delay(index * 100).duration(400)}>
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          setExpanded(!expanded);
        }}
        style={[styles.faqCard, expanded && styles.faqCardExpanded]}
      >
        <View style={styles.faqHeader}>
          <Text style={styles.faqQuestion}>{faq.question}</Text>
          <Ionicons
            name={expanded ? 'chevron-up' : 'chevron-down'}
            size={18}
            color="rgba(255,255,255,0.4)"
          />
        </View>
        {expanded && <Text style={styles.faqAnswer}>{faq.answer}</Text>}
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function HelpScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />

      {/* Top Status Bar Background */}
      <View style={{ height: insets.top, backgroundColor: '#000000', width: '100%', zIndex: 100 }} />

      {/* Header */}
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
        <Text style={styles.headerTitle}>Help Center</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: 80,
          paddingHorizontal: 16,
          paddingBottom: Platform.OS === 'web' ? 80 : 120,
          gap: 12,
        }}
      >
        <Text style={styles.introText}>Frequently Asked Questions</Text>

        {FAQS.map((faq, i) => (
          <FAQCard key={faq.question} faq={faq} index={i} />
        ))}

        <TouchableOpacity
          style={styles.contactCard}
          activeOpacity={0.85}
          onPress={() => Linking.openURL('mailto:support@somplay.com')}
        >
          <Ionicons name="mail-outline" size={24} color={colors.primary} />
          <Text style={styles.contactTitle}>Still need help?</Text>
          <Text style={styles.contactDesc}>
            Contact our dedicated VIP support desk at support@somplay.com
          </Text>
        </TouchableOpacity>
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
  introText: {
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
    color: 'rgba(255,255,255,0.4)',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  faqCard: {
    backgroundColor: '#121212',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  faqCardExpanded: {
    borderColor: 'rgba(255,255,255,0.12)',
  },
  faqHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  faqQuestion: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    color: '#fff',
    flex: 1,
    marginRight: 12,
  },
  faqAnswer: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: 'rgba(255,255,255,0.5)',
    lineHeight: 18,
  },
  contactCard: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.04)',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    textAlign: 'center',
    gap: 8,
    marginTop: 20,
  },
  contactTitle: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    color: '#fff',
  },
  contactDesc: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: 'rgba(255,255,255,0.45)',
    textAlign: 'center',
    lineHeight: 18,
  },
});
