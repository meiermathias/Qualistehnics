import { useState, useEffect, useCallback } from 'react';
import { StyleSheet, View, Text, FlatList, Pressable, ActivityIndicator, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

import Colors from '@/constants/Colors';
import { spacing, radius, fontSize, shadows, gradients } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';
import { useAuth } from '@/components/AuthProvider';
import { supabase } from '@/lib/supabase';

interface Challenge {
  id: string;
  title: string;
  description: string;
  exercise_id: string | null;
  category: string | null;
  target_value: number | null;
  reward_points: number;
  start_date: string;
  end_date: string;
  exercises?: { name: string; icon: string } | null;
  my_entry?: { value: number; rank: number | null } | null;
  participant_count: number;
}

export default function ChallengesScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchChallenges = useCallback(async () => {
    // Active + recent challenges
    const { data } = await supabase
      .from('challenges')
      .select('*, exercises(name, icon)')
      .gte('end_date', new Date().toISOString())
      .order('start_date', { ascending: false })
      .limit(20);

    if (data && user) {
      const enriched = await Promise.all(data.map(async (c: any) => {
        // Get my entry
        const { data: entry } = await supabase
          .from('challenge_entries')
          .select('value, rank')
          .eq('challenge_id', c.id)
          .eq('user_id', user.id)
          .single();

        // Count participants
        const { count } = await supabase
          .from('challenge_entries')
          .select('*', { count: 'exact', head: true })
          .eq('challenge_id', c.id);

        return { ...c, my_entry: entry, participant_count: count ?? 0 };
      }));
      setChallenges(enriched);
    }
    setLoading(false);
    setRefreshing(false);
  }, [user]);

  useEffect(() => { fetchChallenges(); }, [fetchChallenges]);

  const daysLeft = (endDate: string) => {
    const diff = new Date(endDate).getTime() - Date.now();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days > 0 ? `${days}j restants` : 'Terminé';
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={isDark ? ['#1A1A2E', '#0F0F1A'] : ['#EF4444', '#F87171']}
        style={[styles.header, { paddingTop: insets.top + 8 }]}
      >
        <View style={styles.headerRow}>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </Pressable>
          <Text style={styles.headerTitle}>Défis</Text>
          <View style={{ width: 40 }} />
        </View>
        <Text style={styles.headerSubtitle}>Participe aux challenges de la communauté</Text>
      </LinearGradient>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.tint} />
        </View>
      ) : challenges.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="trophy-outline" size={48} color={colors.textSecondary} />
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            Aucun défi actif pour le moment. Reviens bientôt !
          </Text>
        </View>
      ) : (
        <FlatList
          data={challenges}
          keyExtractor={c => c.id}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchChallenges(); }} tintColor={colors.tint} />}
          renderItem={({ item }) => (
            <View style={[styles.card, { backgroundColor: colors.card }, shadows.md]}>
              <View style={styles.cardHeader}>
                <View style={[styles.challengeIcon, { backgroundColor: '#EF4444' + '15' }]}>
                  <Ionicons name="trophy" size={22} color="#EF4444" />
                </View>
                <View style={styles.cardTitleArea}>
                  <Text style={[styles.cardTitle, { color: colors.text }]}>{item.title}</Text>
                  {item.exercises && (
                    <Text style={[styles.cardExercise, { color: colors.textSecondary }]}>{item.exercises.name}</Text>
                  )}
                </View>
                <View style={[styles.timeBadge, { backgroundColor: colors.borderLight }]}>
                  <Ionicons name="time-outline" size={12} color={colors.textSecondary} />
                  <Text style={[styles.timeText, { color: colors.textSecondary }]}>{daysLeft(item.end_date)}</Text>
                </View>
              </View>

              {item.description && (
                <Text style={[styles.cardDesc, { color: colors.textSecondary }]}>{item.description}</Text>
              )}

              <View style={styles.cardStats}>
                <View style={styles.statItem}>
                  <Ionicons name="people-outline" size={14} color={colors.textSecondary} />
                  <Text style={[styles.statText, { color: colors.textSecondary }]}>{item.participant_count} participants</Text>
                </View>
                <View style={styles.statItem}>
                  <Ionicons name="star-outline" size={14} color="#F59E0B" />
                  <Text style={[styles.statText, { color: '#F59E0B' }]}>+{item.reward_points} pts</Text>
                </View>
              </View>

              {item.my_entry ? (
                <View style={[styles.participatingBadge, { backgroundColor: '#10B981' + '15' }]}>
                  <Ionicons name="checkmark-circle" size={16} color="#10B981" />
                  <Text style={[styles.participatingText, { color: '#10B981' }]}>
                    Participation enregistrée — Score: {item.my_entry.value}
                    {item.my_entry.rank ? ` — Rang #${item.my_entry.rank}` : ''}
                  </Text>
                </View>
              ) : (
                <Pressable
                  onPress={() => {
                    if (item.exercise_id) {
                      router.push(`/record/${item.exercise_id}`);
                    }
                  }}
                >
                  <LinearGradient colors={['#EF4444', '#F87171']} style={styles.joinButton}>
                    <Ionicons name="flash" size={16} color="#FFF" />
                    <Text style={styles.joinButtonText}>Participer</Text>
                  </LinearGradient>
                </Pressable>
              )}
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingBottom: spacing.xl, borderBottomLeftRadius: radius['2xl'], borderBottomRightRadius: radius['2xl'] },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },
  headerTitle: { color: '#FFF', fontSize: fontSize['2xl'], fontWeight: '800' },
  headerSubtitle: { color: 'rgba(255,255,255,0.7)', fontSize: fontSize.sm, textAlign: 'center', marginTop: spacing.sm },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md, paddingHorizontal: spacing['3xl'] },
  emptyText: { fontSize: fontSize.md, textAlign: 'center' },
  list: { padding: spacing.lg, paddingBottom: 40 },
  card: { borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  challengeIcon: { width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  cardTitleArea: { flex: 1 },
  cardTitle: { fontSize: fontSize.lg, fontWeight: '700' },
  cardExercise: { fontSize: fontSize.xs, marginTop: 2, textTransform: 'uppercase', letterSpacing: 0.5 },
  timeBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: radius.sm, gap: 4 },
  timeText: { fontSize: fontSize.xs, fontWeight: '500' },
  cardDesc: { fontSize: fontSize.sm, lineHeight: 20, marginTop: spacing.md },
  cardStats: { flexDirection: 'row', gap: spacing.xl, marginTop: spacing.md },
  statItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statText: { fontSize: fontSize.xs, fontWeight: '500' },
  participatingBadge: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, borderRadius: radius.md, marginTop: spacing.md, gap: spacing.sm },
  participatingText: { fontSize: fontSize.sm, fontWeight: '600', flex: 1 },
  joinButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.md, borderRadius: radius.md, marginTop: spacing.md, gap: spacing.sm },
  joinButtonText: { color: '#FFF', fontSize: fontSize.md, fontWeight: '700' },
});
