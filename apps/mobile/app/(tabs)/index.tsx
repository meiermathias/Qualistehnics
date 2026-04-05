import { useState } from 'react';
import { StyleSheet, ScrollView, View, Text, Pressable, ActivityIndicator, RefreshControl } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import Colors from '@/constants/Colors';
import { spacing, radius, fontSize, shadows, gradients } from '@/constants/Theme';
import { getNextLevel } from '@/constants/GameConfig';
import { useColorScheme } from '@/components/useColorScheme';
import { useProfile } from '@/hooks/useProfile';
import { useNotifications } from '@/hooks/useNotifications';

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();
  const { profile, perfCount, rank, loading, refetch } = useProfile();
  const { count: notifCount } = useNotifications();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const points = profile?.total_points ?? 0;
  const level = profile?.level ?? 'Bronze';
  const streak = profile?.streak_current ?? 0;
  const nextLevel = getNextLevel(points);
  const progressPercent = nextLevel
    ? Math.min(((points - nextLevel.prevMin) / (nextLevel.min - nextLevel.prevMin)) * 100, 100)
    : 100;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: 40 }}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.tint} />}
    >
      {/* Header with gradient */}
      <LinearGradient
        colors={isDark ? ['#1A1A2E', '#0F0F1A'] : ['#FF6B35', '#FF8C5A']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + 16 }]}
      >
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerGreeting}>
              {profile ? `Salut ${profile.username}` : 'Bienvenue'}
            </Text>
            <Text style={styles.headerTitle}>QualiSthenics</Text>
          </View>
          <Pressable style={styles.notifButton} onPress={() => router.push('/notifications')}>
            <Ionicons name="notifications-outline" size={22} color="#FFFFFF" />
            {notifCount > 0 && (
              <View style={styles.notifBadge}>
                <Text style={styles.notifBadgeText}>{notifCount}</Text>
              </View>
            )}
          </Pressable>
        </View>

        {/* Level card */}
        <View style={[styles.levelCard, isDark && styles.levelCardDark]}>
          <View style={styles.levelLeft}>
            <View style={styles.levelBadge}>
              <LinearGradient colors={gradients.orange} style={styles.levelBadgeGradient}>
                <Text style={styles.levelBadgeText}>{level[0]}</Text>
              </LinearGradient>
            </View>
            <View>
              <Text style={[styles.levelLabel, { color: colors.textSecondary }]}>Niveau actuel</Text>
              <Text style={[styles.levelName, { color: colors.text }]}>{level}</Text>
            </View>
          </View>
          <View style={styles.levelRight}>
            <Text style={[styles.pointsValue, { color: colors.tint }]}>{points}</Text>
            <Text style={[styles.pointsLabel, { color: colors.textSecondary }]}>points</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <StatCard icon="flame-outline" value={`${streak}j`} label="Streak" gradient={gradients.fire} colors={colors} />
        <StatCard icon="checkmark-circle-outline" value={`${perfCount}`} label="Validées" gradient={gradients.success} colors={colors} />
        <StatCard icon="trophy-outline" value={rank ? `#${rank}` : '-'} label="Rang" gradient={gradients.premium} colors={colors} />
      </View>

      {/* Progress */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Progression</Text>
        <View style={[styles.progressCard, { backgroundColor: colors.card }, shadows.md]}>
          <View style={styles.progressHeader}>
            <Text style={[styles.progressLabel, { color: colors.textSecondary }]}>
              {nextLevel ? `Vers ${nextLevel.name}` : 'Niveau max !'}
            </Text>
            <Text style={[styles.progressPercent, { color: colors.tint }]}>{Math.round(progressPercent)}%</Text>
          </View>
          <View style={[styles.progressBarBg, { backgroundColor: colors.borderLight }]}>
            <LinearGradient
              colors={gradients.orange}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.progressBarFill, { width: `${progressPercent}%` }]}
            />
          </View>
          <Text style={[styles.progressDetail, { color: colors.textSecondary }]}>
            {nextLevel ? `${points} / ${nextLevel.min} points` : `${points} points — Légende !`}
          </Text>
        </View>
      </View>

      {/* Categories */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Catégories</Text>
        <CategoryCard title="Sets & Reps" description="Pull-ups, Dips, Push-ups..." icon="repeat-outline" points={profile?.points_sets_reps ?? 0} color="#3B82F6" colors={colors} />
        <CategoryCard title="Dynamique" description="Muscle-up, 360, Tricks..." icon="flash-outline" points={profile?.points_dynamic ?? 0} color="#F59E0B" colors={colors} />
        <CategoryCard title="Statique" description="Planche, Front Lever, Handstand..." icon="time-outline" points={profile?.points_static ?? 0} color="#8B5CF6" colors={colors} />
      </View>

      {/* Weekly Challenge */}
      <View style={styles.section}>
        <Pressable onPress={() => router.push('/challenges')}>
          <LinearGradient colors={['#EF4444', '#F87171']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.challengeBanner}>
            <View style={styles.challengeLeft}>
              <Ionicons name="trophy" size={24} color="#FFF" />
              <View>
                <Text style={styles.challengeTitle}>Défis de la semaine</Text>
                <Text style={styles.challengeDesc}>Participe et gagne des points bonus</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.7)" />
          </LinearGradient>
        </Pressable>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Actions rapides</Text>
        <View style={styles.actionsRow}>
          <Pressable style={[styles.actionCard, { backgroundColor: colors.card }, shadows.sm]} onPress={() => router.push('/(tabs)/validate')}>
            <LinearGradient colors={gradients.orange} style={styles.actionIcon}>
              <Ionicons name="videocam" size={20} color="#FFF" />
            </LinearGradient>
            <Text style={[styles.actionLabel, { color: colors.text }]}>Valider{'\n'}une perf</Text>
          </Pressable>
          <Pressable style={[styles.actionCard, { backgroundColor: colors.card }, shadows.sm]} onPress={() => router.push('/(tabs)/tutorials')}>
            <LinearGradient colors={gradients.premium} style={styles.actionIcon}>
              <Ionicons name="book" size={20} color="#FFF" />
            </LinearGradient>
            <Text style={[styles.actionLabel, { color: colors.text }]}>Voir les{'\n'}tutos</Text>
          </Pressable>
          <Pressable style={[styles.actionCard, { backgroundColor: colors.card }, shadows.sm]} onPress={() => router.push('/leaderboard')}>
            <LinearGradient colors={gradients.success} style={styles.actionIcon}>
              <Ionicons name="podium" size={20} color="#FFF" />
            </LinearGradient>
            <Text style={[styles.actionLabel, { color: colors.text }]}>Classement</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

