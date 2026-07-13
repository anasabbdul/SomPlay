import { Feather } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface VideoErrorOverlayProps {
  onRetry: () => void;
  message?: string;
}

export default function VideoErrorOverlay({
  onRetry,
  message = 'Playback failed. Check your connection and try again.',
}: VideoErrorOverlayProps) {
  return (
    <View style={styles.wrap}>
      <Feather name="alert-circle" size={28} color="#fff" />
      <Text style={styles.title}>Couldn't play video</Text>
      <Text style={styles.desc}>{message}</Text>
      <TouchableOpacity onPress={onRetry} style={styles.btn} activeOpacity={0.85}>
        <Feather name="refresh-cw" size={14} color="#000" />
        <Text style={styles.btnText}>Retry</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.72)',
    gap: 8,
    paddingHorizontal: 28,
    zIndex: 20,
  },
  title: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    marginTop: 4,
  },
  desc: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    lineHeight: 18,
  },
  btn: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  btnText: {
    color: '#000',
    fontSize: 13,
    fontFamily: 'Inter_700Bold',
  },
});
