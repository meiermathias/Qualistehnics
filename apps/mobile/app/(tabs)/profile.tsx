import { useState } from 'react';
import { StyleSheet, View, Text, ScrollView, Pressable, ActivityIndicator, RefreshControl, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import Colors from '@/constants/Colors';
import { spacing, radius, fontSize, shadows, gradients } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';
import { useAuth } from '@/components/AuthProvider';
import { useProfile } from '@/hooks/useProfile';

const BADGE_ICONS: Record<string, string> = {
  'first-perf': 'ribbon',
  '10-pullups': 'fitness',
  'first-muscleup': 'flash',
  'front-lever-5s': 'time',
  'streak-7': 'flame',
  'streak-30': 'flame',
  'level-silver': 'medal',
  'level-gold': 'medal',
  'planche-master': 'trophy',
  'century-pushups': 'barbell',
};

const BADGE_COLORS: Record<string, string> = {
  'first-perf': '#FF6B35',
  '10-pullups': '#3B82F6',
  'first-muscleup': '#F59E0B',
  'front-lever-5s': '#8B5CF6',
  'streak-7': '#EF4444',
  'streak-30': '#EF4444',
  'level-silver': '#6B7280',
  'level-gold': '#F59E0B',
  'planche-master': '#8B5CF6',
  'century-pushups': '#10B981',
};

const CATEGORY_STATS = [
  { key: 'points_sets_reps' as const, label: 'Sets & Reps', icon: 'repeat', color: '#3B82F6' },
  { key: 'points_dynamic' as const, label: 'Dynamique', icon: 'flash', color: '#F59E0B' },
  { key: 'points_static' as const, label: 'Statique', icon: 'time', color: '#8B5CF6' },
];

export default function ProfileScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();
  const { signOut } = useAuth();
  const { profile, badges, allBadges, perfCount, rank, loading, refetch } = useProfile();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const unlockedBadgeIds = new Set(badges.map(b => b.badge_id));

  if (loading) {
    return (
      <View style={[styles.container, styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.tint} />
      </View>
    );
  }

  const levelInitial = (profile?.level || 'Bronze')[0];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: 40 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.tint} />}
      showsVerticalScrollIndicator={false}
    >
      {/* Profile Header */}
      <LinearGradient
        colors={isDark ? ['#1A1A2E', '#0F0F1A'] : gradients.orange}
        style={[styles.profileHeader, { paddingTop: insets.top + 16 }]}
      >
        <View style={styles.avatarContainer}>
          {profile?.avatar_url ? (
            <Image source={{ uri: profile.avatar_url }} style={styles.avatarImage} />
          ) : (
            <LinearGradient
              colors={['rgba(255,255,255,0.3)', 'rgba(255,255,255,0.1)']}
              style={styles.avatar}
            >
              <Text style={styles.avatarLetter}>
                {(profile?.username || '?')[0].toUpperCase()}
              </Text>
            </LinearGradient>
          )}
          <View style={styles.levelIndicator}>
            <LinearGradient colors={gradients.orange} style={styles.levelDot}>
              <Text style={styles.levelDotText}>{levelInitial}</Text>
            </LinearGradient>
          </View>
        </View>

        <Text style={styles.username}>{profile?.username || 'Utilisateur'}</Text>
        <View style={styles.levelPill}>
          <Text style={styles.levelPillText}>{profile?.level || 'Bronze'}</Text>
        </View>

        <View style={styles.headerStats}>
          <View style={styles.headerStat}>
            <Text style={styles.headerStatValue}>{profile?.total_points ?? 0}</Text>
            <Text style={styles.headerStatLabel}>Points</Text>
          </View>
          <View style={styles.headerStatDivider} />
          <View style={styles.headerStat}>
            <Text style={styles.headerStatValue}>{perfCount}</Text>
            <Text style={styles.headerStatLabel}>Perfs</Text>
          </View>
          <View style={styles.headerStatDivider} />
          <View style={styles.headerStat}>
            <Text style={styles.headerStatValue}>{profile?.streak_current ?? 0}j</Text>
            <Text style={styles.headerStatLabel}>Streak</Text>
          </View>
          <View style={styles.headerStatDivider} />
          <View style={styles.headerStat}>
            <Text style={styles.headerStatValue}>{rank ? `#${rank}` : '-'}</Text>
            <Text style={styles.headerStatLabel}>Rang</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Category Progress */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Points par catégorie</Text>
        {CATEGORY_STATS.map((cat) => {
          const points = profile?.[cat.key] ?? 0;
          const maxPoints = 200;
          const percent = Math.min((points / maxPoints) * 100, 100);
          return (
            <View key={cat.key} style={[styles.catCard, { backgroundColor: colors.card }, shadows.sm]}>
              <View style={styles.catHeader}>
                <View style={[styles.catIcon, { backgroundColor: cat.color + '15' }]}>
                  <Ionicons name={cat.icon as any} size={18} color={cat.color} />
                </View>
                <Text style={[styles.catLabel, { color: colors.text }]}>{cat.label}</Text>
                <Text style={[styles.catPoints, { color: cat.color }]}>
                  {points} <Text style={[styles.catTotal, { color: colors.textSecondary }]}>pts</Text>
                </Text>
              </View>
              <View style={[styles.catBarBg, { backgroundColor: colors.borderLight }]}>
                <View style={[styles.catBarFill, { backgroundColor: cat.color, width: `${percent}%` }]} />
              </View>
            </View>
          );
        })}
      </View>

      {/* Badges */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Badges</Text>
          <Text style={[styles.sectionCount, { color: colors.textSecondary }]}>
            {badges.length}/{allBadges.length}
          </Text>
        </View>
        <View style={styles.badgesGrid}>
          {allBadges.map((badge) => {
            const unlocked = unlockedBadgeIds.has(badge.id);
            const iconName = BADGE_ICONS[badge.id] || 'ribbon';
            const color = BADGE_COLORS[badge.id] || '#FF6B35';
            return (
              <View
                key={badge.id}
                style={[styles.badgeCard, { backgroundColor: colors.card }, shadows.sm, !unlocked && styles.badgeLocked]}
              >
                <View style={[styles.badgeIcon, { backgroundColor: unlocked ? color + '15' : colors.overlay }]}>
                  <Ionicons name={iconName as any} size={22} color={unlocked ? color : colors.textSecondary} />
                </View>
                <Text style={[styles.badgeName, { color: unlocked ? colors.text : colors.textSecondary }]} numberOfLines={2}>
                  {badge.name}
                </Text>
                {!unlocked && <Ionicons name="lock-closed" size={10} color={colors.textSecondary} style={styles.lockIcon} />}
              </View>
            );
          })}
        </View>
      </View>

      {/* Premium Banner */}
      {!profile?.is_premium && (
        <View style={styles.section}>
          <Pressable onPress={() => router.push('/premium')}>
            <LinearGradient colors={gradients.premium} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.premiumBanner}>
              <View style={styles.premiumContent}>
                <Ionicons name="diamond" size={24} color="#FFF" />
                <View style={styles.premiumText}>
                  <Text style={styles.premiumTitle}>Passe Premium</Text>
                  <Text style={styles.premiumDesc}>Validations illimitées, tutos avancés, stats détaillées</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.7)" />
            </LinearGradient>
          </Pressable>
        </View>
      )}

      {/* Actions */}
      <View style={styles.section}>
        <Pressable style={[styles.settingsRow, { backgroundColor: colors.card }, shadows.sm]} onPress={() => router.push('/stats')}>
          <Ionicons name="stats-chart" size={20} color={colors.premium} />
          <Text style={[styles.settingsLabel, { color: colors.text }]}>Statistiques avancees</Text>
          {!profile?.is_premium && <View style={[styles.proBadge, { backgroundColor: colors.premiumLight }]}><Text style={[styles.proText, { color: colors.premium }]}>PRO</Text></View>}
          <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
        </Pressable>
        <Pressable style={[styles.settingsRow, { backgroundColor: colors.card }, shadows.sm]} onPress={() => router.push('/history')}>
          <Ionicons name="list-outline" size={20} color={colors.textSecondary} />
          <Text style={[styles.settingsLabel, { color: colors.text }]}>Mes performances</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
        </Pressable>
        <Pressable style={[styles.settingsRow, { backgroundColor: colors.card }, shadows.sm]} onPress={() => router.push('/leaderboard')}>
          <Ionicons name="podium-outline" size={20} color={colors.textSecondary} />
          <Text style={[styles.settingsLabel, { color: colors.text }]}>Classement</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
        </Pressable>
        <Pressable style={[styles.settingsRow, { backgroundColor: colors.card }, shadows.sm]} onPress={() => router.push('/edit-profile')}>
          <Ionicons name="person-outline" size={20} color={colors.textSecondary} />
          <Text style={[styles.settingsLabel, { color: colors.text }]}>Modifier le profil</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
        </Pressable>

        <Pressable style={[styles.logoutRow, { borderColor: colors.error + '30' }]} onPress={signOut}>
          <Ionicons name="log-out-outline" size={20} color={colors.error} />
          <Text style={[styles.logoutText, { color: colors.error }]}>Se déconnecter</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: { alignItems: 'center', justifyContent: 'center' },
  profileHeader: { alignItems: 'center', paddingBottom: spacing['3xl'], borderBottomLeftRadius: radius['2xl'], borderBottomRightRadius: radius['2xl'] },
  avatarContainer: { position: 'relative', marginBottom: spacing.md },
  avatar: { width: 88, height: 88, borderRadius: 44, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: 'rgba(255,255,255,0.3)' },
  avatarImage: { width: 88, height: 88, borderRadius: 44, borderWidth: 3, borderColor: 'rgba(255,255,255,0.3)' },
  avatarLetter: { fontSize: 36, color: '#FFFFFF', fontWeight: '800' },
  levelIndicator: { position: 'absolute', bottom: -2, right: -2 },
  levelDot: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#1A1A2E' },
  levelDotText: { fontSize: 12, fontWeight: '800', color: '#FFF' },
  username: { fontSize: fontSize['2xl'], fontWeight: '700', color: '#FFFFFF' },
  levelPill: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: spacing.lg, paddingVertical: spacing.xs + 2, borderRadius: radius.full, marginTop: spacing.sm },
  levelPillText: { color: '#FFFFFF', fontSize: fontSize.sm, fontWeight: '600' },
  headerStats: { flexDirection: 'row', marginTop: spacing['2xl'], gap: spacing.lg },
  headerStat: { alignItems: 'center' },
  headerStatValue: { fontSize: fontSize.xl, fontWeight: '800', color: '#FFFFFF' },
  headerStatLabel: { fontSize: fontSize.xs, color: 'rgba(255,255,255,0.6)', marginTop: 2, fontWeight: '500' },
  headerStatDivider: { width: 1, height: 30, backgroundColor: 'rgba(255,255,255,0.15)', alignSelf: 'center' },
  section: { paddingHorizontal: spacing.xl, marginTop: spacing['2xl'] },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: fontSize.xl, fontWeight: '700', marginBottom: spacing.md, letterSpacing: -0.3 },
  sectionCount: { fontSize: fontSize.sm, fontWeight: '600', marginBottom: spacing.md },
  catCard: { borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.sm },
  catHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm, gap: spacing.sm },
  catIcon: { width: 32, height: 32, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  catLabel: { flex: 1, fontSize: fontSize.md, fontWeight: '600' },
  catPoints: { fontSize: fontSize.md, fontWeight: '700' },
  catTotal: { fontWeight: '400', fontSize: fontSize.sm },
  catBarBg: { height: 6, borderRadius: 3, overflow: 'hidden' },
  catBarFill: { height: '100%', borderRadius: 3, minWidth: 2 },
  badgesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  badgeCard: { width: '31%', borderRadius: radius.lg, padding: spacing.md, alignItems: 'center', position: 'relative' },
  badgeLocked: { opacity: 0.5 },
  badgeIcon: { width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm },
  badgeName: { fontSize: fontSize.xs, fontWeight: '600', textAlign: 'center', lineHeight: 15 },
  lockIcon: { position: 'absolute', top: spacing.sm, right: spacing.sm },
  premiumBanner: { borderRadius: radius.lg, padding: spacing.xl, flexDirection: 'row', alignItems: 'center' },
  premiumContent: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  premiumText: { flex: 1 },
  premiumTitle: { color: '#FFFFFF', fontSize: fontSize.lg, fontWeight: '700' },
  premiumDesc: { color: 'rgba(255,255,255,0.7)', fontSize: fontSize.xs, marginTop: 2 },
  settingsRow: { flexDirection: 'row', alignItems: 'center', borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.sm, gap: spacing.md },
  settingsLabel: { flex: 1, fontSize: fontSize.md, fontWeight: '500' },
  logoutRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: radius.lg, padding: spacing.lg, marginTop: spacing.sm, borderWidth: 1, gap: spacing.sm },
  logoutText: { fontSize: fontSize.md, fontWeight: '600' },
  proBadge: { paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.sm },
  proText: { fontSize: fontSize.xs, fontWeight: '700' },
});
