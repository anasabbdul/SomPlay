import { Feather, Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Keyboard,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useColors } from '@/hooks/useColors';

const { height: SCREEN_H } = Dimensions.get('window');
const SHEET_H = SCREEN_H * 0.75;

interface Comment {
  id: string;
  user: string;
  avatar: string;
  text: string;
  likes: number;
  time: string;
  isLiked: boolean;
}

const MOCK_COMMENTS: Comment[] = [
  { id: '1', user: 'drama_queen99', avatar: 'D', text: "I can't stop watching 😭 This is literally the best episode!!!", likes: 4231, time: '2h', isLiked: false },
  { id: '2', user: 'binge_watcher', avatar: 'B', text: 'The chemistry between them is unreal 🔥🔥🔥', likes: 2890, time: '3h', isLiked: true },
  { id: '3', user: 'reel_addict', avatar: 'R', text: 'Episode 8 just changed EVERYTHING. I\'m not okay 😤', likes: 1567, time: '4h', isLiked: false },
  { id: '4', user: 'nightwatch_k', avatar: 'N', text: 'Okay but who else noticed the foreshadowing in the last scene??', likes: 987, time: '5h', isLiked: false },
  { id: '5', user: 'shortflix_fan', avatar: 'S', text: 'Need next episode NOW. The cliffhanger 😱', likes: 654, time: '6h', isLiked: false },
  { id: '6', user: 'ceo_romancer', avatar: 'C', text: 'This drama always delivers. 10/10 episode', likes: 432, time: '7h', isLiked: true },
  { id: '7', user: 'late_night_drama', avatar: 'L', text: 'Watched this 3 times already lol no regrets', likes: 321, time: '8h', isLiked: false },
  { id: '8', user: 'swipe_up_fan', avatar: 'W', text: 'The OST hits different at this part 🎵', likes: 210, time: '9h', isLiked: false },
];

const REACTIONS = ['❤️', '😂', '😮', '😢', '😡', '🔥', '💯', '👑'];
const SORT_OPTIONS = ['Top', 'New', 'Most Liked'];

interface CommentsSheetProps {
  visible: boolean;
  total: number;
  onClose: () => void;
}

