import { supabase } from './supabase';

interface AnalysisResult {
  score: number;
  feedback: string;
  criteria: Record<string, number>;
  points_earned: number;
}

export async function analyzePerformance(performanceId: string): Promise<AnalysisResult> {
  // Refresh session to ensure valid JWT
  await supabase.auth.refreshSession();

  const { data, error } = await supabase.functions.invoke('analyze-performance', {
    body: { performanceId },
  });

  if (error) throw new Error(`Analyse échouée: ${error.message}`);

  return data as AnalysisResult;
}
