import { useState, useCallback, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Pressable,
  Text,
  Image,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WebView } from 'react-native-webview';

import { radius, spacing, fontSize } from '@/constants/Theme';

function extractYouTubeId(url: string): string | null {
  const match = url.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/,
  );
  return match ? match[1] : null;
}

interface YouTubePlayerProps {
  url: string;
  /** Whether this player is the currently active one (controlled by parent). */
  isActive?: boolean;
  /** Called when the user taps play — parent should set this player as active. */
  onPlay?: () => void;
}

export function YouTubePlayer({ url, isActive, onPlay }: YouTubePlayerProps) {
  const videoId = extractYouTubeId(url);
  const [webviewReady, setWebviewReady] = useState(false);

  // If parent doesn't control activation, fall back to local state
  const [localActive, setLocalActive] = useState(false);
  const playing = isActive ?? localActive;

  const handlePlay = useCallback(() => {
    if (onPlay) {
      onPlay();
    } else {
      setLocalActive(true);
    }
    setWebviewReady(false);
  }, [onPlay]);

  const handleLoadEnd = useCallback(() => {
    setWebviewReady(true);
  }, []);

  const embedHtml = useMemo(() => {
    if (!videoId) return '';
    return `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body { width: 100%; height: 100%; overflow: hidden; background: #000; }
    iframe { position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: none; }
  </style>
</head>
<body>
  <iframe
    src="https://www.youtube.com/embed/${videoId}?autoplay=1&playsinline=1&rel=0&modestbranding=1&origin=https://qualisthenics.app"
    allow="autoplay; fullscreen; encrypted-media"
    allowfullscreen
    frameborder="0"
  ></iframe>
</body>
</html>`;
  }, [videoId]);

  if (!videoId) return null;

  const thumbnailUrl = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;

  return (
    <View style={styles.container}>
      {!playing ? (
        <Pressable style={styles.thumbnailWrapper} onPress={handlePlay}>
          <Image source={{ uri: thumbnailUrl }} style={styles.thumbnailImage} />
          <View style={styles.playOverlay}>
            <View style={styles.playButton}>
              <Ionicons name="play" size={28} color="#FFF" />
            </View>
          </View>
          <View style={styles.youtubeWatermark}>
            <Ionicons name="logo-youtube" size={14} color="#FF0000" />
          </View>
        </Pressable>
      ) : (
        <View style={styles.playerWrapper}>
          {!webviewReady && (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator size="large" color="#FF6B35" />
            </View>
          )}
          <WebView
            source={{
              html: embedHtml,
              baseUrl: 'https://qualisthenics.app',
            }}
            style={[styles.webview, !webviewReady && styles.webviewHidden]}
            onLoadEnd={handleLoadEnd}
            allowsFullscreenVideo
            allowsInlineMediaPlayback
            mediaPlaybackRequiresUserAction={false}
            javaScriptEnabled
            domStorageEnabled
            scrollEnabled={false}
            bounces={false}
            overScrollMode="never"
          />
        </View>
      )}

      {/* Bottom bar */}
      <View style={styles.bottomBar}>
        <Pressable
          style={styles.openYouTube}
          onPress={() => Linking.openURL(url)}
        >
          <Ionicons name="logo-youtube" size={14} color="#FF0000" />
          <Text style={styles.openYouTubeText}>Ouvrir dans YouTube</Text>
        </Pressable>
        {playing && (
          <View style={styles.fullscreenHint}>
            <Ionicons name="expand-outline" size={13} color="#9CA3AF" />
            <Text style={styles.fullscreenHintText}>
              Plein écran via le player
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  thumbnailWrapper: {
    width: '100%',
    aspectRatio: 16 / 9,
    position: 'relative',
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#1A1A2E',
  },
  playOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  playButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255,107,53,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 4,
  },
  youtubeWatermark: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 4,
  },
  playerWrapper: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#000',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#000',
    zIndex: 1,
  },
  webview: {
    flex: 1,
    backgroundColor: '#000',
  },
  webviewHidden: {
    opacity: 0,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  openYouTube: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
  },
  openYouTubeText: {
    color: '#9CA3AF',
    fontSize: fontSize.xs,
    fontWeight: '500',
  },
  fullscreenHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  fullscreenHintText: {
    color: '#6B7280',
    fontSize: fontSize.xs - 1,
  },
});
