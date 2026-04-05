import { useState, useEffect } from 'react';
import {
  StyleSheet, View, Text, FlatList, Pressable, ActivityIndicator, Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

import Colors from '@/constants/Colors';
import { spacing, radius, fontSize, shadows, gradients } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';
import { useAuth } from '@/components/AuthProvider';
import { supabase } from '@/lib/supabase';

interface Conversation {
  id: string;
  channel_id: string;
  other_user: {
    id: string;
    username: string;
    avatar_url: string | null;
  };
  last_message: string | null;
  last_message_at: string | null;
}

export default function ConversationsScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPremium, setIsPremium] = useState(false);

  useEffect(() => {
    if (!user) return;

    (async () => {
      // Check premium status
      const { data: profile } = await supabase
        .from('profiles')
        .select('is_premium')
        .eq('id', user.id)
        .single();

      if (!profile?.is_premium) {
        setIsPremium(false);
        setLoading(false);
        return;
      }

      setIsPremium(true);

      // Fetch private channels where user is a member
      const { data: memberships } = await supabase
        .from('channel_members')
        .select('channel_id')
        .eq('user_id', user.id);

      if (!memberships || memberships.length === 0) {
        setLoading(false);
        return;
      }

      const channelIds = memberships.map((m) => m.channel_id);

      const { data: channels } = await supabase
        .from('channels')
        .select('id, name')
        .in('id', channelIds)
        .eq('type', 'private');

      if (!channels || channels.length === 0) {
        setLoading(false);
        return;
      }

      // For each private channel, get the other member and the last message
      const convos: Conversation[] = [];

      for (const channel of channels) {
        // Get other member
        const { data: members } = await supabase
          .from('channel_members')
          .select('user_id')
          .eq('channel_id', channel.id)
          .neq('user_id', user.id)
          .limit(1);

        if (!members || members.length === 0) continue;

        const otherUserId = members[0].user_id;

        // Get other user's profile
        const { data: otherProfile } = await supabase
          .from('profiles')
          .select('id, username, avatar_url')
          .eq('id', otherUserId)
          .single();

        if (!otherProfile) continue;

        // Get last message
        const { data: lastMsg } = await supabase
          .from('messages')
          .select('content, created_at')
          .eq('channel_id', channel.id)
          .order('created_at', { ascending: false })
          .limit(1);

        convos.push({
          id: channel.id,
          channel_id: channel.id,
          other_user: {
            id: otherProfile.id,
            username: otherProfile.username,
            avatar_url: otherProfile.avatar_url,
          },
          last_message: lastMsg?.[0]?.content ?? null,
          last_message_at: lastMsg?.[0]?.created_at ?? null,
        });
      }

      // Sort by most recent message
      convos.sort((a, b) => {
        if (!a.last_message_at) return 1;
        if (!b.last_message_at) return -1;
        return new Date(b.last_message_at).getTime() - new Date(a.last_message_at).getTime();
      });

      setConversations(convos);
      setLoading(false);
    })();
  }, [user]);

  const formatTime = (dateStr: string | null) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const now = new Date();
    const today = now.toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();

    if (d.toDateString() === today) {
      return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
    }
    if (d.toDateString() === yesterday) {
      return 'Hier';
    }
    return `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}`;
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 8, backgroundColor: colors.surface }]}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Messages privés</Text>
        <View style={{ width: 40 }} />
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.tint} />
        </View>
      ) : !isPremium ? (
        /* Paywall Banner */
        <View style={styles.paywallContainer}>
          <View style={[styles.paywallCard, { backgroundColor: colors.card }, shadows.md]}>
            <LinearGradient
              colors={gradients.premium}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.paywallIconContainer}
            >
              <Ionicons name="diamond" size={32} color="#FFF" />
            </LinearGradient>
            <Text style={[styles.paywallTitle, { color: colors.text }]}>
              Fonctionnalité Premium
            </Text>
            <Text style={[styles.paywallDesc, { color: colors.textSecondary }]}>
              Les messages privés sont réservés aux membres Premium. Passe à PRO pour discuter en privé avec la communauté !
            </Text>
            <Pressable onPress={() => router.push('/premium')}>
              <LinearGradient
                colors={gradients.premium}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.paywallButton}
              >
                <Ionicons name="diamond" size={16} color="#FFF" />
                <Text style={styles.paywallButtonText}>Devenir Premium</Text>
              </LinearGradient>
            </Pressable>
          </View>
        </View>
      ) : conversations.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="chatbubbles-outline" size={48} color={colors.textSecondary} />
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            Aucune conversation
          </Text>
          <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>
            Commence une discussion privée !
          </Text>
        </View>
      ) : (
        <FlatList
          data={conversations}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <Pressable
              style={[styles.conversationCard, { backgroundColor: colors.card }, shadows.sm]}
              onPress={() =>
                router.push({
                  pathname: '/chat/[channelId]',
                  params: { channelId: item.channel_id, channelName: item.other_user.username },
                })
              }
            >
              {item.other_user.avatar_url ? (
                <Image source={{ uri: item.other_user.avatar_url }} style={styles.avatar} />
              ) : (
                <View style={[styles.avatarPlaceholder, { backgroundColor: colors.tint }]}>
                  <Text style={styles.avatarLetter}>
                    {item.other_user.username[0].toUpperCase()}
                  </Text>
                </View>
              )}
              <View style={styles.conversationInfo}>
                <View style={styles.conversationHeader}>
                  <Text style={[styles.username, { color: colors.text }]} numberOfLines={1}>
                    {item.other_user.username}
                  </Text>
                  <Text style={[styles.time, { color: colors.textSecondary }]}>
                    {formatTime(item.last_message_at)}
                  </Text>
                </View>
                <Text style={[styles.lastMessage, { color: colors.textSecondary }]} numberOfLines={1}>
                  {item.last_message || 'Aucun message'}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
            </Pressable>
          )}
        />
      )}

      {/* FAB - New conversation */}
      {isPremium && !loading && (
        <Pressable
          style={[styles.fab, shadows.md]}
          onPress={() => router.push('/chat/new-conversation' as any)}
        >
          <LinearGradient colors={gradients.orange} style={styles.fabGradient}>
            <Ionicons name="create-outline" size={24} color="#FFF" />
          </LinearGradient>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  backButton: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: fontSize.xl, fontWeight: '700' },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  paywallContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.xl },
  paywallCard: {
    alignItems: 'center',
    borderRadius: radius.xl,
    padding: spacing['2xl'],
    gap: spacing.md,
    width: '100%',
  },
  paywallIconContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  paywallTitle: { fontSize: fontSize.xl, fontWeight: '800', textAlign: 'center' },
  paywallDesc: { fontSize: fontSize.md, textAlign: 'center', lineHeight: 22 },
  paywallButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing['2xl'],
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  paywallButtonText: { color: '#FFF', fontSize: fontSize.md, fontWeight: '700' },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  emptyText: { fontSize: fontSize.lg, fontWeight: '600' },
  emptySubtext: { fontSize: fontSize.md },
  list: { paddingHorizontal: spacing.xl, paddingTop: spacing.md, paddingBottom: spacing.xl },
  conversationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.sm,
    gap: spacing.md,
  },
  avatar: { width: 48, height: 48, borderRadius: 24 },
  avatarPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLetter: { color: '#FFF', fontSize: 18, fontWeight: '700' },
  conversationInfo: { flex: 1 },
  conversationHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  username: { fontSize: fontSize.md, fontWeight: '600', flex: 1 },
  time: { fontSize: fontSize.xs, marginLeft: spacing.sm },
  lastMessage: { fontSize: fontSize.sm, marginTop: 3 },
  fab: {
    position: 'absolute',
    bottom: spacing['2xl'],
    right: spacing.xl,
    borderRadius: 28,
    overflow: 'hidden',
  },
  fabGradient: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
