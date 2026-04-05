import { StyleSheet, View, Text, FlatList, Pressable, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useState, useEffect } from 'react';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

import Colors from '@/constants/Colors';
import { spacing, radius, fontSize, shadows, gradients } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';
import { useAuth } from '@/components/AuthProvider';
import { supabase } from '@/lib/supabase';

interface Channel {
  id: string;
  name: string;
  description: string;
  type: string;
  icon: string;
  is_premium: boolean;
}

const CHANNEL_ICONS: Record<string, { icon: string; color: string }> = {
  general: { icon: 'chatbubble-ellipses', color: '#FF6B35' },
  'sets-and-reps': { icon: 'repeat', color: '#3B82F6' },
  dynamique: { icon: 'flash', color: '#F59E0B' },
  statique: { icon: 'time', color: '#8B5CF6' },
  defis: { icon: 'trophy', color: '#EF4444' },
};

export default function ChatScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [channels, setChannels] = useState<Channel[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPremium, setIsPremium] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('channels')
        .select('*')
        .eq('type', 'public')
        .order('created_at');

      if (data) setChannels(data as Channel[]);

      // Check premium status
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('is_premium')
          .eq('id', user.id)
          .single();
        setIsPremium(!!profile?.is_premium);
      }

      setLoading(false);
    })();
  }, [user]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Text style={[styles.title, { color: colors.text }]}>Chat</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Rejoins la communauté</Text>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.tint} />
        </View>
      ) : (
        <FlatList
          data={channels}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            const cfg = CHANNEL_ICONS[item.name] || { icon: 'chatbubble', color: '#6B7280' };
            return (
              <Pressable
                style={[styles.channelCard, { backgroundColor: colors.card }, shadows.sm]}
                onPress={() => router.push({ pathname: '/chat/[channelId]', params: { channelId: item.id, channelName: item.name } })}
              >
                <View style={[styles.channelIcon, { backgroundColor: cfg.color + '15' }]}>
                  <Ionicons name={cfg.icon as any} size={22} color={cfg.color} />
                </View>
                <View style={styles.channelInfo}>
                  <Text style={[styles.channelName, { color: colors.text }]}>#{item.name}</Text>
                  <Text style={[styles.channelDesc, { color: colors.textSecondary }]} numberOfLines={1}>
                    {item.description}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
              </Pressable>
            );
          }}
        />
      )}

      {/* Premium DM Banner */}
      <Pressable
        style={styles.dmBanner}
        onPress={() => router.push(isPremium ? '/chat/conversations' : '/premium')}
      >
        <LinearGradient colors={gradients.premium} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.dmBannerGradient}>
          <Ionicons name={isPremium ? 'chatbubbles' : 'diamond'} size={16} color="#FFF" />
          <Text style={styles.dmBannerText}>Messages privés</Text>
          {!isPremium && (
            <View style={styles.dmBannerBadge}>
              <Text style={styles.dmBannerBadgeText}>PRO</Text>
            </View>
          )}
        </LinearGradient>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: spacing.xl, paddingBottom: spacing.md },
  title: { fontSize: fontSize['3xl'], fontWeight: '800', letterSpacing: -0.5 },
  subtitle: { fontSize: fontSize.md, marginTop: spacing.xs },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xl },
  channelCard: { flexDirection: 'row', alignItems: 'center', borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.sm, gap: spacing.md },
  channelIcon: { width: 48, height: 48, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  channelInfo: { flex: 1 },
  channelName: { fontSize: fontSize.md, fontWeight: '600' },
  channelDesc: { fontSize: fontSize.sm, marginTop: 3 },
  dmBanner: { margin: spacing.xl, marginBottom: spacing.lg, borderRadius: radius.lg, overflow: 'hidden' },
  dmBannerGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: spacing.lg, gap: spacing.sm },
  dmBannerText: { color: '#FFFFFF', fontSize: fontSize.md, fontWeight: '600' },
  dmBannerBadge: { backgroundColor: 'rgba(255,255,255,0.25)', paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.sm },
  dmBannerBadgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
});
