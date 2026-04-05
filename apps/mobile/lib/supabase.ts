import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

const supabaseUrl = 'https://pstgjebiqybahsvdqxnz.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBzdGdqZWJpcXliYWhzdmRxeG56Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ3OTA4NzgsImV4cCI6MjA5MDM2Njg3OH0.dG33hSCWBvyKLm9hrLunDXwoEBoI6yPJBRuS-QuUtSw';

let storage: any = undefined;

if (Platform.OS !== 'web') {
  // AsyncStorage only works on native (iOS/Android)
  const AsyncStorage = require('@react-native-async-storage/async-storage').default;
  storage = AsyncStorage;
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    ...(storage ? { storage } : {}),
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
