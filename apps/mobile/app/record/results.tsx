import { useEffect, useState } from 'react';
import { StyleSheet, View, Text, Pressable, ScrollView, ActivityIndicator, Share } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

import Colors from '@/constants/Colors';
import { spacing, radius, fontSize, shadows, gradients } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';
import { supabase } from '@/lib/supabase';

interface PerformanceResult {
  id: string;
  exercise_id: string;
  value: number;
  ai_score: number;
  ai_feedback: string;
  points_earned: number;
  status: string;
  exercises?: { name: string; category: string };
}

const CRITERIA_LABELS: Record<string, string> = {
  range_of_motion: 'Amplitude',
  body_control: 'Contrôle',
  smoothness: 'Fluidité',
  form: 'Forme',
  finish: 'Finition',
};

function getScoreColor(score: number): string {
  if (score >= 8) return '#10B981';
  if (score >= 6) return '#F59E0B';
  if (score >= 4) return '#FF6B35';
  return '#EF4444';
}

function getScoreLabel(score: number): string {
  if (score >= 9) return 'Exceptionnel !';
  if (score >= 8) return 'Excellent !';
  if (score >= 7) return 'Très bien !';
  if (score >= 6) return 'Bien';
  if (score >= 5) return 'Correct';
  if (score >= 4) return 'À améliorer';
  return 'Continue à progresser';
}

