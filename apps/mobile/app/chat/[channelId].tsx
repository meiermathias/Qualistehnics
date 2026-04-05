import { useState, useEffect, useRef, useCallback } from 'react';
import {
  StyleSheet, View, Text, FlatList, TextInput, Pressable,
  KeyboardAvoidingView, Platform, ActivityIndicator, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Colors from '@/constants/Colors';
import { spacing, radius, fontSize } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';
import { useAuth } from '@/components/AuthProvider';
import { supabase } from '@/lib/supabase';

interface Message {
  id: string;
  user_id: string;
  content: string;
  created_at: string;
  profiles?: { username: string };
}

export default function ChannelScreen() {
  const { channelId, channelName } = useLocalSearchParams<{ channelId: string; channelName: string }>();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  // Fetch messages
  useEffect(() => {
    if (!channelId) return;

    (async () => {
      const { data } = await supabase
        .from('messages')
        .select('*, profiles(username)')
        .eq('channel_id', channelId)
        .order('created_at', { ascending: true })
        .limit(100);

      if (data) setMessages(data as Message[]);
      setLoading(false);
    })();
  }, [channelId]);

  // Realtime subscription
  useEffect(() => {
    if (!channelId) return;

    const subscription = supabase
      .channel(`messages:${channelId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `channel_id=eq.${channelId}`,
      }, async (payload) => {
        // Fetch with profile info
        const { data } = await supabase
          .from('messages')
          .select('*, profiles(username)')
          .eq('id', payload.new.id)
          .single();

        if (data) {
          setMessages(prev => [...prev, data as Message]);
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [channelId]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [messages.length]);

  const sanitize = (text: string) => text.replace(/<[^>]*>/g, '');

  const sendMessage = useCallback(async () => {
    if (!newMessage.trim() || !user || !channelId || sending) return;

    const content = sanitize(newMessage.trim());
    setNewMessage('');
    setSending(true);

    try {
      await supabase.from('messages').insert({
        channel_id: channelId,
        user_id: user.id,
        content,
      });
    } catch (err) {
      console.error('Send error:', err);
      setNewMessage(content); // Restore message on error
    } finally {
      setSending(false);
    }
  }, [newMessage, user, channelId, sending]);

  const REPORT_REASONS: { label: string; value: string }[] = [
    { label: 'Spam', value: 'spam' },
    { label: 'Harcèlement', value: 'harassment' },
    { label: 'Contenu inapproprié', value: 'inappropriate' },
    { label: 'Autre', value: 'other' },
  ];

  const handleReport = useCallback((messageId: string) => {
    Alert.alert(
      'Signaler le message',
      'Pour quelle raison souhaites-tu signaler ce message ?',
      [
        ...REPORT_REASONS.map((reason) => ({
          text: reason.label,
          onPress: async () => {
            try {
              await supabase.from('reports').insert({
                message_id: messageId,
                reported_by: user?.id,
                reason: reason.value,
              });
              Alert.alert('Merci', 'Signalement envoyé, nous allons examiner ce message.');
            } catch (err) {
              console.error('Report error:', err);
              Alert.alert('Erreur', 'Impossible d\'envoyer le signalement.');
            }
          },
        })),
        { text: 'Annuler', style: 'cancel' },
      ],
    );
  }, [user]);

  const formatTime = (dateStr: string) => {
    const d = new Date(dateStr);
    return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={0}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 8, backgroundColor: colors.surface }]}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <View style={styles.headerInfo}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>#{channelName}</Text>
        </View>
      </View>

      {/* Messages */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.tint} />
        </View>
      ) : messages.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="chatbubbles-outline" size={48} color={colors.textSecondary} />
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            Aucun message. Sois le premier !
          </Text>
        </View>
      ) : (
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messagesList}
          showsVerticalScrollIndicator={false}
          renderItem={({ item, index }) => {
            const isMe = item.user_id === user?.id;
            const username = item.profiles?.username || 'Inconnu';
            // Date separator
            const msgDate = new Date(item.created_at).toDateString();
            const prevDate = index > 0 ? new Date(messages[index - 1].created_at).toDateString() : null;
            const showDateSep = index === 0 || msgDate !== prevDate;
            const formatDate = (d: string) => {
              const date = new Date(d);
              const today = new Date().toDateString();
              const yesterday = new Date(Date.now() - 86400000).toDateString();
              if (date.toDateString() === today) return "Aujourd'hui";
              if (date.toDateString() === yesterday) return 'Hier';
              return `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getFullYear()}`;
            };
            return (
              <>
                {showDateSep && (
                  <View style={styles.dateSeparator}>
                    <View style={[styles.dateLine, { backgroundColor: colors.border }]} />
                    <Text style={[styles.dateText, { color: colors.textSecondary, backgroundColor: colors.background }]}>{formatDate(item.created_at)}</Text>
                    <View style={[styles.dateLine, { backgroundColor: colors.border }]} />
                  </View>
                )}
              <Pressable
                style={[styles.messageBubbleWrapper, isMe && styles.messageBubbleWrapperMe]}
                onLongPress={!isMe ? () => handleReport(item.id) : undefined}
                delayLongPress={500}
              >
                {!isMe && (
                  <View style={[styles.avatarSmall, { backgroundColor: colors.tint }]}>
                    <Text style={styles.avatarSmallText}>{username[0].toUpperCase()}</Text>
                  </View>
                )}
                <View style={[
                  styles.messageBubble,
                  isMe
                    ? { backgroundColor: colors.tint }
                    : { backgroundColor: colors.card },
                ]}>
                  {!isMe && (
                    <Text style={[styles.messageUsername, { color: colors.tint }]}>{username}</Text>
                  )}
                  <Text style={[styles.messageText, { color: isMe ? '#FFF' : colors.text }]}>
                    {item.content}
                  </Text>
                  <Text style={[styles.messageTime, { color: isMe ? 'rgba(255,255,255,0.6)' : colors.textSecondary }]}>
                    {formatTime(item.created_at)}
                  </Text>
                </View>
              </Pressable>
              </>
            );
          }}
        />
      )}

      {/* Input */}
      <View style={[styles.inputBar, { paddingBottom: insets.bottom + 8, backgroundColor: colors.surface, borderTopColor: colors.border }]}>
        <TextInput
          style={[styles.textInput, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
          placeholder="Écris un message..."
          placeholderTextColor={colors.textSecondary}
          value={newMessage}
          onChangeText={setNewMessage}
          multiline
          maxLength={500}
          onSubmitEditing={sendMessage}
          returnKeyType="send"
        />
        <Pressable
          onPress={sendMessage}
          style={[styles.sendButton, { backgroundColor: newMessage.trim() ? colors.tint : colors.borderLight }]}
          disabled={!newMessage.trim() || sending}
        >
          <Ionicons name="send" size={18} color={newMessage.trim() ? '#FFF' : colors.textSecondary} />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.lg, paddingBottom: spacing.md, gap: spacing.md, borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.05)' },
  backButton: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  headerInfo: { flex: 1 },
  headerTitle: { fontSize: fontSize.lg, fontWeight: '700' },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md },
  emptyText: { fontSize: fontSize.md, fontWeight: '500' },
  dateSeparator: { flexDirection: 'row', alignItems: 'center', marginVertical: spacing.md, gap: spacing.sm },
  dateLine: { flex: 1, height: 1 },
  dateText: { fontSize: fontSize.xs, fontWeight: '600', paddingHorizontal: spacing.sm },
  messagesList: { padding: spacing.lg, paddingBottom: spacing.sm },
  messageBubbleWrapper: { flexDirection: 'row', marginBottom: spacing.sm, alignItems: 'flex-end', gap: spacing.sm },
  messageBubbleWrapperMe: { justifyContent: 'flex-end' },
  avatarSmall: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  avatarSmallText: { color: '#FFF', fontSize: 12, fontWeight: '700' },
  messageBubble: { maxWidth: '75%', borderRadius: radius.lg, padding: spacing.md, paddingBottom: spacing.sm },
  messageUsername: { fontSize: fontSize.xs, fontWeight: '700', marginBottom: 2 },
  messageText: { fontSize: fontSize.md, lineHeight: 22 },
  messageTime: { fontSize: 10, marginTop: spacing.xs, alignSelf: 'flex-end' },
  inputBar: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: spacing.lg, paddingTop: spacing.sm, gap: spacing.sm, borderTopWidth: 1 },
  textInput: { flex: 1, borderRadius: radius.xl, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm + 2, fontSize: fontSize.md, maxHeight: 100, borderWidth: 1 },
  sendButton: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
});
