import { supabase } from './supabase';
import * as FileSystem from 'expo-file-system/legacy';
import { decode } from 'base64-arraybuffer';

export async function uploadPerformance(
  videoUri: string,
  userId: string,
  exerciseId: string,
): Promise<{ performanceId: string; videoUrl: string }> {
  const timestamp = Date.now();
  const filePath = `${userId}/${exerciseId}_${timestamp}.mp4`;

  // Read file as base64 and convert to ArrayBuffer
  const base64 = await FileSystem.readAsStringAsync(videoUri, {
    encoding: 'base64',
  });

  // Upload to Supabase Storage
  const { data: uploadData, error: uploadError } = await supabase.storage
    .from('performances')
    .upload(filePath, decode(base64), {
      contentType: 'video/mp4',
      upsert: false,
    });

  if (uploadError) throw new Error(`Upload échoué: ${uploadError.message}`);

  // Get public URL
  const { data: urlData } = supabase.storage
    .from('performances')
    .getPublicUrl(filePath);

  const videoUrl = urlData.publicUrl;

  // Insert performance record
  const { data: perfData, error: perfError } = await supabase
    .from('performances')
    .insert({
      user_id: userId,
      exercise_id: exerciseId,
      value: 0, // Will be updated by AI analysis
      video_url: videoUrl,
      status: 'pending',
    })
    .select('id')
    .single();

  if (perfError) throw new Error(`Enregistrement échoué: ${perfError.message}`);

  return {
    performanceId: perfData.id,
    videoUrl,
  };
}