export default function ResultsScreen() {
  const params = useLocalSearchParams<{
    performanceId: string;
    score?: string;
    feedback?: string;
    criteria?: string;
    points_earned?: string;
    reps_or_seconds?: string;
  }>();
  const { performanceId } = params;
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();

  const [result, setResult] = useState<PerformanceResult | null>(null);
  const [criteria, setCriteria] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadResult();
  }, []);

  const loadResult = async () => {
    if (!performanceId) return;

    // Use params passed directly from the analysis if available
    if (params.score) {
      const parsedCriteria = params.criteria ? JSON.parse(params.criteria) : {};
      setCriteria(parsedCriteria);

      // Also load exercise info from DB
      const { data } = await supabase
        .from('performances')
        .select('*, exercises(name, category)')
        .eq('id', performanceId)
        .single();

      setResult({
        id: performanceId,
        exercise_id: data?.exercise_id ?? '',
        value: Number(params.reps_or_seconds) || 0,
        ai_score: Number(params.score) || 0,
        ai_feedback: JSON.stringify({ feedback: params.feedback, criteria: parsedCriteria }),
        points_earned: Number(params.points_earned) || 0,
        status: Number(params.score) >= 4 ? 'validated' : 'rejected',
        exercises: data?.exercises,
      } as any);
      setLoading(false);
      return;
    }

    // Fallback: load everything from DB
    const { data, error } = await supabase
      .from('performances')
      .select('*, exercises(name, category)')
      .eq('id', performanceId)
      .single();

    if (data) {
      setResult(data as any);
      try {
        const feedback = data.ai_feedback;
        if (feedback) {
          const parsed = JSON.parse(feedback);
          if (parsed.criteria) setCriteria(parsed.criteria);
        }
      } catch {}
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.tint} />
      </View>
    );
  }

  const score = result?.ai_score ?? 0;
  const scoreColor = getScoreColor(score);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      {/* Score Header */}
      <LinearGradient
        colors={isDark ? ['#1A1A2E', '#0F0F1A'] : [scoreColor, scoreColor + 'CC']}
        style={[styles.header, { paddingTop: insets.top + 16 }]}
      >
        <Pressable style={styles.closeButton} onPress={() => router.replace('/(tabs)/validate')}>
          <Ionicons name="close" size={24} color="rgba(255,255,255,0.8)" />
        </Pressable>

        <Text style={styles.headerLabel}>Score de forme</Text>

        {/* Big score circle */}
        <View style={styles.scoreCircle}>
          <View style={[styles.scoreCircleInner, { borderColor: isDark ? scoreColor : 'rgba(255,255,255,0.3)' }]}>
            <Text style={styles.scoreValue}>{score.toFixed(1)}</Text>
            <Text style={styles.scoreMax}>/10</Text>
          </View>
        </View>

        <Text style={styles.scoreLabel}>{getScoreLabel(score)}</Text>

        <View style={styles.exercisePill}>
          <Text style={styles.exercisePillText}>
            {(result as any)?.exercises?.name || result?.exercise_id}
          </Text>
        </View>

        {result?.points_earned ? (
          <View style={styles.pointsBadge}>
            <Ionicons name="star" size={16} color="#FFF" />
            <Text style={styles.pointsText}>+{result.points_earned} points</Text>
          </View>
        ) : null}
      </LinearGradient>

      {/* Criteria Breakdown */}
      {Object.keys(criteria).length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Détail des critères</Text>
          {Object.entries(criteria).map(([key, value]) => (
            <View key={key} style={[styles.criteriaRow, { backgroundColor: colors.card }, shadows.sm]}>
              <Text style={[styles.criteriaLabel, { color: colors.text }]}>
                {CRITERIA_LABELS[key] || key}
              </Text>
              <View style={styles.criteriaRight}>
                <View style={[styles.criteriaBarBg, { backgroundColor: colors.borderLight }]}>
                  <View
                    style={[
                      styles.criteriaBarFill,
                      {
                        backgroundColor: getScoreColor(value),
                        width: `${(value / 10) * 100}%`,
                      },
                    ]}
                  />
                </View>
                <Text style={[styles.criteriaValue, { color: getScoreColor(value) }]}>
                  {value}
                </Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* AI Feedback */}
      {result?.ai_feedback && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Feedback IA</Text>
          <View style={[styles.feedbackCard, { backgroundColor: colors.card }, shadows.sm]}>
            <Ionicons name="sparkles" size={20} color={colors.tint} />
            <Text style={[styles.feedbackText, { color: colors.text }]}>
              {extractFeedbackText(result.ai_feedback)}
            </Text>
          </View>
        </View>
      )}

      {/* Actions */}
      <View style={styles.section}>
        {/* Share */}
        <Pressable
          style={[styles.shareButton, { backgroundColor: colors.card }]}
          onPress={() => {
            const exerciseName = (result as any)?.exercises?.name || result?.exercise_id;
            Share.share({
              message: `J'ai obtenu ${score.toFixed(1)}/10 sur ${exerciseName} sur QualiSthenics ! ${result?.points_earned ? `+${result.points_earned} points` : ''} 💪🔥`,
            });
          }}
        >
          <Ionicons name="share-outline" size={20} color={colors.tint} />
          <Text style={[styles.shareText, { color: colors.tint }]}>Partager mon résultat</Text>
        </Pressable>

        <Pressable onPress={() => router.replace('/(tabs)/validate')}>
          <LinearGradient
            colors={gradients.orange}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.mainButton}
          >
            <Ionicons name="videocam" size={20} color="#FFF" />
            <Text style={styles.mainButtonText}>Nouvelle validation</Text>
          </LinearGradient>
        </Pressable>

        <Pressable
          style={[styles.secondaryButton, { borderColor: colors.border }]}
          onPress={() => router.replace('/(tabs)/profile')}
        >
          <Text style={[styles.secondaryButtonText, { color: colors.text }]}>Voir mon profil</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

function extractFeedbackText(feedback: string): string {
  // If feedback contains JSON, extract just the text part
  try {
    const parsed = JSON.parse(feedback);
    return parsed.feedback || feedback;
  } catch {
    // Remove any JSON blocks from the text
    return feedback.replace(/\{[\s\S]*\}/g, '').trim() || feedback;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    paddingBottom: spacing['3xl'],
    borderBottomLeftRadius: radius['2xl'],
    borderBottomRightRadius: radius['2xl'],
    gap: spacing.md,
  },
  closeButton: {
    position: 'absolute',
    top: 56,
    right: spacing.xl,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  headerLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: fontSize.sm,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  scoreCircle: {
    marginVertical: spacing.md,
  },
  scoreCircleInner: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.15)',
  },
  scoreValue: {
    color: '#FFF',
    fontSize: 42,
    fontWeight: '800',
  },
  scoreMax: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: fontSize.lg,
    fontWeight: '500',
    marginTop: -4,
  },
  scoreLabel: {
    color: '#FFF',
    fontSize: fontSize.xl,
    fontWeight: '700',
  },
  exercisePill: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
  },
  exercisePillText: {
    color: '#FFF',
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
  pointsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    gap: spacing.sm,
  },
  pointsText: {
    color: '#FFF',
    fontSize: fontSize.md,
    fontWeight: '700',
  },
  section: {
    paddingHorizontal: spacing.xl,
    marginTop: spacing['2xl'],
  },
  sectionTitle: {
    fontSize: fontSize.xl,
    fontWeight: '700',
    marginBottom: spacing.md,
    letterSpacing: -0.3,
  },
  criteriaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.sm,
  },
  criteriaLabel: {
    fontSize: fontSize.md,
    fontWeight: '600',
    width: 100,
  },
  criteriaRight: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  criteriaBarBg: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  criteriaBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  criteriaValue: {
    fontSize: fontSize.md,
    fontWeight: '700',
    width: 28,
    textAlign: 'right',
  },
  feedbackCard: {
    borderRadius: radius.lg,
    padding: spacing.xl,
    flexDirection: 'row',
    gap: spacing.md,
  },
  feedbackText: {
    flex: 1,
    fontSize: fontSize.md,
    lineHeight: 24,
  },
  shareButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 50, borderRadius: radius.lg, gap: spacing.sm, marginBottom: spacing.sm },
  shareText: { fontSize: fontSize.md, fontWeight: '600' },
  mainButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 56,
    borderRadius: radius.lg,
    gap: spacing.sm,
  },
  mainButtonText: {
    color: '#FFF',
    fontSize: fontSize.lg,
    fontWeight: '700',
  },
  secondaryButton: {
    height: 56,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    marginTop: spacing.md,
  },
  secondaryButtonText: {
    fontSize: fontSize.md,
    fontWeight: '600',
  },
});
