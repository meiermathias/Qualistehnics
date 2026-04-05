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

type Tab = 'global' | 'sets_reps' | 'dynamic' | 'static';

const TABS: { key: Tab; label: string; column: string; color: string }[] = [
  { key: 'global', label: 'Global', column: 'total_points', color: '#FF6B35' },
  { key: 'sets_reps', label: 'Sets & Reps', column: 'points_sets_reps', color: '#3B82F6' },
  { key: 'dynamic', label: 'Dynamique', column: 'points_dynamic', color: '#F59E0B' },
  { key: 'static', label: 'Statique', column: 'points_static', color: '#8B5CF6' },
];

const MEDAL_COLORS = ['#FFD700', '#C0C0C0', '#CD7F32'];

interface LeaderboardEntry {
  id: string;
  username: string;
  level: string;
  total_points: number;
  points_sets_reps: number;
  points_dynamic: number;
  points_static: number;
}

export default function LeaderboardScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const [tab, setTab] = useState<Tab>('global');
  const PAGE_SIZE = 30;
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [myRank, setMyRank] = useState<number | null>(null);
  const [page, setPage] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const currentTab = TABS.find(t => t.key === tab)!;

  const fetchLeaderboard = useCallback(async (pageNum: number, refresh = false) => {
    const from = pageNum * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;
    const { data } = await supabase
      .from('profiles')
      .select('id, username, level, total_points, points_sets_reps, points_dynamic, points_static')
      .order(currentTab.column, { ascending: false })
      .range(from, to);

    if (data) {
      const newEntries = refresh ? (data as LeaderboardEntry[]) : [...entries, ...(data as LeaderboardEntry[])];
      setEntries(newEntries);
      setHasMore(data.length === PAGE_SIZE);
      if (user && refresh) {
        const idx = newEntries.findIndex((e) => e.id === user.id);
        setMyRank(idx >= 0 ? idx + 1 : null);
      }
    }
    setLoading(false);
    setRefreshing(false);
    setLoadingMore(false);
  }, [tab, user, entries]);

  useEffect(() => {
    setLoading(true);
    setPage(0);
    setHasMore(true);
    fetchLeaderboard(0, true);
  }, [tab]);

  const loadMore = () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    const nextPage = page + 1;
    setPage(nextPage);
    fetchLeaderboard(nextPage);
  };

  const onRefreshLeaderboard = () => {
    setRefreshing(true);
    setPage(0);
    setHasMore(true);
    fetchLeaderboard(0, true);
  };

  const getPoints = (entry: LeaderboardEntry) => {
    switch (tab) {
      case 'sets_reps': return entry.points_sets_reps;
      case 'dynamic': return entry.points_dynamic;
      case 'static': return entry.points_static;
      default: return entry.total_points;
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <LinearGradient
        colors={isDark ? ['#1A1A2E', '#0F0F1A'] : [currentTab.color, currentTab.color + 'CC']}
        style={[styles.header, { paddingTop: insets.top + 8 }]}
      >
        <View style={styles.headerRow}>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </Pressable>
          <Text style={styles.headerTitle}>Classement</Text>
          <View style={{ width: 40 }} />
        </View>

        {myRank && (
          <View style={styles.myRankBadge}>
            <Text style={styles.myRankText}>Tu es #{myRank}</Text>
          </View>
        )}
      </LinearGradient>

      {/* Tabs */}
      <FlatList
        horizontal
        data={TABS}
        keyExtractor={t => t.key}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabsRow}
        renderItem={({ item: t }) => (
          <Pressable
            onPress={() => setTab(t.key)}
            style={[styles.tabChip, {
              backgroundColor: tab === t.key ? t.color + '18' : 'transparent',
              borderColor: tab === t.key ? t.color : colors.border,
            }]}
          >
            <Text style={[styles.tabText, { color: tab === t.key ? t.color : colors.textSecondary }]}>
              {t.label}
            </Text>
          </Pressable>
        )}
      />

      {/* List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={currentTab.color} />
        </View>
      ) : (
        <FlatList
          data={entries}
          keyExtractor={e => e.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefreshLeaderboard} tintColor={colors.tint} />}
          onEndReached={loadMore}
          onEndReachedThreshold={0.3}
          ListFooterComponent={loadingMore ? <ActivityIndicator style={{ paddingVertical: spacing.lg }} size="small" color={currentTab.color} /> : null}
          renderItem={({ item, index }) => {
            const isMe = item.id === user?.id;
            const pts = getPoints(item);
            return (
              <Pressable onPress={() => router.push(`/user/${item.id}`)} style={[
                styles.row,
                { backgroundColor: isMe ? currentTab.color + '10' : colors.card },
                shadows.sm,
                isMe && { borderColor: currentTab.color, borderWidth: 1 },
              ]}>
                {/* Rank */}
                <View style={styles.rankCol}>
                  {index < 3 ? (
                    <Ionicons name="medal" size={22} color={MEDAL_COLORS[index]} />
                  ) : (
                    <Text style={[styles.rankText, { color: colors.textSecondary }]}>{index + 1}</Text>
                  )}
                </View>

                {/* Avatar */}
                <View style={[styles.rowAvatar, { backgroundColor: currentTab.color + '20' }]}>
                  <Text style={[styles.rowAvatarText, { color: currentTab.color }]}>
                    {item.username[0].toUpperCase()}
                  </Text>
                </View>

                {/* Info */}
                <View style={styles.rowInfo}>
                  <Text style={[styles.rowName, { color: colors.text }]} numberOfLines={1}>
                    {item.username} {isMe && '(toi)'}
                  </Text>
                  <Text style={[styles.rowLevel, { color: colors.textSecondary }]}>{item.level}</Text>
                </View>

                {/* Points */}
                <Text style={[styles.rowPoints, { color: currentTab.color }]}>{pts} pts</Text>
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
  header: { paddingBottom: spacing.xl, borderBottomLeftRadius: radius['2xl'], borderBottomRightRadius: radius['2xl'] },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },
  headerTitle: { color: '#FFF', fontSize: fontSize['2xl'], fontWeight: '800' },
  myRankBadge: { alignSelf: 'center', backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderRadius: radius.full, marginTop: spacing.md },
  myRankText: { color: '#FFF', fontSize: fontSize.md, fontWeight: '700' },
  tabsRow: { paddingHorizontal: spacing.lg, paddingVertical: spacing.md, gap: spacing.sm },
  tabChip: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderRadius: radius.full, borderWidth: 1 },
  tabText: { fontSize: fontSize.sm, fontWeight: '600' },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: { paddingHorizontal: spacing.lg, paddingBottom: 40 },
  row: { flexDirection: 'row', alignItems: 'center', borderRadius: radius.lg, padding: spacing.md, marginBottom: spacing.sm, gap: spacing.md },
  rankCol: { width: 30, alignItems: 'center' },
  rankText: { fontSize: fontSize.md, fontWeight: '700' },
  rowAvatar: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  rowAvatarText: { fontSize: fontSize.md, fontWeight: '700' },
  rowInfo: { flex: 1 },
  rowName: { fontSize: fontSize.md, fontWeight: '600' },
  rowLevel: { fontSize: fontSize.xs, marginTop: 1 },
  rowPoints: { fontSize: fontSize.md, fontWeight: '700' },
});