function StatCard({ icon, value, label, gradient, colors }: { icon: string; value: string; label: string; gradient: [string, string]; colors: any }) {
  return (
    <View style={[styles.statCard, { backgroundColor: colors.card }, shadows.sm]}>
      <LinearGradient colors={gradient} style={styles.statIconBg}>
        <Ionicons name={icon as any} size={16} color="#FFF" />
      </LinearGradient>
      <Text style={[styles.statValue, { color: colors.text }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{label}</Text>
    </View>
  );
}

function CategoryCard({ title, description, icon, points, color, colors }: { title: string; description: string; icon: string; points: number; color: string; colors: any }) {
  return (
    <Pressable style={[styles.categoryCard, { backgroundColor: colors.card }, shadows.sm]}>
      <View style={[styles.categoryIcon, { backgroundColor: color + '15' }]}>
        <Ionicons name={icon as any} size={24} color={color} />
      </View>
      <View style={styles.categoryInfo}>
        <Text style={[styles.categoryTitle, { color: colors.text }]}>{title}</Text>
        <Text style={[styles.categoryDesc, { color: colors.textSecondary }]}>{description}</Text>
      </View>
      <View style={styles.categoryRight}>
        <Text style={[styles.categoryPoints, { color: colors.tint }]}>{points}</Text>
        <Text style={[styles.categoryPtsLabel, { color: colors.textSecondary }]}>pts</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: spacing.xl, paddingBottom: 60, borderBottomLeftRadius: radius['2xl'], borderBottomRightRadius: radius['2xl'] },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing['2xl'] },
  headerGreeting: { fontSize: fontSize.md, color: 'rgba(255,255,255,0.7)', fontWeight: '500' },
  headerTitle: { fontSize: fontSize['3xl'], color: '#FFFFFF', fontWeight: '800', letterSpacing: -0.5 },
  notifButton: { width: 40, height: 40, borderRadius: radius.md, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center', position: 'relative' },
  notifBadge: { position: 'absolute', top: -4, right: -4, backgroundColor: '#EF4444', width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  notifBadgeText: { color: '#FFF', fontSize: 10, fontWeight: '700' },
  levelCard: { backgroundColor: '#FFFFFF', borderRadius: radius.xl, padding: spacing.xl, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.sm, shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15, shadowRadius: 20, elevation: 12 },
  levelCardDark: { backgroundColor: '#1E2545' },
  levelLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  levelBadge: { width: 48, height: 48, borderRadius: radius.lg, overflow: 'hidden' },
  levelBadgeGradient: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  levelBadgeText: { fontSize: fontSize.xl, fontWeight: '800', color: '#FFFFFF' },
  levelLabel: { fontSize: fontSize.xs, fontWeight: '500', textTransform: 'uppercase', letterSpacing: 0.5 },
  levelName: { fontSize: fontSize.lg, fontWeight: '700', marginTop: 2 },
  levelRight: { alignItems: 'flex-end' },
  pointsValue: { fontSize: fontSize['2xl'], fontWeight: '800' },
  pointsLabel: { fontSize: fontSize.xs, fontWeight: '500' },
  statsRow: { flexDirection: 'row', paddingHorizontal: spacing.xl, gap: spacing.sm, marginTop: -20 },
  statCard: { flex: 1, borderRadius: radius.lg, padding: spacing.md, alignItems: 'center', gap: spacing.xs },
  statIconBg: { width: 32, height: 32, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  statValue: { fontSize: fontSize.lg, fontWeight: '700' },
  statLabel: { fontSize: fontSize.xs, fontWeight: '500' },
  section: { paddingHorizontal: spacing.xl, marginTop: spacing['2xl'] },
  sectionTitle: { fontSize: fontSize.xl, fontWeight: '700', marginBottom: spacing.md, letterSpacing: -0.3 },
  progressCard: { borderRadius: radius.lg, padding: spacing.lg },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  progressLabel: { fontSize: fontSize.sm, fontWeight: '600' },
  progressPercent: { fontSize: fontSize.sm, fontWeight: '700' },
  progressBarBg: { height: 8, borderRadius: 4, overflow: 'hidden' },
  progressBarFill: { height: '100%', borderRadius: 4 },
  progressDetail: { fontSize: fontSize.xs, marginTop: spacing.sm },
  categoryCard: { flexDirection: 'row', alignItems: 'center', borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.sm, gap: spacing.md },
  categoryIcon: { width: 48, height: 48, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  categoryInfo: { flex: 1 },
  categoryTitle: { fontSize: fontSize.md, fontWeight: '600' },
  categoryDesc: { fontSize: fontSize.xs, marginTop: 2 },
  categoryRight: { alignItems: 'flex-end', marginRight: spacing.xs },
  categoryPoints: { fontSize: fontSize.lg, fontWeight: '700' },
  categoryPtsLabel: { fontSize: fontSize.xs },
  challengeBanner: { borderRadius: radius.lg, padding: spacing.xl, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  challengeLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flex: 1 },
  challengeTitle: { color: '#FFF', fontSize: fontSize.lg, fontWeight: '700' },
  challengeDesc: { color: 'rgba(255,255,255,0.7)', fontSize: fontSize.xs, marginTop: 2 },
  actionsRow: { flexDirection: 'row', gap: spacing.sm },
  actionCard: { flex: 1, borderRadius: radius.lg, padding: spacing.lg, alignItems: 'center', gap: spacing.sm },
  actionIcon: { width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  actionLabel: { fontSize: fontSize.xs, fontWeight: '600', textAlign: 'center', lineHeight: 16 },
});
