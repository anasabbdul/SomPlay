import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
  Dimensions,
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

import { DramaCard } from '@/components/DramaCard';
import { DRAMAS } from '@/constants/data';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';

const MOCK_FACE_IMAGES = [
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop', // Female
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop', // Male
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=150&auto=format&fit=crop', // Female
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150&auto=format&fit=crop', // Male
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop', // Female
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=150&auto=format&fit=crop', // Male
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=150&auto=format&fit=crop', // Female
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=150&auto=format&fit=crop', // Male
];

function getCastAvatar(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const idx = Math.abs(hash) % MOCK_FACE_IMAGES.length;
  return MOCK_FACE_IMAGES[idx];
}

const getCastBio = (name: string) => {
  return `${name} is an acclaimed performer featured in top-rated short dramas on SomPlay. Known for delivering captivating performances and bringing complex characters to life, they continue to win the hearts of viewers worldwide with emotional depth and versatile acting.`;
};

const getCastTags = (name: string): string[] => {
  const tagsMap: Record<string, string[]> = {
    'Elena Voss': ['Romance Lead', 'CEO Drama', 'Intense Expressions'],
    'Marcus Chen': ['Billionaire', 'Action Star', 'Charismatic'],
    'Sophie Reeves': ['Comedy Queen', 'Romance', 'Heartwarming'],
    'Daniel Kroft': ['Mafia Boss', 'Thriller', 'Mysterious'],
  };
  return tagsMap[name] || ['Drama Star', 'Romance', 'Expressive'];
};

const getPopularityRank = (name: string): { rank: number; score: number } => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + hash;
  const rank = (hash % 5) + 1;
  const score = 9.4 + (hash % 5) / 10;
  return { rank, score };
};

const getCastQuote = (name: string): string => {
  const quotes: Record<string, string> = {
    'Elena Voss': '“Every role is a journey into finding the truth of human feelings, especially in love and secrets.”',
    'Marcus Chen': '“Playing a powerful character is not about being loud; it’s about holding the room with silence.”',
    'Sophie Reeves': '“Comedy and romance share the same heartbeat—they both require perfect timing and honesty.”',
    'Daniel Kroft': '“In thriller roles, suspense is built in the spaces between lines. That is where magic happens.”',
  };
  return quotes[name] || '“Acting is not about pretending; it is about revealing the hidden layers of our own experiences.”';
};

const getGalleryImages = (name: string): string[] => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + hash;

  // High quality landscape stills:
  const pools = [
    [
      'https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=300&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1485846234645-a62644f84728?q=80&w=300&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?q=80&w=300&auto=format&fit=crop',
    ],
    [
      'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?q=80&w=300&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=300&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1478720143037-17a3b216f9f9?q=80&w=300&auto=format&fit=crop',
    ]
  ];
  return pools[hash % pools.length];
};

const { width: screenWidth } = Dimensions.get('window');
const gridItemWidth = (Math.min(screenWidth, 500) - 32 - 24) / 3;

