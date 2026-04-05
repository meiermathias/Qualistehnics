import { StyleSheet, View, Text, FlatList, Pressable, ActivityIndicator, TextInput } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useState } from 'react';
import { router } from 'expo-router';

import Colors from '@/constants/Colors';
import { spacing, radius, fontSize, shadows, gradients } from '@/constants/Theme';
import { useColorScheme } from '@/components/useColorScheme';
import { useExercises, type Exercise } from '@/hooks/useExercises';

const CATEGORIES = ['Tous', 'Sets & Reps', 'Dynamique', 'Statique'] as const;

const DIFFICULTY_COLORS: Record<string, string> = {
  'Débutant': '#10B981',
  'Intermédiaire': '#3B82F6',
  'Avancé': '#F59E0B',
  'Expert': '#EF4444',
  'Elite': '#8B5CF6',
};

export default function TutorialsScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();
  const [selectedCategory, setSelectedCategory] = useState<string>('Tous');
  const [search, setSearch] = useState('');
  const { exercises, loading } = useExercises();

  const filteredExercises = exercises.filter(e => {
    const matchCategory = selectedCategory === 'Tous' || e.category === selectedCategory;
    const matchSearch = !search || e.name.toLowerCase().includes(search.toLowerCase());
    return matchCategory && matchSearch;
  });

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Text style={[styles.title, { color: colors.text }]}>Tutoriels</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Apprends la technique parfaite</Text>
      </View>

      {/* Search */}
      <View style={[styles.searchBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Ionicons name="search" size={18} color={colors.textSecondary} />
        <TextInput
          style={[styles.searchInput, { color: colors.text }]}
          placeholder="Rechercher un exercice..."
          placeholderTextColor={colors.textSecondary}
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <Pressable onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color={colors.textSecondary} />
          </Pressable>
        )}
      </View>

      <View style={styles.filterContainer}>
        <FlatList
          horizontal
          data={CATEGORIES}
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
          renderItem={({ item: cat }) => {
            const isSelected = selectedCategory === cat;
            return (
              <Pressable onPress={() => setSelectedCategory(cat)}>
                {isSelected ? (
                  <LinearGradient colors={gradients.orange} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.filterChip}>
                    <Text style={styles.filterTextActive}>{cat}</Text>
                  </LinearGradient>
                ) : (
                  <View style={[styles.filterChip, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}>
                    <Text style={[styles.filterText, { color: colors.textSecondary }]}>{cat}</Text>
                  </View>
                )}
              </Pressable>
            );
          }}
        />
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.tint} />
        </View>
      ) : (
        <FlatList
          data={filteredExercises}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => <ExerciseCard exercise={item} colors={colors} isDark={isDark} />}
        />
      )}
    </View>
  );
}

function ExerciseCard({ exercise, colors, isDark }: { exercise: Exercise; colors: any; isDark: boolean }) {
  const diffColor = DIFFICULTY_COLORS[exercise.difficulty] || colors.tint;

  return (
    <Pressable style={[styles.card, { backgroundColor: colors.card }, shadows.sm]} onPress={() => router.push(`/exercise/${exercise.id}`)}>
      <View style={[styles.thumbnail, { backgroundColor: isDark ? '#1E2545' : '#F3F4F6' }]}>
        <Ionicons name="play-circle" size={36} color={colors.tint} />
        {exercise.is_premium && (
          <LinearGradient colors={gradients.premium} style={styles.premiumBadge}>
            <Ionicons name="diamond" size={10} color="#FFF" />
            <Text style={styles.premiumText}>PRO</Text>
          </LinearGradient>
        )}
      </View>
      <View style={styles.cardBody}>
        <View style={styles.cardTop}>
          <Text style={[styles.cardTitle, { color: colors.text }]} numberOfLines={1}>{exercise.name}</Text>
          <View style={[styles.diffBadge, { backgroundColor: diffColor + '18' }]}>
            <Text style={[styles.diffText, { color: diffColor }]}>{exercise.difficulty}</Text>
          </View>
        </View>
        <Text style={[styles.cardCategory, { color: colors.textSecondary }]}>{exercise.category}</Text>
        <Text style={[styles.cardDesc, { color: colors.textSecondary }]} numberOfLines={2}>{exercise.description}</Text>
        <View style={styles.cardFooter}>
          <View style={[styles.watchButton, { backgroundColor: colors.tintLight }]}>
            <Ionicons name="play" size={14} color={colors.tint} />
            <Text style={[styles.watchText, { color: colors.tint }]}>Voir le tuto</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: spacing.xl, paddingBottom: spacing.sm },
  title: { fontSize: fontSize['3xl'], fontWeight: '800', letterSpacing: -0.5 },
  subtitle: { fontSize: fontSize.md, marginTop: spacing.xs },
  searchBar: { flexDirection: 'row', alignItems: 'center', marginHorizontal: spacing.xl, marginTop: spacing.sm, paddingHorizontal: spacing.md, height: 44, borderRadius: radius.md, borderWidth: 1, gap: spacing.sm },
  searchInput: { flex: 1, fontSize: fontSize.sm, height: '100%' },
  filterContainer: { marginTop: spacing.sm },
  filterRow: { paddingHorizontal: spacing.xl, gap: spacing.sm, paddingBottom: spacing.md },
  filterChip: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm + 2, borderRadius: radius.full },
  filterText: { fontSize: fontSize.sm, fontWeight: '600' },
  filterTextActive: { fontSize: fontSize.sm, fontWeight: '700', color: '#FFFFFF' },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: { paddingHorizontal: spacing.xl, paddingBottom: 40 },
  card: { borderRadius: radius.lg, marginBottom: spacing.md, overflow: 'hidden' },
  thumbnail: { height: 140, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  premiumBadge: { position: 'absolute', top: spacing.sm, right: spacing.sm, flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: radius.sm, gap: 4 },
  premiumText: { fontSize: 10, fontWeight: '800', color: '#FFFFFF', letterSpacing: 0.5 },
  cardBody: { padding: spacing.lg },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.xs },
  cardTitle: { fontSize: fontSize.lg, fontWeight: '700', flex: 1, marginRight: spacing.sm },
  diffBadge: { paddingHorizontal: spacing.sm, paddingVertical: 3, borderRadius: radius.sm },
  diffText: { fontSize: fontSize.xs, fontWeight: '700' },
  cardCategory: { fontSize: fontSize.xs, fontWeight: '500', marginBottom: spacing.sm, textTransform: 'uppercase', letterSpacing: 0.5 },
  cardDesc: { fontSize: fontSize.sm, lineHeight: 20, marginBottom: spacing.md },
  cardFooter: { flexDirection: 'row' },
  watchButton: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.sm, gap: spacing.xs },
  watchText: { fontSize: fontSize.sm, fontWeight: '600' },
});
