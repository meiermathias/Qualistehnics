import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/components/AuthProvider';

export interface AppNotification {
  id: string;
  type: 'badge' | 'challenge' | 'level_up';
  title: string;
  message: string;
  timestamp: string;
}

export function useNotifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  useEffect(() => {
    if (!user) return;

    (async () => {
      const notifs: AppNotification[] = [];

      // Check for recently unlocked badges (last 7 days)
      const { data: recentBadges } = await supabase
        .from('user_badges')
        .select('badge_id, unlocked_at, badges(name)')
        .eq('user_id', user.id)
        .gte('unlocked_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())
        .order('unlocked_at', { ascending: false })
        .limit(5);

      if (recentBadges) {
        recentBadges.forEach((b: any) => {
          notifs.push({
            id: `badge-${b.badge_id}`,
            type: 'badge',
            title: 'Badge débloqué !',
            message: `Tu as obtenu le badge "${b.badges?.name}"`,
            timestamp: b.unlocked_at,
          });
        });
      }

      // Check for active challenges
      const { data: activeChallenges } = await supabase
        .from('challenges')
        .select('id, title')
        .gte('end_date', new Date().toISOString())
        .lte('start_date', new Date().toISOString())
        .limit(3);

      if (activeChallenges) {
        activeChallenges.forEach((c: any) => {
          notifs.push({
            id: `challenge-${c.id}`,
            type: 'challenge',
            title: 'Défi actif',
            message: c.title,
            timestamp: new Date().toISOString(),
          });
        });
      }

      setNotifications(notifs);
    })();
  }, [user]);

  return { notifications, count: notifications.length };
}