export default function CastProfileScreen() {
  const { name } = useLocalSearchParams<{ name: string }>();
  const decodedName = decodeURIComponent(name || '');
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { toggleFollowCast, isFollowingCast } = useApp();

  const isFollowing = isFollowingCast(decodedName);
  const [followerCount, setFollowerCount] = useState(124.5);

  const castDramas = DRAMAS.filter((d) => d.cast.includes(decodedName));
  const avatarUrl = getCastAvatar(decodedName);
  const bio = getCastBio(decodedName);
  const tags = getCastTags(decodedName);
  const popularity = getPopularityRank(decodedName);
  const quote = getCastQuote(decodedName);
  const gallery = getGalleryImages(decodedName);

  const handleFollowToggle = () => {
    const wasFollowing = isFollowingCast(decodedName);
    toggleFollowCast(decodedName);
    setFollowerCount((prev) => (wasFollowing ? Math.max(0.1, prev - 0.1) : prev + 0.1));
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />

      {/* Top Status Bar Background */}
      <View style={{ height: insets.top, backgroundColor: '#000000', width: '100%', zIndex: 100 }} />

      {/* Fixed Header */}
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
        <Text style={styles.headerTitle} numberOfLines={1}>
          Cast Profile
        </Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: 72, // Space for header
          paddingBottom: Platform.OS === 'web' ? 80 : 120,
        }}
      >
        {/* Profile Card Info */}
        <View style={styles.profileSection}>
          <View style={[styles.avatarRing, { borderColor: colors.primary }]}>
            <Image source={{ uri: avatarUrl }} style={styles.avatarImage} />
          </View>

          {/* Popularity Rank Badge */}
          <View style={styles.rankBadge}>
            <MaterialCommunityIcons name="crown" size={13} color="#FFB800" style={{ marginRight: 4 }} />
            <Text style={styles.rankText}>#{popularity.rank} Trending Actor this week</Text>
            <Text style={styles.rankDot}>•</Text>
            <Text style={styles.rankScore}>{popularity.score} Score</Text>
          </View>

          <Text style={styles.actorName}>{decodedName}</Text>

          <View style={styles.badgeContainer}>
            <View style={[styles.badge, { backgroundColor: colors.primary + '15', borderColor: colors.primary + '35' }]}>
              <MaterialCommunityIcons name="movie-roll" size={13} color={colors.primary} />
              <Text style={[styles.badgeText, { color: colors.primary }]}>
                {castDramas.length} {castDramas.length === 1 ? 'Film' : 'Films'}
              </Text>
            </View>
            <View style={styles.badge}>
              <Ionicons name="people" size={12} color="rgba(255,255,255,0.7)" />
              <Text style={styles.badgeText}>{followerCount.toFixed(1)}K Fans</Text>
            </View>
          </View>

          {/* Follow Button */}
          <TouchableOpacity
            onPress={handleFollowToggle}
            activeOpacity={0.9}
            style={styles.followBtnContainer}
          >
            {isFollowing ? (
              <View style={[styles.followBtn, styles.followingBtn]}>
                <Ionicons name="checkmark" size={16} color="#fff" style={{ marginRight: 6 }} />
                <Text style={styles.followBtnText}>Following</Text>
              </View>
            ) : (
              <LinearGradient
                colors={[colors.primary, '#FF7E40']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.followBtn}
              >
                <Ionicons name="add" size={16} color="#fff" style={{ marginRight: 4 }} />
                <Text style={styles.followBtnText}>Follow Cast</Text>
              </LinearGradient>
            )}
          </TouchableOpacity>

          {/* Actor Key Specializations Row */}
          <View style={styles.specializationsRow}>
            {tags.map((tag) => (
              <View key={tag} style={styles.tagCapsule}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Signature Quote Section */}
        <View style={styles.quoteContainer}>
          <MaterialCommunityIcons
            name="format-quote-open"
            size={24}
            color={colors.primary}
            style={styles.quoteIcon}
          />
          <Text style={styles.quoteText}>{quote}</Text>
        </View>

        {/* Highlight Gallery */}
        <View style={styles.gallerySection}>
          <Text style={styles.sectionHeading}>Scene Highlights</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.galleryScroll}
          >
            {gallery.map((url, i) => (
              <View key={i} style={styles.galleryCard}>
                <Image source={{ uri: url }} style={styles.galleryImage} />
                <View style={styles.galleryOverlay}>
                  <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.85)']}
                    style={StyleSheet.absoluteFill}
                  />
                  <Text style={styles.gallerySceneText}>Scene Stills #{i + 1}</Text>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Bio Section */}
        <View style={styles.bioContainer}>
          <Text style={styles.bioTitle}>Biography</Text>
          <Text style={styles.bioText}>{bio}</Text>
        </View>

        {/* Filmography Grid */}
        <View style={styles.worksSection}>
          <Text style={styles.worksTitle}>
            Filmography · {castDramas.length}
          </Text>
          {castDramas.length === 0 ? (
            <Text style={styles.emptyFilmography}>
              No SomPlay titles credited yet. Check back as new dramas release.
            </Text>
          ) : (
            <View style={styles.dramaGrid}>
              {castDramas.map((drama) => (
                <View key={drama.id} style={{ width: gridItemWidth, marginBottom: 16 }}>
                  <DramaCard drama={drama} size="sm" />
                </View>
              ))}
            </View>
          )}
        </View>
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
  profileSection: {
    alignItems: 'center',
    marginTop: 20,
    gap: 12,
  },
  avatarRing: {
    width: 108,
    height: 108,
    borderRadius: 54,
    borderWidth: 2.5,
    padding: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#121212',
  },
  rankBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,184,0,0.1)',
    borderWidth: 0.5,
    borderColor: 'rgba(255,184,0,0.3)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginTop: 2,
  },
  rankText: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    color: '#FFB800',
  },
  rankDot: {
    color: 'rgba(255,184,0,0.5)',
    marginHorizontal: 5,
    fontSize: 10,
  },
  rankScore: {
    fontSize: 11,
    fontFamily: 'Inter_700Bold',
    color: '#FFB800',
  },
  actorName: {
    fontSize: 24,
    fontFamily: 'Inter_900Black',
    color: '#fff',
    letterSpacing: -0.5,
    textAlign: 'center',
  },
  badgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: -2,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  badgeText: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    color: 'rgba(255,255,255,0.7)',
  },
  followBtnContainer: {
    marginTop: 4,
    borderRadius: 20,
    overflow: 'hidden',
    width: 140,
  },
  followBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 20,
  },
  followingBtn: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  followBtnText: {
    fontSize: 13,
    fontFamily: 'Inter_700Bold',
    color: '#fff',
  },
  specializationsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    justifyContent: 'center',
    marginHorizontal: 24,
    marginTop: 6,
  },
  tagCapsule: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 0.5,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  tagText: {
    fontSize: 10.5,
    fontFamily: 'Inter_500Medium',
    color: 'rgba(255,255,255,0.65)',
  },
  quoteContainer: {
    marginHorizontal: 16,
    marginTop: 28,
    padding: 16,
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderLeftWidth: 3,
    borderLeftColor: '#FF7E40',
    borderRadius: 8,
    position: 'relative',
  },
  quoteIcon: {
    position: 'absolute',
    top: 10,
    left: 10,
    opacity: 0.15,
  },
  quoteText: {
    fontSize: 13.5,
    fontFamily: 'Inter_500Medium_Italic',
    color: 'rgba(255,255,255,0.8)',
    lineHeight: 20,
    fontStyle: 'italic',
    paddingLeft: 4,
  },
  gallerySection: {
    marginTop: 28,
    gap: 12,
  },
  sectionHeading: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
    color: 'rgba(255,255,255,0.9)',
    marginHorizontal: 16,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  galleryScroll: {
    gap: 10,
    paddingHorizontal: 16,
  },
  galleryCard: {
    width: 140,
    height: 94,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#121212',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  galleryImage: {
    width: '100%',
    height: '100%',
  },
  galleryOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
    padding: 6,
  },
  gallerySceneText: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
    color: '#fff',
  },
  bioContainer: {
    marginHorizontal: 16,
    marginTop: 28,
    padding: 16,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    gap: 6,
  },
  bioTitle: {
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
    color: 'rgba(255,255,255,0.9)',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  bioText: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: 'rgba(255,255,255,0.65)',
    lineHeight: 20,
  },
  worksSection: {
    marginTop: 28,
    paddingHorizontal: 16,
    gap: 16,
  },
  worksTitle: {
    fontSize: 17,
    fontFamily: 'Inter_700Bold',
    color: '#fff',
    letterSpacing: -0.3,
  },
  emptyFilmography: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    lineHeight: 19,
    marginTop: 4,
  },
  dramaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
});
