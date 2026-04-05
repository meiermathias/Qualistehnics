import { useState } from 'react';
import { StyleSheet, View, Text, Pressable, ActivityIndicator } from 'react-native';
import { Video, ResizeMode } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

import Colors from '@/constants/Colors';
import { spacing, radius, fontSize, gradients } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';
import { EXERCISES } from '@/constants/Exercises';
import { uploadPerformance } from '@/lib/upload';
import { analyzePerformance } from '@/lib/analysis';
import { useAuth } from '@/components/AuthProvider';

export default function ReviewScreen() {
  const { videoUri, exerciseId } = useLocalSearchParams<{ videoUri: string; exerciseId: string }>();
  const exercise = EXERCISES.find(e => e.id === exerciseId);
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [loadingText, setLoadingText] = useState('');

  const handleSubmit = async () => {
    if (!videoUri || !exerciseId || !user) return;

    setLoading(true);
    setError('');

    try {
      // Step 1: Upload
      setLoadingText('Upload de la vidéo...');
      const { performanceId, videoUrl } = await uploadPerformance(
        videoUri,
        user.id,
        exerciseId,
      );

      // Step 2: Analyze
      setLoadingText('Analyse IA en cours...');
      const result = await analyzePerformance(performanceId);

      // Step 3: Navigate to results
      router.replace({
        pathname: '/record/results',
        params: {
          performanceId,
          score: String(result.score),
          feedback: result.feedback,
          criteria: JSON.stringify(result.criteria),
          points_earned: String(result.points_earned),
          reps_or_seconds: String(result.reps_or_seconds),
        },
      });
    } catch (err: any) {
      console.error('Submit error:', err);
      setError(err.message || 'Une erreur est survenue');
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: '#000' }]}>
      {/* Video preview */}
      <Video
        source={{ uri: videoUri || '' }}
        style={styles.video}
        resizeMode={ResizeMode.COVER}
        shouldPlay
        isLooping
        isMuted={false}
      />

      {/* Overlay */}
      <View style={[styles.overlay, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 20 }]}>
        {/* Top bar */}
        <View style={styles.topBar}>
          <Pressable style={styles.topButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </Pressable>
          <Text style={styles.topTitle}>Prévisualisation</Text>
          <View style={{ width: 44 }} />
        </View>

        {/* Center - loading state */}
        {loading && (
          <View style={styles.loadingOverlay}>
            <View style={styles.loadingCard}>
              <ActivityIndicator size="large" color="#FF6B35" />
              <Text style={styles.loadingText}>{loadingText}</Text>
              <Text style={styles.loadingSubtext}>Ça peut prendre quelques secondes...</Text>
            </View>
          </View>
        )}

        {/* Bottom actions */}
        {!loading && (
          <View style={styles.bottomActions}>
            {/* Exercise info */}
            <View style={styles.exerciseCard}>
              <Text style={styles.exerciseName}>{exercise?.name || 'Exercice'}</Text>
              <Text style={styles.exerciseCategory}>{exercise?.category}</Text>
            </View>

            {error ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={16} color="#EF4444" />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <View style={styles.buttonsRow}>
              <Pressable
                style={styles.retakeButton}
                onPress={() => router.back()}
              >
                <Ionicons name="refresh" size={20} color="#FFF" />
                <Text style={styles.retakeText}>Refaire</Text>
              </Pressable>

              <Pressable style={styles.submitButton} onPress={handleSubmit}>
                <LinearGradient
                  colors={gradients.orange}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.submitGradient}
                >
                  <Ionicons name="cloud-upload" size={20} color="#FFF" />
                  <Text style={styles.submitText}>Analyser ma perf</Text>
                </LinearGradient>
              </Pressable>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  video: {
    ...StyleSheet.absoluteFillObject,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  topButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topTitle: {
    color: '#FFF',
    fontSize: fontSize.lg,
    fontWeight: '700',
  },
  loadingOverlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingCard: {
    backgroundColor: 'rgba(0,0,0,0.8)',
    borderRadius: radius.xl,
    padding: spacing['3xl'],
    alignItems: 'center',
    gap: spacing.md,
    minWidth: 240,
  },
  loadingText: {
    color: '#FFF',
    fontSize: fontSize.lg,
    fontWeight: '600',
  },
  loadingSubtext: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: fontSize.sm,
  },
  bottomActions: {
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  exerciseCard: {
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  exerciseName: {
    color: '#FFF',
    fontSize: fontSize.xl,
    fontWeight: '700',
  },
  exerciseCategory: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: fontSize.sm,
    marginTop: spacing.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239,68,68,0.2)',
    padding: spacing.md,
    borderRadius: radius.md,
    gap: spacing.sm,
  },
  errorText: {
    color: '#F87171',
    fontSize: fontSize.sm,
    flex: 1,
  },
  buttonsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  retakeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: radius.lg,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
    gap: spacing.sm,
  },
  retakeText: {
    color: '#FFF',
    fontSize: fontSize.md,
    fontWeight: '600',
  },
  submitButton: {
    flex: 1,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  submitGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.lg,
    gap: spacing.sm,
  },
  submitText: {
    color: '#FFF',
    fontSize: fontSize.md,
    fontWeight: '700',
  },
});
