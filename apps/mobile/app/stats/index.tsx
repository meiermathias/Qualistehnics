import { useState, useEffect, useCallback } from 'react';
import { StyleSheet, View, Text, ScrollView, Pressable, ActivityIndicator, RefreshControl } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import Colors from '@/constants/Colors';
import { spacing, radius, fontSize, shadows, gradients } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';
import { useAuth } from '@/components/AuthProvider';
import { supabase } from '@/lib/supabase';

interface Performance {
  id: string;
  exercise_id: string;
  value: number;
  ai_score: number | null;
  points_earned: number;
  status: string;
  created_at: string;
  exercises: { name: string; category: string };
}

interface ExerciseStat {
  name: string;
  count: number;
  avgScore: number;
}

interface DayActivity {
  label: string;
  count: number;
}

const CATEGORIES = [
  { key: 'Sets & Reps', icon: 'repeat', color: '#3B82F6' },
  { key: 'Dynamique', icon: 'flash', color: '#F59E0B' },
  { key: 'Statique', icon: 'time', color: '#8B5CF6' },
];

export default function StatsScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [perfs, setPerfs] = useState<Performance[]>([]);

  const fetchData = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('performances')
      .select('*, exercises(name, category)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (data) setPerfs(data as Performance[]);
    setLoading(false);
    setRefreshing(false);
  }, [user]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
  };

  // Summary calculations
  const totalPerfs = perfs.length;
  const scoredPerfs = perfs.filter(p => p.ai_score !== null);
  const avgScore = scoredPerfs.length > 0
    ? (scoredPerfs.reduce((sum, p) => sum + (p.ai_score ?? 0), 0) / scoredPerfs.length).toFixed(1)
    : '-';
  const bestScore = scoredPerfs.length > 0
    ? Math.max(...scoredPerfs.map(p => p.ai_score ?? 0))
    : 0;
  const totalPoints = perfs.reduce((sum, p) => sum + p.points_earned, 0);

  // Category breakdown
  const categoryPoints: Record<string, number> = {};
  CATEGORIES.forEach(c => { categoryPoints[c.key] = 0; });
  perfs.forEach(p => {
    const cat = p.exercises?.category;
    if (cat && categoryPoints[cat] !== undefined) {
      categoryPoints[cat] += p.points_earned;
    }
  });
  const maxCategoryPoints = Math.max(...Object.values(categoryPoints), 1);

  // Last 7 days activity
  const now = new Date();
  const dayLabels = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
  const last7: DayActivity[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const dayEnd = new Date(dayStart);
    dayEnd.setDate(dayEnd.getDate() + 1);
    const count = perfs.filter(p => {
      const pd = new Date(p.created_at);
      return pd >= dayStart && pd < dayEnd;
    }).length;
    last7.push({ label: dayLabels[d.getDay()], count });
  }
  const maxDayCount = Math.max(...last7.map(d => d.count), 1);

  // Exercise breakdown
  const exerciseMap: Record<string, { count: number; totalScore: number; scoredCount: number }> = {};
  perfs.forEach(p => {
    const name = p.exercises?.name ?? 'Inconnu';
    if (!exerciseMap[name]) exerciseMap[name] = { count: 0, totalScore: 0, scoredCount: 0 };
    exerciseMap[name].count++;
    if (p.ai_score !== null) {
      exerciseMap[name].totalScore += p.ai_score;
      exerciseMap[name].scoredCount++;
    }
  });
  const exerciseStats: ExerciseStat[] = Object.entries(exerciseMap)
    .map(([name, data]) => ({
      name,
      count: data.count,
      avgScore: data.scoredCount > 0 ? data.totalScore / data.scoredCount : 0,
    }))
    .sort((a, b) => b.count - a.count);

  // Best performances (top 3 by AI score)
  const bestPerfs = [...scoredPerfs]
    .sort((a, b) => (b.ai_score ?? 0) - (a.ai_score ?? 0))
    .slice(0, 3);

  const MEDAL_COLORS = ['#FFD700', '#C0C0C0', '#CD7F32'];

  if (loading) {
    return (
      <View style={[styles.container, styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.tint} />
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: 40 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.tint} />}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <LinearGradient
        colors={isDark ? ['#1A1A2E', '#0F0F1A'] : gradients.premium}
        style={[styles.header, { paddingTop: insets.top + 8 }]}
      >
        <View style={styles.headerRow}>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </Pressable>
          <Text style={styles.headerTitle}>Statistiques</Text>
          <View style={{ width: 40 }} />
        </View>
      </LinearGradient>

      {/* Summary Cards */}
      <View style={styles.summaryGrid}>
        <View style={[styles.summaryCard, { backgroundColor: colors.card }, shadows.sm]}>
          <View style={[styles.summaryIcon, { backgroundColor: colors.tintLight }]}>
            <Ionicons name="fitness" size={18} color={colors.tint} />
          </View>
          <Text style={[styles.summaryValue, { color: colors.text }]}>{totalPerfs}</Text>
          <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Performances</Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: colors.card }, shadows.sm]}>
          <View style={[styles.summaryIcon, { backgroundColor: '#3B82F615' }]}>
            <Ionicons name="analytics" size={18} color="#3B82F6" />
          </View>
          <Text style={[styles.summaryValue, { color: colors.text }]}>{avgScore}</Text>
          <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Score moyen</Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: colors.card }, shadows.sm]}>
          <View style={[styles.summaryIcon, { backgroundColor: '#10B98115' }]}>
            <Ionicons name="trophy" size={18} color="#10B981" />
          </View>
          <Text style={[styles.summaryValue, { color: colors.text }]}>{bestScore > 0 ? `${bestScore}/10` : '-'}</Text>
          <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Meilleur score</Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: colors.card }, shadows.sm]}>
          <View style={[styles.summaryIcon, { backgroundColor: '#F59E0B15' }]}>
            <Ionicons name="star" size={18} color="#F59E0B" />
          </View>
          <Text style={[styles.summaryValue, { color: colors.text }]}>{totalPoints}</Text>
          <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Points totaux</Text>
        </View>
      </View>

      {/* Category Breakdown */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Points par categorie</Text>
        {CATEGORIES.map(cat => {
          const pts = categoryPoints[cat.key] ?? 0;
          const percent = Math.min((pts / maxCategoryPoints) * 100, 100);
          return (
            <View key={cat.key} style={[styles.catCard, { backgroundColor: colors.card }, shadows.sm]}>
              <View style={styles.catHeader}>
                <View style={[styles.catIcon, { backgroundColor: cat.color + '15' }]}>
                  <Ionicons name={cat.icon as any} size={18} color={cat.color} />
                </View>
                <Text style={[styles.catLabel, { color: colors.text }]}>{cat.key}</Text>
                <Text style={[styles.catPoints, { color: cat.color }]}>
                  {pts} <Text style={[styles.catTotal, { color: colors.textSecondary }]}>pts</Text>
                </Text>
              </View>
              <View style={[styles.catBarBg, { backgroundColor: colors.borderLight }]}>
                <View style={[styles.catBarFill, { backgroundColor: cat.color, width: `${percent}%` }]} />
              </View>
            </View>
          );
        })}
      </View>

      {/* Recent Activity Chart */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>7 derniers jours</Text>
        <View style={[styles.chartCard, { backgroundColor: colors.card }, shadows.sm]}>
          <View style={styles.chartContainer}>
            {last7.map((day, i) => {
              const barHeight = day.count > 0 ? Math.max((day.count / maxDayCount) * 100, 8) : 4;
              return (
                <View key={i} style={styles.chartCol}>
                  <Text style={[styles.chartValue, { color: colors.text }]}>
                    {day.count > 0 ? day.count : ''}
                  </Text>
                  <View style={styles.chartBarWrapper}>
                    <LinearGradient
                      colors={day.count > 0 ? gradients.premium : [colors.borderLight, colors.borderLight]}
                      style={[styles.chartBar, { height: barHeight }]}
                    />
                  </View>
                  <Text style={[styles.chartLabel, { color: colors.textSecondary }]}>{day.label}</Text>
                </View>
              );
            })}
          </View>
        </View>
      </View>

      {/* Exercise Breakdown */}
      {exerciseStats.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Exercices</Text>
          {exerciseStats.map((ex, i) => (
            <View key={ex.name} style={[styles.exerciseRow, { backgroundColor: colors.card }, shadows.sm]}>
              <View style={[styles.exerciseRank, { backgroundColor: colors.tintLight }]}>
                <Text style={[styles.exerciseRankText, { color: colors.tint }]}>{i + 1}</Text>
              </View>
              <View style={styles.exerciseInfo}>
                <Text style={[styles.exerciseName, { color: colors.text }]} numberOfLines={1}>{ex.name}</Text>
                <Text style={[styles.exerciseMeta, { color: colors.textSecondary }]}>
                  {ex.count} perf{ex.count > 1 ? 's' : ''}{ex.avgScore > 0 ? ` - Score moy. ${ex.avgScore.toFixed(1)}/10` : ''}
                </Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Best Performances */}
      {bestPerfs.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Meilleures performances</Text>
          {bestPerfs.map((p, i) => (
            <View key={p.id} style={[styles.bestRow, { backgroundColor: colors.card }, shadows.sm]}>
              <Ionicons name="medal" size={22} color={MEDAL_COLORS[i] ?? colors.textSecondary} />
              <View style={styles.bestInfo}>
                <Text style={[styles.bestName, { color: colors.text }]}>{p.exercises?.name}</Text>
                <Text style={[styles.bestMeta, { color: colors.textSecondary }]}>
                  {new Date(p.created_at).toLocaleDateString('fr-FR')}
                </Text>
              </View>
              <View style={[styles.bestScoreBadge, { backgroundColor: colors.tintLight }]}>
                <Text style={[styles.bestScore, { color: colors.tint }]}>{p.ai_score}/10</Text>
              </View>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: { alignItems: 'center', justifyContent: 'center' },
  header: { paddingBottom: spacing.xl, borderBottomLeftRadius: radius['2xl'], borderBottomRightRadius: radius['2xl'] },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },
  headerTitle: { color: '#FFF', fontSize: fontSize['2xl'], fontWeight: '800' },

  // Summary
  summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: spacing.lg, marginTop: -spacing.lg, gap: spacing.sm },
  summaryCard: { width: '48%', flexGrow: 1, borderRadius: radius.lg, padding: spacing.lg, alignItems: 'center' },
  summaryIcon: { width: 36, height: 36, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm },
  summaryValue: { fontSize: fontSize.xl, fontWeight: '800' },
  summaryLabel: { fontSize: fontSize.xs, fontWeight: '500', marginTop: 2 },

  // Section
  section: { paddingHorizontal: spacing.xl, marginTop: spacing['2xl'] },
  sectionTitle: { fontSize: fontSize.xl, fontWeight: '700', marginBottom: spacing.md, letterSpacing: -0.3 },

  // Category
  catCard: { borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.sm },
  catHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm, gap: spacing.sm },
  catIcon: { width: 32, height: 32, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  catLabel: { flex: 1, fontSize: fontSize.md, fontWeight: '600' },
  catPoints: { fontSize: fontSize.md, fontWeight: '700' },
  catTotal: { fontWeight: '400', fontSize: fontSize.sm },
  catBarBg: { height: 6, borderRadius: 3, overflow: 'hidden' },
  catBarFill: { height: '100%', borderRadius: 3, minWidth: 2 },

  // Chart
  chartCard: { borderRadius: radius.lg, padding: spacing.lg },
  chartContainer: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 140 },
  chartCol: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  chartValue: { fontSize: fontSize.xs, fontWeight: '700', marginBottom: spacing.xs },
  chartBarWrapper: { width: '60%', justifyContent: 'flex-end' },
  chartBar: { width: '100%', borderRadius: 4, minHeight: 4 },
  chartLabel: { fontSize: fontSize.xs, fontWeight: '500', marginTop: spacing.sm },

  // Exercise breakdown
  exerciseRow: { flexDirection: 'row', alignItems: 'center', borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.sm, gap: spacing.md },
  exerciseRank: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  exerciseRankText: { fontSize: fontSize.sm, fontWeight: '700' },
  exerciseInfo: { flex: 1 },
  exerciseName: { fontSize: fontSize.md, fontWeight: '600' },
  exerciseMeta: { fontSize: fontSize.xs, marginTop: 2 },

  // Best performances
  bestRow: { flexDirection: 'row', alignItems: 'center', borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.sm, gap: spacing.md },
  bestInfo: { flex: 1 },
  bestName: { fontSize: fontSize.md, fontWeight: '600' },
  bestMeta: { fontSize: fontSize.xs, marginTop: 2 },
  bestScoreBadge: { paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: radius.sm },
  bestScore: { fontSize: fontSize.md, fontWeight: '700' },
});
