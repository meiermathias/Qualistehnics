import React, { useState, useCallback } from 'react';
import { StyleSheet, View, Text, Pressable, Platform, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';

import { EXERCISES } from '@/constants/Exercises';
import { MAX_VIDEO_DURATION } from '@/constants/GameConfig';

export default function RecordScreen() {
  const { exerciseId } = useLocalSearchParams<{ exerciseId: string }>();
  const exercise = EXERCISES.find(e => e.id === exerciseId);
  const insets = useSafeAreaInsets();
  const [launching, setLaunching] = useState(false);

  const launchCamera = useCallback(async () => {
    if (launching) return;
    setLaunching(true);

    try {
      const cameraPermission = await ImagePicker.requestCameraPermissionsAsync();
      if (!cameraPermission.granted) {
        Alert.alert('Permission requise', 'Autorise l\'accès à la caméra dans Réglages pour filmer tes performances.');
        setLaunching(false);
        return;
      }

      const micPermission = await ImagePicker.requestMediaLibraryPermissionsAsync();

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: 'videos',
        videoMaxDuration: MAX_VIDEO_DURATION,
        videoQuality: ImagePicker.UIImagePickerControllerQualityType.Medium,
      });

      if (!result.canceled && result.assets[0]?.uri) {
        router.push({ pathname: '/record/review', params: { videoUri: result.assets[0].uri, exerciseId } });
      }
    } catch (err) {
      console.error('Camera error:', err);
      Alert.alert('Erreur', 'Impossible d\'ouvrir la caméra. Vérifie les permissions dans Réglages.');
    } finally {
      setLaunching(false);
    }
  }, [launching, exerciseId]);


  if (Platform.OS === 'web') {
    return (
      <View style={[styles.container, styles.centered]}>
        <Ionicons name="phone-portrait-outline" size={48} color="#FF6B35" />
        <Text style={{ color: '#FFF', fontSize: 22, fontWeight: '700' }}>Utilise ton téléphone</Text>
        <Pressable onPress={() => router.back()} style={{ marginTop: 16, padding: 12 }}>
          <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 15 }}>Retour</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.container, styles.centered]}>
      {/* Header */}
      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <Pressable style={styles.topButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#1A1A2E" />
        </Pressable>
      </View>

      {/* Content */}
      <View style={styles.content}>
        <Text style={styles.exerciseIcon}>{exercise?.icon}</Text>
        <Text style={styles.exerciseName}>{exercise?.name || 'Exercice'}</Text>

        <View style={styles.tipCard}>
          <Ionicons name="information-circle" size={18} color="#FF8C5A" />
          <Text style={styles.tipText}>
            Place-toi face à la caméra. Assure-toi que ton corps entier est visible. Max {MAX_VIDEO_DURATION}s.
          </Text>
        </View>

        <Pressable onPress={launchCamera} disabled={launching} style={{ width: '100%' }}>
          <LinearGradient colors={['#FF6B35', '#E84545']} style={styles.recordButton}>
            <Ionicons name="videocam" size={24} color="#FFF" />
            <Text style={styles.recordText}>
              {launching ? 'Ouverture...' : 'Lancer la caméra'}
            </Text>
          </LinearGradient>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F7' },
  centered: { alignItems: 'center', justifyContent: 'center' },
  topBar: { position: 'absolute', top: 0, left: 0, right: 0, paddingHorizontal: 16, zIndex: 10 },
  topButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(0,0,0,0.06)', alignItems: 'center', justifyContent: 'center' },
  content: { alignItems: 'center', paddingHorizontal: 40, gap: 20 },
  exerciseIcon: { fontSize: 56 },
  exerciseName: { color: '#1A1A2E', fontSize: 24, fontWeight: '800', textAlign: 'center' },
  tipCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.05)', paddingHorizontal: 16, paddingVertical: 14, borderRadius: 12, gap: 10 },
  tipText: { color: 'rgba(0,0,0,0.6)', fontSize: 14, flex: 1, lineHeight: 20 },
  recordButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 56, borderRadius: 16, gap: 10 },
  recordText: { color: '#FFF', fontSize: 18, fontWeight: '700' },
});
