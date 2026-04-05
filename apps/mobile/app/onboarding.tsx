import { useState, useRef } from 'react';
import { StyleSheet, View, Text, Pressable, Dimensions, FlatList } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { gradients } from '@/constants/Theme';

const { width } = Dimensions.get('window');

const SLIDES = [
  {
    icon: 'videocam',
    color: '#FF6B35',
    title: 'Filme tes performances',
    desc: 'Enregistre tes exercices de street workout directement depuis l\'app. Pull-ups, muscle-ups, front lever — tout y passe.',
  },
  {
    icon: 'sparkles',
    color: '#8B5CF6',
    title: 'L\'IA analyse ta forme',
    desc: 'Notre intelligence artificielle évalue ta technique sur 5 critères et te donne un score de 1 à 10 avec des conseils personnalisés.',
  },
  {
    icon: 'trophy',
    color: '#F59E0B',
    title: 'Prouve ton niveau',
    desc: 'Accumule des points, monte en niveau de Bronze à Légende, débloque des badges et défie la communauté.',
  },
];

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const handleNext = () => {
    if (currentIndex < SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
    } else {
      finishOnboarding();
    }
  };

  const finishOnboarding = async () => {
    await AsyncStorage.setItem('onboarding_done', 'true');
    router.replace('/(tabs)');
  };

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={SLIDES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => {
          const idx = Math.round(e.nativeEvent.contentOffset.x / width);
          setCurrentIndex(idx);
        }}
        keyExtractor={(_, i) => String(i)}
        renderItem={({ item }) => (
          <View style={[styles.slide, { paddingTop: insets.top + 80 }]}>
            <View style={[styles.iconCircle, { backgroundColor: item.color + '15' }]}>
              <Ionicons name={item.icon as any} size={56} color={item.color} />
            </View>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.desc}>{item.desc}</Text>
          </View>
        )}
      />

      <View style={[styles.footer, { paddingBottom: insets.bottom + 20 }]}>
        {/* Dots */}
        <View style={styles.dots}>
          {SLIDES.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                { backgroundColor: i === currentIndex ? '#FF6B35' : 'rgba(0,0,0,0.15)' },
                i === currentIndex && styles.dotActive,
              ]}
            />
          ))}
        </View>

        {/* Buttons */}
        <Pressable onPress={handleNext}>
          <LinearGradient colors={gradients.orange} style={styles.nextButton}>
            <Text style={styles.nextText}>
              {currentIndex === SLIDES.length - 1 ? 'C\'est parti !' : 'Suivant'}
            </Text>
            <Ionicons name={currentIndex === SLIDES.length - 1 ? 'rocket' : 'arrow-forward'} size={20} color="#FFF" />
          </LinearGradient>
        </Pressable>

        {currentIndex < SLIDES.length - 1 && (
          <Pressable onPress={finishOnboarding} style={styles.skipButton}>
            <Text style={styles.skipText}>Passer</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F7' },
  slide: { width, alignItems: 'center', paddingHorizontal: 40 },
  iconCircle: { width: 120, height: 120, borderRadius: 60, alignItems: 'center', justifyContent: 'center', marginBottom: 40 },
  title: { color: '#1A1A2E', fontSize: 28, fontWeight: '800', textAlign: 'center', letterSpacing: -0.5 },
  desc: { color: 'rgba(0,0,0,0.5)', fontSize: 16, textAlign: 'center', lineHeight: 24, marginTop: 16, maxWidth: 300 },
  footer: { paddingHorizontal: 40, gap: 16 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  dotActive: { width: 24 },
  nextButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 56, borderRadius: 16, gap: 8 },
  nextText: { color: '#FFF', fontSize: 17, fontWeight: '700' },
  skipButton: { alignItems: 'center', paddingVertical: 12 },
  skipText: { color: 'rgba(255,255,255,0.4)', fontSize: 15 },
});
