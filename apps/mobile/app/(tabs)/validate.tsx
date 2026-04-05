import { StyleSheet, View, Text, FlatList, Pressable, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useState } from 'react';
import { router } from 'expo-router';

import Colors from '@/constants/Colors';
import { spacing, radius, fontSize, shadows, gradients } from '@/constants/Theme';
import { CATEGORY_CONFIG } from '@/constants/GameConfig';
import { useColorScheme } from '@/components/useColorScheme';
import { useExercises, type Exercise } from '@/hooks/useExercises';
import { useValidationLimit } from '@/hooks/useValidationLimit';

const CATEGORIES = ['Sets & Reps', 'Dynamique', 'Statique'] as const;

export default function ValidateScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const isDark = colorScheme === 'dark';
  const insets = useSafeAreaInsets();
  const [selectedCategory, setSelectedCategory] = useState<string>('Sets & Reps');
  const { exercises, loading } = useExercises();
  const { canValidate, remaining, isPremium, limit } = useValidationLimit();

  const filteredExercises = exercises.filter(e => e.category === selectedCategory);
  const config = CATEGORY_CONFIG[selectedCategory];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={isDark ? ['#1A1A2E', '#0F0F1A'] : [config.color, config.gradient[1]]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + 12 }]}
      >
        <View style={styles.headerContent}>
          <Ionicons name="scan-circle" size={32} color="rgba(255,255,255,0.9)" />
          <Text style={styles.headerTitle}>Valider une perf</Text>
          <Text style={styles.headerSubtitle}>Choisis un exercice et filme ta performance</Text>
        </View>
      </LinearGradient>

      <View style={styles.tabsContainer}>
        {CATEGORIES.map((cat) => {
          const isSelected = selectedCategory === cat;
          const catConfig = CATEGORY_CONFIG[cat];
          return (
            <Pressable
              key={cat}
              onPress={() => setSelectedCategory(cat)}
              style={[styles.tab, { backgroundColor: isSelected ? catConfig.color + '15' : 'transparent', borderBottomColor: isSelected ? catConfig.color : 'transparent' }]}
            >
              <Ionicons name={catConfig.icon as any} size={18} color={isSelected ? catConfig.color : colors.textSecondary} />
              <Text style={[styles.tabText, { color: isSelected ? catConfig.color : colors.textSecondary }, isSelected && styles.tabTextActive]}>{cat}</Text>
            </Pressable>
          );
        })}
      </View>

      {/* Free tier limit banner */}
      {!isPremium && (
        <View style={[styles.limitBanner, { backgroundColor: canValidate ? colors.tintLight : colors.error + '12' }]}>
          <Ionicons name={canValidate ? 'videocam-outline' : 'lock-closed'} size={16} color={canValidate ? colors.tint : colors.error} />
          <Text style={[styles.limitText, { color: canValidate ? colors.tint : colors.error }]}>
            {canValidate ? `${remaining}/${limit} validations restantes cette semaine` : 'Limite atteinte'}
          </Text>
          {!canValidate && (
            <Pressable onPress={() => router.push('/premium')}>
              <Text style={[styles.limitUpgrade, { color: colors.premium }]}>Passer Pro</Text>
            </Pressable>
          )}
        </View>
      )}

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
          renderItem={({ item }) => (
            <ExerciseRow exercise={item} colors={colors} canRecord={canValidate} />
          )}
        />
      )}
    </View>
  );
}

function ExerciseRow({ exercise, colors, canRecord }: { exercise: Exercise; colors: any; canRecord: boolean }) {
  const catConfig = CATEGORY_CONFIG[exercise.category];

  return (
    <Pressable style={[styles.exerciseRow, { backgroundColor: colors.card }, shadows.sm]} onPress={() => router.push(`/exercise/${exercise.id}`)}>
      <View style={[styles.exerciseIcon, { backgroundColor: catConfig.color + '12' }]}>
        <Ionicons name={catConfig.icon as any} size={22} color={catConfig.color} />
      </View>
      <View style={styles.exerciseInfo}>
        <View style={styles.exerciseNameRow}>
          <Text style={[styles.exerciseName, { color: colors.text }]}>{exercise.name}</Text>
          {exercise.is_premium && (
            <View style={[styles.proBadge, { backgroundColor: colors.premiumLight }]}>
              <Text style={[styles.proText, { color: colors.premium }]}>PRO</Text>
            </View>
          )}
        </View>
        <Text style={[styles.exerciseDifficulty, { color: colors.textSecondary }]}>{exercise.difficulty}</Text>
      </View>
      <Pressable onPress={() => canRecord ? router.push(`/record/${exercise.id}`) : router.push('/premium')}>
        <LinearGradient colors={canRecord ? catConfig.gradient : ['#9CA3AF', '#6B7280']} style={styles.recordBtn}>
          <Ionicons name={canRecord ? 'videocam' : 'lock-closed'} size={18} color="#FFF" />
        </LinearGradient>
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingBottom: spacing['2xl'], borderBottomLeftRadius: radius['2xl'], borderBottomRightRadius: radius['2xl'] },
  headerContent: { paddingHorizontal: spacing.xl, gap: spacing.xs },
  headerTitle: { fontSize: fontSize['2xl'], fontWeight: '800', color: '#FFFFFF', marginTop: spacing.sm, letterSpacing: -0.3 },
  headerSubtitle: { fontSize: fontSize.sm, color: 'rgba(255,255,255,0.7)', fontWeight: '500' },
  tabsContainer: { flexDirection: 'row', paddingHorizontal: spacing.lg, marginTop: spacing.lg, gap: spacing.xs },
  tab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.sm + 2, borderRadius: radius.md, borderBottomWidth: 2, gap: spacing.xs },
  tabText: { fontSize: fontSize.xs, fontWeight: '500' },
  tabTextActive: { fontWeight: '700' },
  limitBanner: { flexDirection: 'row', alignItems: 'center', marginHorizontal: spacing.lg, marginTop: spacing.md, padding: spacing.md, borderRadius: radius.md, gap: spacing.sm },
  limitText: { fontSize: fontSize.xs, fontWeight: '600', flex: 1 },
  limitUpgrade: { fontSize: fontSize.xs, fontWeight: '700' },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: { padding: spacing.xl, paddingBottom: 40 },
  exerciseRow: { flexDirection: 'row', alignItems: 'center', borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.sm, gap: spacing.md },
  exerciseIcon: { width: 48, height: 48, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  exerciseInfo: { flex: 1 },
  exerciseNameRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  exerciseName: { fontSize: fontSize.md, fontWeight: '600' },
  proBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: radius.sm },
  proText: { fontSize: 9, fontWeight: '800', letterSpacing: 0.5 },
  exerciseDifficulty: { fontSize: fontSize.xs, marginTop: 2, fontWeight: '500' },
  recordBtn: { width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
});
