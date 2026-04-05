import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/components/AuthProvider';
import { FREE_WEEKLY_LIMIT } from '@/constants/GameConfig';

export function useValidationLimit() {
  const { user } = useAuth();
  const [weeklyCount, setWeeklyCount] = useState(0);
  const [isPremium, setIsPremium] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    (async () => {
      // Check premium status
      const { data: profile } = await supabase
        .from('profiles')
        .select('is_premium')
        .eq('id', user.id)
        .single();

      setIsPremium(profile?.is_premium ?? false);

      // Count validations this week
      const weekStart = new Date();
      weekStart.setDate(weekStart.getDate() - weekStart.getDay());
      weekStart.setHours(0, 0, 0, 0);

      const { count } = await supabase
        .from('performances')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .gte('created_at', weekStart.toISOString());

      setWeeklyCount(count ?? 0);
      setLoading(false);
    })();
  }, [user]);

  const canValidate = isPremium || weeklyCount < FREE_WEEKLY_LIMIT;
  const remaining = Math.max(0, FREE_WEEKLY_LIMIT - weeklyCount);

  return { canValidate, remaining, weeklyCount, isPremium, limit: FREE_WEEKLY_LIMIT, loading };
}
