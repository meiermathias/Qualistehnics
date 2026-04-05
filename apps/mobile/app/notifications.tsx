import { StyleSheet, View, Text, FlatList, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import Colors from '@/constants/Colors';
import { spacing, radius, fontSize, shadows } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';
import { useNotifications, type AppNotification } from '@/hooks/useNotifications';

const NOTIF_CONFIG: Record<string, { icon: string; color: string }> = {
  badge: { icon: 'ribbon', color: '#FF6B35' },
  challenge: { icon: 'trophy', color: '#EF4444' },
  level_up: { icon: 'arrow-up-circle', color: '#10B981' },
};

export default function NotificationsScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const insets = useSafeAreaInsets();
  const { notifications } = useNotifications();

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}min`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h`;
    const days = Math.floor(hours / 24);
    return `${days}j`;
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Notifications</Text>
        <View style={{ width: 40 }} />
      </View>

      {notifications.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="notifications-off-outline" size={48} color={colors.textSecondary} />
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>Aucune notification</Text>
        </View>
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={n => n.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const cfg = NOTIF_CONFIG[item.type] || NOTIF_CONFIG.badge;
            return (
              <View style={[styles.notifRow, { backgroundColor: colors.card }, shadows.sm]}>
                <View style={[styles.notifIcon, { backgroundColor: cfg.color + '15' }]}>
                  <Ionicons name={cfg.icon as any} size={20} color={cfg.color} />
                </View>
                <View style={styles.notifContent}>
                  <Text style={[styles.notifTitle, { color: colors.text }]}>{item.title}</Text>
                  <Text style={[styles.notifMessage, { color: colors.textSecondary }]}>{item.message}</Text>
                </View>
                <Text style={[styles.notifTime, { color: colors.textSecondary }]}>{timeAgo(item.timestamp)}</Text>
              </View>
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
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md },
  emptyText: { fontSize: fontSize.md },
  list: { paddingHorizontal: spacing.lg, paddingBottom: 40 },
  notifRow: { flexDirection: 'row', alignItems: 'center', borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.sm, gap: spacing.md },
  notifIcon: { width: 40, height: 40, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  notifContent: { flex: 1 },
  notifTitle: { fontSize: fontSize.md, fontWeight: '600' },
  notifMessage: { fontSize: fontSize.sm, marginTop: 2 },
  notifTime: { fontSize: fontSize.xs },
});
