import { useState, useEffect } from 'react';
import { StyleSheet, View, Text, ScrollView, Pressable, ActivityIndicator, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

import Colors from '@/constants/Colors';
import { spacing, radius, fontSize, shadows, gradients } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';
import { supabase } from '@/lib/supabase';

interface PublicProfile {
  username: string;
  avatar_url: string | null;
  total_points: number;
  points_sets_reps: number;
  points_dynamic: number;
  points_static: number;
  level: string;
  streak_current: number;
}

const CATEGORY_STATS = [
  { key: 'points_sets_reps' as const, label: 'Sets & Reps', icon: 'repeat', color: '#3B82F6' },
  { key: 'points_dynamic' as const, label: 'Dynamique', icon: 'flash', color: '#F59E0B' },
  { key: 'points_static' as const, label: 'Statique', icon: 'time', color: '#8B5CF6' },
];

export default function UserProfileScreen() {
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();

  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [badges, setBadges] = useState<any[]>([]);
  const [perfCount, setPerfCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    (async () => {
      const [pRes, bRes, cRes] = await Promise.all([
        supabase.from('profiles').select('username, avatar_url, total_points, points_sets_reps, points_dynamic, points_static, level, streak_current').eq('id', userId).single(),
        supabase.from('user_badges').select('badges(name, icon)').eq('user_id', userId),
        supabase.from('performances').select('*', { count: 'exact', head: true }).eq('user_id', userId).eq('status', 'validated'),
      ]);
      if (pRes.data) setProfile(pRes.data as PublicProfile);
      if (bRes.data) setBadges(bRes.data);
      setPerfCount((cRes as any).count ?? 0);
      setLoading(false);
    })();
  }, [userId]);

  if (loading || !profile) {
    return (
      <View style={[styles.container, styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.tint} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        <LinearGradient
          colors={isDark ? ['#1A1A2E', '#0F0F1A'] : gradients.orange}
          style={[styles.header, { paddingTop: insets.top + 8 }]}
        >
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </Pressable>

          {profile.avatar_url ? (
            <Image source={{ uri: profile.avatar_url }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
              <Text style={styles.avatarLetter}>{profile.username[0].toUpperCase()}</Text>
            </View>
          )}

          <Text style={styles.username}>{profile.username}</Text>
          <View style={styles.levelPill}>
            <Text style={styles.levelPillText}>{profile.level}</Text>
          </View>

          <View style={styles.headerStats}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{profile.total_points}</Text>
              <Text style={styles.statLabel}>Points</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statValue}>{perfCount}</Text>
              <Text style={styles.statLabel}>Perfs</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statValue}>{profile.streak_current}j</Text>
              <Text style={styles.statLabel}>Streak</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Categories */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Points par catégorie</Text>
          {CATEGORY_STATS.map(cat => (
            <View key={cat.key} style={[styles.catRow, { backgroundColor: colors.card }, shadows.sm]}>
              <View style={[styles.catIcon, { backgroundColor: cat.color + '15' }]}>
                <Ionicons name={cat.icon as any} size={18} color={cat.color} />
              </View>
              <Text style={[styles.catLabel, { color: colors.text }]}>{cat.label}</Text>
              <Text style={[styles.catPts, { color: cat.color }]}>{(profile as any)[cat.key]} pts</Text>
            </View>
          ))}
        </View>

        {/* Badges */}
        {badges.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Badges ({badges.length})</Text>
            <View style={styles.badgeRow}>
              {badges.map((b: any, i: number) => (
                <View key={i} style={[styles.badgeChip, { backgroundColor: colors.card }]}>
                  <Text style={styles.badgeEmoji}>{b.badges?.icon || '🏅'}</Text>
                  <Text style={[styles.badgeName, { color: colors.text }]}>{b.badges?.name}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { alignItems: 'center', justifyContent: 'center' },
  header: { alignItems: 'center', paddingBottom: spacing['3xl'], borderBottomLeftRadius: radius['2xl'], borderBottomRightRadius: radius['2xl'] },
  backBtn: { position: 'absolute', top: 56, left: spacing.lg, width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center', zIndex: 10 },
  avatar: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md },
  avatarLetter: { fontSize: 32, color: '#FFF', fontWeight: '800' },
  username: { color: '#FFF', fontSize: fontSize['2xl'], fontWeight: '700' },
  levelPill: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: spacing.lg, paddingVertical: spacing.xs + 2, borderRadius: radius.full, marginTop: spacing.sm },
  levelPillText: { color: '#FFF', fontSize: fontSize.sm, fontWeight: '600' },
  headerStats: { flexDirection: 'row', marginTop: spacing['2xl'], gap: spacing.xl },
  stat: { alignItems: 'center' },
  statValue: { color: '#FFF', fontSize: fontSize.xl, fontWeight: '800' },
  statLabel: { color: 'rgba(255,255,255,0.6)', fontSize: fontSize.xs, marginTop: 2 },
  statDivider: { width: 1, height: 30, backgroundColor: 'rgba(255,255,255,0.15)', alignSelf: 'center' },
  section: { paddingHorizontal: spacing.xl, marginTop: spacing['2xl'] },
  sectionTitle: { fontSize: fontSize.xl, fontWeight: '700', marginBottom: spacing.md },
  catRow: { flexDirection: 'row', alignItems: 'center', borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.sm, gap: spacing.md },
  catIcon: { width: 32, height: 32, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  catLabel: { flex: 1, fontSize: fontSize.md, fontWeight: '600' },
  catPts: { fontSize: fontSize.md, fontWeight: '700' },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  badgeChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.full, gap: spacing.xs },
  badgeEmoji: { fontSize: 16 },
  badgeName: { fontSize: fontSize.xs, fontWeight: '600' },
});
