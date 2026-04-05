import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { encodeBase64 } from 'https://deno.land/std@0.224.0/encoding/base64.ts';

const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY')!;
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface GeminiAnalysis {
  score: number;
  feedback: string;
  criteria: {
    range_of_motion: number;
    body_control: number;
    smoothness: number;
    form: number;
    finish: number;
  };
  reps_or_seconds: number;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // Manual JWT verification (since we disable Supabase gateway JWT check)
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(
        JSON.stringify({ error: 'Missing authorization' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    // Verify the user exists by checking the token with Supabase
    const userClient = createClient(SUPABASE_URL, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: authError } = await userClient.auth.getUser();
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Invalid token' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const { performanceId } = await req.json();

    if (!performanceId) {
      return new Response(
        JSON.stringify({ error: 'performanceId is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Fetch performance + exercise info
    const { data: perf, error: perfError } = await supabase
      .from('performances')
      .select('*, exercises(name, category, difficulty)')
      .eq('id', performanceId)
      .single();

    if (perfError || !perf) {
      return new Response(
        JSON.stringify({ error: 'Performance not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const exercise = perf.exercises;
    const videoUrl = perf.video_url;

    // Download video
    const videoResponse = await fetch(videoUrl);
    const videoBuffer = await videoResponse.arrayBuffer();
    const videoBase64 = encodeBase64(new Uint8Array(videoBuffer));

    // Call Gemini API with video
    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  inlineData: {
                    mimeType: 'video/mp4',
                    data: videoBase64,
                  },
                },
                {
                  text: `Tu es un coach expert en calisthenics et street workout. Analyse cette vidéo d'un(e) ${exercise.name} (catégorie: ${exercise.category}, difficulté: ${exercise.difficulty}).

Évalue la qualité du mouvement sur ces critères (note de 1 à 10 chacun) :
1. range_of_motion : amplitude complète du mouvement
2. body_control : contrôle du corps et stabilité
3. smoothness : fluidité et enchaînement
4. form : technique correcte (pas de kipping, balancement excessif, etc.)
5. finish : position finale propre

${exercise.category === 'Sets & Reps' ? 'Compte aussi le nombre de répétitions effectuées.' : ''}
${exercise.category === 'Statique' ? 'Estime aussi le nombre de secondes de maintien.' : ''}
${exercise.category === 'Dynamique' ? 'Évalue si le mouvement est réussi (compte 1 si oui, 0 si non).' : ''}

Réponds UNIQUEMENT avec du JSON valide dans ce format exact :
{
  "score": <note globale de 1 à 10>,
  "feedback": "<2-3 phrases en français avec des conseils spécifiques>",
  "criteria": {
    "range_of_motion": <1-10>,
    "body_control": <1-10>,
    "smoothness": <1-10>,
    "form": <1-10>,
    "finish": <1-10>
  },
  "reps_or_seconds": <nombre de reps ou secondes détectées>
}`,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 1024,
          },
        }),
      },
    );

    const geminiData = await geminiResponse.json();
    console.log('Gemini status:', geminiResponse.status);
    console.log('Gemini response:', JSON.stringify(geminiData).substring(0, 1000));
    const responseText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || '';
    console.log('Gemini text:', responseText.substring(0, 500));

    // Parse JSON from response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    let analysis: GeminiAnalysis;

    if (jsonMatch) {
      analysis = JSON.parse(jsonMatch[0]);

      // Validate and clamp scores
      analysis.score = Math.max(1, Math.min(10, Math.round(analysis.score)));
      if (analysis.criteria) {
        for (const key of Object.keys(analysis.criteria) as (keyof typeof analysis.criteria)[]) {
          analysis.criteria[key] = Math.max(1, Math.min(10, Math.round(analysis.criteria[key])));
        }
      }
      analysis.reps_or_seconds = Math.max(0, Math.round(analysis.reps_or_seconds));
    } else {
      // Fallback if parsing fails — mark as rejected
      analysis = {
        score: 0,
        feedback: 'Analyse impossible. Assure-toi que la vidéo montre clairement l\'exercice en entier et réessaie.',
        criteria: { range_of_motion: 0, body_control: 0, smoothness: 0, form: 0, finish: 0 },
        reps_or_seconds: 0,
      };
    }

    // Calculate points from point_tiers
    const { data: tiers } = await supabase
      .from('point_tiers')
      .select('threshold, points_awarded')
      .eq('exercise_id', perf.exercise_id)
      .order('threshold', { ascending: false });

    let pointsEarned = 0;
    if (tiers && analysis.reps_or_seconds > 0) {
      for (const tier of tiers) {
        if (analysis.reps_or_seconds >= tier.threshold) {
          pointsEarned = tier.points_awarded;
          break;
        }
      }
    }

    // Apply score multiplier (bad form = fewer points)
    const scoreMultiplier = Math.max(0.3, analysis.score / 10);
    pointsEarned = Math.round(pointsEarned * scoreMultiplier);

    // Update performance record
    const { error: updateError } = await supabase
      .from('performances')
      .update({
        value: analysis.reps_or_seconds,
        ai_score: analysis.score,
        ai_feedback: JSON.stringify(analysis),
        points_earned: pointsEarned,
        status: analysis.score === 0 ? 'rejected' : analysis.score >= 4 ? 'validated' : 'rejected',
      })
      .eq('id', performanceId);

    if (updateError) {
      console.error('Update error:', JSON.stringify(updateError));
    } else {
      console.log('Performance updated successfully:', performanceId);
    }

    // Update user total points
    if (pointsEarned > 0) {
      const pointsColumn =
        exercise.category === 'Sets & Reps' ? 'points_sets_reps' :
        exercise.category === 'Dynamique' ? 'points_dynamic' :
        'points_static';

      await supabase.rpc('increment_points', {
        user_id: perf.user_id,
        points: pointsEarned,
        category_column: pointsColumn,
      });
    }

    return new Response(
      JSON.stringify({
        score: analysis.score,
        feedback: analysis.feedback,
        criteria: analysis.criteria,
        points_earned: pointsEarned,
        reps_or_seconds: analysis.reps_or_seconds,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  } catch (err) {
    console.error('Error:', err);
    return new Response(
      JSON.stringify({ error: (err as Error).message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  }
});
