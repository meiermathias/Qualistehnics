import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { EXERCISES as FALLBACK_EXERCISES } from '@/constants/Exercises';

export interface Exercise {
  id: string;
  name: string;
  category: 'Sets & Reps' | 'Dynamique' | 'Statique';
  difficulty: string;
  description: string;
  icon: string;
  is_premium: boolean;
}

export function useExercises() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data, error } = await supabase
          .from('exercises')
          .select('*')
          .order('category')
          .order('difficulty');

        if (data && data.length > 0) {
          setExercises(data as Exercise[]);
        } else {
          // Fallback to local data
          setExercises(FALLBACK_EXERCISES.map(e => ({
            ...e,
            is_premium: e.isPremium,
          })));
        }
      } catch {
        setExercises(FALLBACK_EXERCISES.map(e => ({
          ...e,
          is_premium: e.isPremium,
        })));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return { exercises, loading };
}
