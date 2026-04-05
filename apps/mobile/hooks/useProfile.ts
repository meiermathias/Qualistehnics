import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/components/AuthProvider';

export interface Profile {
  id: string;
  username: string;
  avatar_url: string | null;
  total_points: number;
  points_sets_reps: number;
  points_dynamic: number;
  points_static: number;
  level: string;
  streak_current: number;
  streak_best: number;
  is_premium: boolean;
}

export interface UserBadge {
  badge_id: string;
  unlocked_at: string;
  badges: {
    id: string;
    name: string;
    description: string;
    icon: string;
    condition_type: string;
    is_premium: boolean;
  };
}

export function useProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [badges, setBadges] = useState<UserBadge[]>([]);
  const [allBadges, setAllBadges] = useState<any[]>([]);
  const [perfCount, setPerfCount] = useState(0);
  const [rank, setRank] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async () => {
    if (!user) {
      setProfile(null);
      setLoading(false);
      return;
    }

    try {
      // Fetch profile
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (profileData) setProfile(profileData as Profile);

      // Fetch user badges
      const { data: userBadges } = await supabase
        .from('user_badges')
        .select('*, badges(*)')
        .eq('user_id', user.id);

      if (userBadges) setBadges(userBadges as UserBadge[]);

      // Fetch all badges
      const { data: allBadgesData } = await supabase
        .from('badges')
        .select('*');

      if (allBadgesData) setAllBadges(allBadgesData);

      // Count validated performances
      const { count } = await supabase
        .from('performances')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('status', 'validated');

      setPerfCount(count ?? 0);

      // Get rank (position in leaderboard)
      if (profileData) {
        const { count: higherCount } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .gt('total_points', profileData.total_points);

        setRank((higherCount ?? 0) + 1);
      }
    } catch (err) {
      console.error('Error fetching profile:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  return { profile, badges, allBadges, perfCount, rank, loading, refetch: fetchProfile };
}
