import { useState, useEffect } from 'react';
import { StyleSheet, View, Text, ScrollView, Pressable, ActivityIndicator } from 'react-native';
import { YouTubePlayer } from '@/components/YouTubePlayer';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

import Colors from '@/constants/Colors';
import { spacing, radius, fontSize, shadows, gradients } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';
import { useAuth } from '@/components/AuthProvider';
import { supabase } from '@/lib/supabase';

const CATEGORY_COLORS: Record<string, string> = {
  'Sets & Reps': '#3B82F6',
  'Dynamique': '#F59E0B',
  'Statique': '#8B5CF6',
};

const DIFFICULTY_COLORS: Record<string, string> = {
  'Débutant': '#10B981',
  'Intermédiaire': '#3B82F6',
  'Avancé': '#F59E0B',
  'Expert': '#EF4444',
  'Elite': '#8B5CF6',
};

interface ExerciseDetail {
  id: string;
  name: string;
  category: string;
  difficulty: string;
  description: string;
  icon: string;
  is_premium: boolean;
}

interface PointTier {
  threshold: number;
  points_awarded: number;
  label: string;
}

interface BestPerf {
  value: number;
  ai_score: number;
  points_earned: number;
  created_at: string;
}

export default function ExerciseDetailScreen() {
  const { exerciseId } = useLocalSearchParams<{ exerciseId: string }>();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const [exercise, setExercise] = useState<ExerciseDetail | null>(null);
  const [tiers, setTiers] = useState<PointTier[]>([]);
  const [tutorials, setTutorials] = useState<any[]>([]);
  const [bestPerf, setBestPerf] = useState<BestPerf | null>(null);
  const [perfCount, setPerfCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [activeVideoUrl, setActiveVideoUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!exerciseId) return;
    (async () => {
      const [exRes, tierRes, tutoRes, perfRes, countRes] = await Promise.all([
        supabase.from('exercises').select('*').eq('id', exerciseId).single(),
        supabase.from('point_tiers').select('*').eq('exercise_id', exerciseId).order('threshold'),
        supabase.from('tutorials').select('*').eq('exercise_id', exerciseId).order('sort_order'),
        user ? supabase.from('performances').select('value, ai_score, points_earned, created_at').eq('user_id', user.id).eq('exercise_id', exerciseId).eq('status', 'validated').order('value', { ascending: false }).limit(1) : Promise.resolve({ data: null }),
        user ? supabase.from('performances').select('*', { count: 'exact', head: true }).eq('user_id', user.id).eq('exercise_id', exerciseId).eq('status', 'validated') : Promise.resolve({ count: 0 }),
      ]);

      if (exRes.data) setExercise(exRes.data as ExerciseDetail);
      if (tierRes.data) setTiers(tierRes.data as PointTier[]);
      if (tutoRes.data) setTutorials(tutoRes.data);
      if (perfRes.data && perfRes.data.length > 0) setBestPerf(perfRes.data[0] as BestPerf);
      setPerfCount((countRes as any).count ?? 0);
      setLoading(false);
    })();
  }, [exerciseId, user]);

  if (loading || !exercise) {
    return (
      <View style={[styles.container, styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.tint} />
      </View>
    );
  }

  const catColor = CATEGORY_COLORS[exercise.category] || colors.tint;
  const diffColor = DIFFICULTY_COLORS[exercise.difficulty] || colors.tint;
  const unit = exercise.category === 'Sets & Reps' ? 'reps' : 'secondes';

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <LinearGradient
        colors={isDark ? ['#1A1A2E', '#0F0F1A'] : [catColor, catColor + 'CC']}
        style={[styles.header, { paddingTop: insets.top + 8 }]}
      >
        <View style={styles.headerRow}>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </Pressable>
          <View style={{ width: 40 }} />
        </View>
        <Text style={styles.exerciseIcon}>{exercise.icon}</Text>
        <Text style={styles.exerciseName}>{exercise.name}</Text>
        <View style={styles.badges}>
          <View style={[styles.badge, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
            <Text style={styles.badgeText}>{exercise.category}</Text>
          </View>
          <View style={[styles.badge, { backgroundColor: diffColor + '40' }]}>
            <Text style={styles.badgeText}>{exercise.difficulty}</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        {/* Description */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Description</Text>
          <Text style={[styles.description, { color: colors.textSecondary }]}>{exercise.description}</Text>
        </View>

        {/* Tutorials */}
        {tutorials.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Tutoriels vidéo</Text>
            {tutorials.map((tuto: any) => (
              <View key={tuto.id} style={{ marginBottom: spacing.md }}>
                <YouTubePlayer
                  url={tuto.video_url}
                  isActive={activeVideoUrl === tuto.video_url}
                  onPlay={() => setActiveVideoUrl(tuto.video_url)}
                />
                <View style={[styles.tutoMeta, { backgroundColor: colors.card }, shadows.sm]}>
                  <Text style={[styles.tutoTitle, { color: colors.text }]}>{tuto.title}</Text>
                  {tuto.tips && tuto.tips.length > 0 && (
                    <View style={styles.tutoTips}>
                      {tuto.tips.map((tip: string, i: number) => (
                        <Text key={i} style={[styles.tutoTip, { color: colors.textSecondary }]}>
                          💡 {tip}
                        </Text>
                      ))}
                    </View>
                  )}
                  {tuto.is_premium && (
                    <View style={[styles.tutoProBadge, { backgroundColor: colors.premiumLight }]}>
                      <Ionicons name="diamond" size={10} color={colors.premium} />
                      <Text style={[styles.tutoProText, { color: colors.premium }]}>PRO</Text>
                    </View>
                  )}
                </View>
              </View>
            ))}
          </View>
        )}

        {/* My best */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Ma meilleure performance</Text>
          {bestPerf ? (
            <View style={[styles.bestCard, { backgroundColor: colors.card }, shadows.sm]}>
              <View style={styles.bestRow}>
                <View>
                  <Text style={[styles.bestValue, { color: catColor }]}>{bestPerf.value} {unit}</Text>
                  <Text style={[styles.bestSub, { color: colors.textSecondary }]}>Score IA: {bestPerf.ai_score}/10</Text>
                </View>
                <View style={styles.bestRight}>
                  <Text style={[styles.bestPoints, { color: '#10B981' }]}>+{bestPerf.points_earned} pts</Text>
                  <Text style={[styles.bestSub, { color: colors.textSecondary }]}>{perfCount} essais</Text>
                </View>
              </View>
            </View>
          ) : (
            <View style={[styles.emptyBest, { backgroundColor: colors.card }, shadows.sm]}>
              <Ionicons name="fitness-outline" size={24} color={colors.textSecondary} />
              <Text style={[styles.emptyBestText, { color: colors.textSecondary }]}>Aucune performance encore</Text>
            </View>
          )}
        </View>

        {/* Point tiers */}
        {tiers.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Paliers de points</Text>
            {tiers.map((tier, i) => {
              const achieved = bestPerf && bestPerf.value >= tier.threshold;
              return (
                <View key={i} style={[styles.tierRow, { backgroundColor: colors.card }, shadows.sm, achieved && { borderLeftColor: '#10B981', borderLeftWidth: 3 }]}>
                  <View style={[styles.tierIcon, { backgroundColor: achieved ? '#10B981' + '15' : colors.borderLight }]}>
                    <Ionicons name={achieved ? 'checkmark-circle' : 'ellipse-outline'} size={18} color={achieved ? '#10B981' : colors.textSecondary} />
                  </View>
                  <View style={styles.tierInfo}>
                    <Text style={[styles.tierLabel, { color: colors.text }]}>{tier.label}</Text>
                    <Text style={[styles.tierThreshold, { color: colors.textSecondary }]}>{tier.threshold} {unit}</Text>
                  </View>
                  <Text style={[styles.tierPoints, { color: achieved ? '#10B981' : catColor }]}>+{tier.points_awarded} pts</Text>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Bottom CTA */}
      <View style={[styles.bottomCta, { paddingBottom: insets.bottom + 12, backgroundColor: colors.background }]}>
        <Pressable onPress={() => router.push(`/record/${exercise.id}`)} style={{ flex: 1 }}>
          <LinearGradient colors={[catColor, catColor + 'CC']} style={styles.ctaButton}>
            <Ionicons name="videocam" size={20} color="#FFF" />
            <Text style={styles.ctaText}>Valider ma performance</Text>
          </LinearGradient>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { alignItems: 'center', justifyContent: 'center' },
  header: { alignItems: 'center', paddingBottom: spacing['2xl'], borderBottomLeftRadius: radius['2xl'], borderBottomRightRadius: radius['2xl'] },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', paddingHorizontal: spacing.lg, marginBottom: spacing.md },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },
  exerciseIcon: { fontSize: 48, marginBottom: spacing.sm },
  exerciseName: { color: '#FFF', fontSize: fontSize['2xl'], fontWeight: '800' },
  badges: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  badge: { paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: radius.full },
  badgeText: { color: '#FFF', fontSize: fontSize.xs, fontWeight: '600' },
  section: { paddingHorizontal: spacing.xl, marginTop: spacing['2xl'] },
  sectionTitle: { fontSize: fontSize.xl, fontWeight: '700', marginBottom: spacing.md },
  description: { fontSize: fontSize.md, lineHeight: 24 },
  tutoMeta: { borderRadius: radius.lg, padding: spacing.lg, marginTop: -spacing.sm },
  tutoTitle: { fontSize: fontSize.md, fontWeight: '600', lineHeight: 20 },
  tutoTips: { marginTop: spacing.sm, gap: spacing.xs },
  tutoTip: { fontSize: fontSize.xs, lineHeight: 18 },
  tutoProBadge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', paddingHorizontal: 6, paddingVertical: 2, borderRadius: radius.sm, gap: 3, marginTop: spacing.sm },
  tutoProText: { fontSize: 9, fontWeight: '800', letterSpacing: 0.5 },
  bestCard: { borderRadius: radius.lg, padding: spacing.lg },
  bestRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  bestValue: { fontSize: fontSize['2xl'], fontWeight: '800' },
  bestSub: { fontSize: fontSize.xs, marginTop: 2 },
  bestRight: { alignItems: 'flex-end' },
  bestPoints: { fontSize: fontSize.lg, fontWeight: '700' },
  emptyBest: { borderRadius: radius.lg, padding: spacing.xl, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  emptyBestText: { fontSize: fontSize.md },
  tierRow: { flexDirection: 'row', alignItems: 'center', borderRadius: radius.lg, padding: spacing.md, marginBottom: spacing.sm, gap: spacing.md },
  tierIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  tierInfo: { flex: 1 },
  tierLabel: { fontSize: fontSize.md, fontWeight: '600' },
  tierThreshold: { fontSize: fontSize.xs, marginTop: 1 },
  tierPoints: { fontSize: fontSize.md, fontWeight: '700' },
  bottomCta: { paddingHorizontal: spacing.xl, paddingTop: spacing.md },
  ctaButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 56, borderRadius: radius.lg, gap: spacing.sm },
  ctaText: { color: '#FFF', fontSize: fontSize.lg, fontWeight: '700' },
});
