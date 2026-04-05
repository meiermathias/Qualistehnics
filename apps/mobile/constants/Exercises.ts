export type ExerciseCategory = 'Sets & Reps' | 'Dynamique' | 'Statique';
export type Difficulty = 'Débutant' | 'Intermédiaire' | 'Avancé' | 'Expert' | 'Elite';

export interface Exercise {
  id: string;
  name: string;
  category: ExerciseCategory;
  difficulty: Difficulty;
  description: string;
  icon: string;
  isPremium: boolean;
}

export const EXERCISES: Exercise[] = [
  // Sets & Reps
  {
    id: 'pull-ups',
    name: 'Pull-ups',
    category: 'Sets & Reps',
    difficulty: 'Débutant',
    description: 'Traction à la barre en prise pronation. Le mouvement de base du street workout.',
    icon: '💪',
    isPremium: false,
  },
  {
    id: 'chin-ups',
    name: 'Chin-ups',
    category: 'Sets & Reps',
    difficulty: 'Débutant',
    description: 'Traction en prise supination. Engage davantage les biceps.',
    icon: '💪',
    isPremium: false,
  },
  {
    id: 'dips',
    name: 'Dips',
    category: 'Sets & Reps',
    difficulty: 'Débutant',
    description: 'Mouvement de poussée aux barres parallèles. Travaille triceps et pectoraux.',
    icon: '🏋️',
    isPremium: false,
  },
  {
    id: 'push-ups',
    name: 'Push-ups',
    category: 'Sets & Reps',
    difficulty: 'Débutant',
    description: 'Pompes classiques au sol. Exercice fondamental de poussée.',
    icon: '🫸',
    isPremium: false,
  },
  {
    id: 'pistol-squats',
    name: 'Pistol Squats',
    category: 'Sets & Reps',
    difficulty: 'Avancé',
    description: 'Squat sur une jambe. Requiert force, équilibre et mobilité.',
    icon: '🦵',
    isPremium: false,
  },
  {
    id: 'handstand-push-ups',
    name: 'Handstand Push-ups',
    category: 'Sets & Reps',
    difficulty: 'Expert',
    description: 'Pompes en position d\'équilibre (ATR). Force de poussée verticale maximale.',
    icon: '🤸',
    isPremium: true,
  },

  // Dynamique
  {
    id: 'muscle-up',
    name: 'Muscle-up',
    category: 'Dynamique',
    difficulty: 'Intermédiaire',
    description: 'Transition de la traction au dip en un mouvement fluide. Le skill emblématique.',
    icon: '⚡',
    isPremium: false,
  },
  {
    id: 'kip-up',
    name: 'Kip-up',
    category: 'Dynamique',
    difficulty: 'Intermédiaire',
    description: 'Se relever du sol d\'un mouvement explosif. Agilité et explosivité.',
    icon: '🔥',
    isPremium: false,
  },
  {
    id: '360-pull-up',
    name: '360 Pull-up',
    category: 'Dynamique',
    difficulty: 'Expert',
    description: 'Pull-up avec rotation complète du corps. Trick spectaculaire.',
    icon: '🌀',
    isPremium: true,
  },
  {
    id: 'swing-180',
    name: 'Swing 180',
    category: 'Dynamique',
    difficulty: 'Avancé',
    description: 'Balancé avec demi-tour à la barre. Contrôle et timing.',
    icon: '🔄',
    isPremium: false,
  },
  {
    id: 'geinger',
    name: 'Geinger',
    category: 'Dynamique',
    difficulty: 'Elite',
    description: 'Lâcher de barre avec salto arrière et rattrapage. Trick de haut niveau.',
    icon: '🎯',
    isPremium: true,
  },

  // Statique
  {
    id: 'front-lever',
    name: 'Front Lever',
    category: 'Statique',
    difficulty: 'Avancé',
    description: 'Corps horizontal face au ciel, accroché à la barre. Force du dos extrême.',
    icon: '🧊',
    isPremium: false,
  },
  {
    id: 'back-lever',
    name: 'Back Lever',
    category: 'Statique',
    difficulty: 'Intermédiaire',
    description: 'Corps horizontal face au sol, accroché à la barre.',
    icon: '🔒',
    isPremium: false,
  },
  {
    id: 'planche',
    name: 'Planche',
    category: 'Statique',
    difficulty: 'Elite',
    description: 'Corps horizontal en appui sur les mains uniquement. Le graal de la force statique.',
    icon: '👑',
    isPremium: true,
  },
  {
    id: 'handstand',
    name: 'Handstand',
    category: 'Statique',
    difficulty: 'Intermédiaire',
    description: 'Équilibre sur les mains (ATR). Fondation de nombreux skills.',
    icon: '🤸',
    isPremium: false,
  },
  {
    id: 'human-flag',
    name: 'Human Flag',
    category: 'Statique',
    difficulty: 'Expert',
    description: 'Corps horizontal accroché à un poteau vertical. Force latérale impressionnante.',
    icon: '🚩',
    isPremium: false,
  },
  {
    id: 'l-sit',
    name: 'L-Sit',
    category: 'Statique',
    difficulty: 'Débutant',
    description: 'Position assise en suspension, jambes à l\'horizontale. Force des abdominaux.',
    icon: '🪑',
    isPremium: false,
  },
];
