import { useState, useEffect, useCallback } from 'react';
import { StyleSheet, View, Text, FlatList, Pressable, ActivityIndicator, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import Colors from '@/constants/Colors';
import { spacing, radius, fontSize, shadows } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';
import { useAuth } from '@/components/AuthProvider';
import { supabase } from '@/lib/supabase';

interface Performance {
  id: string;
  exercise_id: string;
  value: number;
  ai_score: number | null;
  ai_feedback: string | null;
  points_earned: number;
  status: string;
  created_at: string;
  exercises: { name: string; category: string };
}

const STATUS_CONFIG: Record<string, { color: string; icon: string; label: string }> = {
  validated: { color: '#10B981', icon: 'checkmark-circle', label: 'Validé' },
  rejected: { color: '#EF4444', icon: 'close-circle', label: 'Rejeté' },
  pending: { color: '#F59E0B', icon: 'time', label: 'En attente' },
};

export default function HistoryScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const PAGE_SIZE = 20;
  const [perfs, setPerfs] = useState<Performance[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const fetchPerfs = useCallback(async (pageNum: number, refresh = false) => {
    if (!user) return;
    const from = pageNum * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;
    const { data } = await supabase
      .from('performances')
      .select('*, exercises(name, category)')
      .eq('user_id', user.id)
      .not('ai_score', 'is', null)
      .order('created_at', { ascending: false })
      .range(from, to);

    if (data) {
      if (refresh) {
        setPerfs(data as Performance[]);
      } else {
        setPerfs(prev => [...prev, ...(data as Performance[])]);
      }
      setHasMore(data.length === PAGE_SIZE);
    }
    setLoading(false);
    setRefreshing(false);
    setLoadingMore(false);
  }, [user]);

  useEffect(() => { fetchPerfs(0, true); }, [fetchPerfs]);

  const loadMore = () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    const nextPage = page + 1;
    setPage(nextPage);
    fetchPerfs(nextPage);
  };

  const onRefresh = () => {
    setRefreshing(true);
    setPage(0);
    setHasMore(true);
    fetchPerfs(0, true);
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}/${d.getFullYear()}`;
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Mes performances</Text>
        <View style={{ width: 40 }} />
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.tint} />
        </View>
      ) : perfs.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="fitness-outline" size={48} color={colors.textSecondary} />
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            Aucune performance encore. Valide ta première perf !
          </Text>
        </View>
      ) : (
        <FlatList
          data={perfs}
          keyExtractor={p => p.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.tint} />}
          onEndReached={loadMore}
          onEndReachedThreshold={0.3}
          ListFooterComponent={loadingMore ? <ActivityIndicator style={{ paddingVertical: spacing.lg }} size="small" color={colors.tint} /> : null}
          renderItem={({ item }) => {
            const cfg = STATUS_CONFIG[item.status] || STATUS_CONFIG.pending;
            const scoreColor = item.ai_score && item.ai_score >= 8 ? '#10B981' : item.ai_score && item.ai_score >= 6 ? '#F59E0B' : item.ai_score && item.ai_score >= 4 ? '#FF6B35' : '#EF4444';
            const valueLabel = item.exercises.category === 'Statique' ? `${item.value}s` : item.exercises.category === 'Dynamique' ? (item.value ? 'Réussi' : 'Échoué') : `${item.value} reps`;
            let feedbackText = '';
            try {
              if (item.ai_feedback) {
                const parsed = JSON.parse(item.ai_feedback);
                feedbackText = parsed.feedback || '';
              }
            } catch {}
            return (
              <Pressable
                style={[styles.card, { backgroundColor: colors.card }, shadows.sm]}
                onPress={() => item.ai_score !== null ? router.push({ pathname: '/record/results', params: { performanceId: item.id } }) : undefined}
              >
                <View style={styles.cardTop}>
                  <View style={styles.cardLeft}>
                    <Text style={[styles.exerciseName, { color: colors.text }]}>{item.exercises.name}</Text>
                    <Text style={[styles.exerciseCategory, { color: colors.textSecondary }]}>{item.exercises.category}</Text>
                  </View>
                  {item.ai_score !== null && (
                    <View style={[styles.scoreBadge, { backgroundColor: scoreColor + '15' }]}>
                      <Text style={[styles.scoreBadgeText, { color: scoreColor }]}>{item.ai_score}/10</Text>
                    </View>
                  )}
                </View>

                {/* Stats row */}
                <View style={styles.statsRow}>
                  <View style={styles.statItem}>
                    <Ionicons name="repeat-outline" size={14} color={colors.textSecondary} />
                    <Text style={[styles.statText, { color: colors.text }]}>{valueLabel}</Text>
                  </View>
                  {item.points_earned > 0 && (
                    <View style={styles.statItem}>
                      <Ionicons name="star" size={14} color="#F59E0B" />
                      <Text style={[styles.statText, { color: colors.text }]}>+{item.points_earned} pts</Text>
                    </View>
                  )}
                  <View style={[styles.statusBadge, { backgroundColor: cfg.color + '15' }]}>
                    <Ionicons name={cfg.icon as any} size={12} color={cfg.color} />
                    <Text style={[styles.statusText, { color: cfg.color }]}>{cfg.label}</Text>
                  </View>
                </View>

                {/* Feedback preview */}
                {feedbackText ? (
                  <Text style={[styles.feedbackPreview, { color: colors.textSecondary }]} numberOfLines={2}>
                    {feedbackText}
                  </Text>
                ) : null}

                <View style={styles.cardFooter}>
                  <Text style={[styles.date, { color: colors.textSecondary }]}>{formatDate(item.created_at)}</Text>
                  <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
                </View>
              </Pressable>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
  backBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: fontSize.xl, fontWeight: '700' },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md, paddingHorizontal: spacing['3xl'] },
  emptyText: { fontSize: fontSize.md, textAlign: 'center' },
  list: { paddingHorizontal: spacing.lg, paddingBottom: 40 },
  card: { borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  cardLeft: { flex: 1 },
  exerciseName: { fontSize: fontSize.lg, fontWeight: '700' },
  exerciseCategory: { fontSize: fontSize.xs, marginTop: 2, textTransform: 'uppercase', letterSpacing: 0.5 },
  scoreBadge: { paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: radius.md },
  scoreBadgeText: { fontSize: fontSize.md, fontWeight: '800' },
  statsRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.md, gap: spacing.lg },
  statItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statText: { fontSize: fontSize.sm, fontWeight: '600' },
  statusBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: radius.sm, gap: 4 },
  statusText: { fontSize: fontSize.xs, fontWeight: '600' },
  feedbackPreview: { fontSize: fontSize.sm, lineHeight: 20, marginTop: spacing.md, fontStyle: 'italic' },
  cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.md, paddingTop: spacing.sm, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: 'rgba(0,0,0,0.06)' },
  date: { fontSize: fontSize.xs },
});