export default function CommentsSheet({ visible, total, onClose }: CommentsSheetProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const translateY = useSharedValue(SHEET_H);
  const opacity = useSharedValue(0);
  const [sortBy, setSortBy] = useState('Top');
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState(MOCK_COMMENTS);
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    if (visible) {
      opacity.value = withTiming(1, { duration: 200 });
      translateY.value = withSpring(0, { damping: 20, stiffness: 180 });
    } else {
      opacity.value = withTiming(0, { duration: 200 });
      translateY.value = withSpring(SHEET_H, { damping: 20, stiffness: 180 });
    }
  }, [visible]);

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));
  const backdropStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    pointerEvents: opacity.value > 0 ? 'auto' : 'none',
  }));

  const handleLikeComment = (id: string) => {
    setComments((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, isLiked: !c.isLiked, likes: c.isLiked ? c.likes - 1 : c.likes + 1 }
          : c,
      ),
    );
  };

  const formatCount = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(n));

  const bottomPad = Platform.OS === 'web' ? 34 + insets.bottom : insets.bottom;

  return (
    <>
      <Animated.View style={[styles.backdrop, backdropStyle]} pointerEvents="box-none">
        <Pressable onPress={onClose} style={StyleSheet.absoluteFill} />
      </Animated.View>
      <Animated.View
        style={[
          styles.sheet,
          { backgroundColor: colors.card, height: SHEET_H },
          sheetStyle,
        ]}
      >
        <View style={[styles.handle, { backgroundColor: colors.border }]} />
        <View style={[styles.sheetHeader, { borderBottomColor: colors.border }]}>
          <Text style={[styles.sheetTitle, { color: colors.foreground }]}>
            {formatCount(total)} Comments
          </Text>
          <TouchableOpacity onPress={onClose} hitSlop={10}>
            <Feather name="x" size={20} color={colors.mutedForeground} />
          </TouchableOpacity>
        </View>
        <View style={styles.sortRow}>
          {SORT_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt}
              onPress={() => setSortBy(opt)}
              style={[
                styles.sortChip,
                {
                  backgroundColor: sortBy === opt ? colors.primary : colors.background,
                  borderColor: sortBy === opt ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.sortChipText,
                  { color: sortBy === opt ? '#fff' : colors.mutedForeground },
                ]}
              >
                {opt}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.reactionsRow}>
          {REACTIONS.map((r) => (
            <TouchableOpacity key={r} style={styles.reactionBtn}>
              <Text style={styles.reactionEmoji}>{r}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <FlatList
          data={comments}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          style={{ flex: 1 }}
          contentContainerStyle={styles.commentsList}
          renderItem={({ item }) => (
            <View style={styles.commentRow}>
              <View style={[styles.commentAvatar, { backgroundColor: colors.primary + '33' }]}>
                <Text style={[styles.commentAvatarText, { color: colors.primary }]}>
                  {item.avatar}
                </Text>
              </View>
              <View style={styles.commentContent}>
                <View style={styles.commentUserRow}>
                  <Text style={[styles.commentUser, { color: colors.foreground }]}>
                    {item.user}
                  </Text>
                  <Text style={[styles.commentTime, { color: colors.mutedForeground }]}>
                    {item.time}
                  </Text>
                </View>
                <Text style={[styles.commentText, { color: colors.secondaryForeground }]}>
                  {item.text}
                </Text>
                <TouchableOpacity style={styles.replyBtn}>
                  <Text style={[styles.replyText, { color: colors.mutedForeground }]}>Reply</Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity onPress={() => handleLikeComment(item.id)} style={styles.commentLike}>
                <Ionicons
                  name={item.isLiked ? 'heart' : 'heart-outline'}
                  size={14}
                  color={item.isLiked ? colors.primary : colors.mutedForeground}
                />
                <Text style={[styles.commentLikeCount, { color: colors.mutedForeground }]}>
                  {formatCount(item.likes)}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        />
        <View
          style={[
            styles.inputRow,
            {
              borderTopColor: colors.border,
              paddingBottom: bottomPad + 4,
              backgroundColor: colors.card,
            },
          ]}
        >
          <View style={[styles.inputWrap, { backgroundColor: colors.background, borderColor: colors.border }]}>
            <TextInput
              ref={inputRef}
              value={commentText}
              onChangeText={setCommentText}
              placeholder="Add a comment..."
              placeholderTextColor={colors.mutedForeground}
              style={[styles.commentInput, { color: colors.foreground }]}
              multiline
              maxLength={300}
            />
          </View>
          <TouchableOpacity
            onPress={() => {
              if (commentText.trim()) {
                setComments((prev) => [
                  {
                    id: Date.now().toString(),
                    user: 'you',
                    avatar: 'Y',
                    text: commentText.trim(),
                    likes: 0,
                    time: 'now',
                    isLiked: false,
                  },
                  ...prev,
                ]);
                setCommentText('');
                Keyboard.dismiss();
              }
            }}
            style={[
              styles.sendBtn,
              { backgroundColor: commentText.trim() ? colors.primary : colors.border },
            ]}
          >
            <Ionicons name="send" size={16} color="#fff" />
          </TouchableOpacity>
        </View>
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.6)',
    zIndex: 100,
  },
  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    zIndex: 101,
    overflow: 'hidden',
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 6,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  sheetTitle: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
  sortRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
  },
  sortChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  sortChipText: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
  },
  reactionsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingBottom: 8,
    gap: 6,
  },
  reactionBtn: {
    padding: 4,
  },
  reactionEmoji: {
    fontSize: 22,
  },
  commentsList: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 16,
  },
  commentRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  commentAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  commentAvatarText: {
    fontSize: 13,
    fontFamily: 'Inter_700Bold',
  },
  commentContent: {
    flex: 1,
    gap: 3,
  },
  commentUserRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  commentUser: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  commentTime: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
  },
  commentText: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    lineHeight: 18,
  },
  replyBtn: { marginTop: 2 },
  replyText: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
  },
  commentLike: {
    alignItems: 'center',
    gap: 2,
    paddingTop: 2,
  },
  commentLikeCount: {
    fontSize: 10,
    fontFamily: 'Inter_400Regular',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 12,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 8,
  },
  inputWrap: {
    flex: 1,
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  commentInput: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    maxHeight: 80,
  },
  sendBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
