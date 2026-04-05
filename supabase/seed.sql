-- QualiSthenics - Seed Data

-- ============================================
-- EXERCISES
-- ============================================

-- Sets & Reps
insert into public.exercises (id, name, category, difficulty, description, icon, is_premium) values
  ('pull-ups', 'Pull-ups', 'Sets & Reps', 'Débutant', 'Traction à la barre en prise pronation. Le mouvement de base du street workout.', '💪', false),
  ('chin-ups', 'Chin-ups', 'Sets & Reps', 'Débutant', 'Traction en prise supination. Engage davantage les biceps.', '💪', false),
  ('dips', 'Dips', 'Sets & Reps', 'Débutant', 'Mouvement de poussée aux barres parallèles. Travaille triceps et pectoraux.', '🏋️', false),
  ('push-ups', 'Push-ups', 'Sets & Reps', 'Débutant', 'Pompes classiques au sol. Exercice fondamental de poussée.', '🫸', false),
  ('pistol-squats', 'Pistol Squats', 'Sets & Reps', 'Avancé', 'Squat sur une jambe. Requiert force, équilibre et mobilité.', '🦵', false),
  ('handstand-push-ups', 'Handstand Push-ups', 'Sets & Reps', 'Expert', 'Pompes en position d''équilibre (ATR). Force de poussée verticale maximale.', '🤸', true);

-- Dynamique
insert into public.exercises (id, name, category, difficulty, description, icon, is_premium) values
  ('muscle-up', 'Muscle-up', 'Dynamique', 'Intermédiaire', 'Transition de la traction au dip en un mouvement fluide. Le skill emblématique.', '⚡', false),
  ('kip-up', 'Kip-up', 'Dynamique', 'Intermédiaire', 'Se relever du sol d''un mouvement explosif. Agilité et explosivité.', '🔥', false),
  ('360-pull-up', '360 Pull-up', 'Dynamique', 'Expert', 'Pull-up avec rotation complète du corps. Trick spectaculaire.', '🌀', true),
  ('swing-180', 'Swing 180', 'Dynamique', 'Avancé', 'Balancé avec demi-tour à la barre. Contrôle et timing.', '🔄', false),
  ('geinger', 'Geinger', 'Dynamique', 'Elite', 'Lâcher de barre avec salto arrière et rattrapage. Trick de haut niveau.', '🎯', true);

-- Statique
insert into public.exercises (id, name, category, difficulty, description, icon, is_premium) values
  ('front-lever', 'Front Lever', 'Statique', 'Avancé', 'Corps horizontal face au ciel, accroché à la barre. Force du dos extrême.', '🧊', false),
  ('back-lever', 'Back Lever', 'Statique', 'Intermédiaire', 'Corps horizontal face au sol, accroché à la barre.', '🔒', false),
  ('planche', 'Planche', 'Statique', 'Elite', 'Corps horizontal en appui sur les mains uniquement. Le graal de la force statique.', '👑', true),
  ('handstand', 'Handstand', 'Statique', 'Intermédiaire', 'Équilibre sur les mains (ATR). Fondation de nombreux skills.', '🤸', false),
  ('human-flag', 'Human Flag', 'Statique', 'Expert', 'Corps horizontal accroché à un poteau vertical. Force latérale impressionnante.', '🚩', false),
  ('l-sit', 'L-Sit', 'Statique', 'Débutant', 'Position assise en suspension, jambes à l''horizontale. Force des abdominaux.', '🪑', false);

-- ============================================
-- POINT TIERS
-- ============================================

-- Pull-ups
insert into public.point_tiers (exercise_id, threshold, points_awarded, label) values
  ('pull-ups', 5, 10, '5 reps'),
  ('pull-ups', 10, 25, '10 reps'),
  ('pull-ups', 15, 45, '15 reps'),
  ('pull-ups', 20, 70, '20 reps'),
  ('pull-ups', 30, 120, '30 reps');

-- Dips
insert into public.point_tiers (exercise_id, threshold, points_awarded, label) values
  ('dips', 5, 10, '5 reps'),
  ('dips', 10, 25, '10 reps'),
  ('dips', 20, 55, '20 reps'),
  ('dips', 30, 100, '30 reps');

-- Push-ups
insert into public.point_tiers (exercise_id, threshold, points_awarded, label) values
  ('push-ups', 10, 5, '10 reps'),
  ('push-ups', 20, 12, '20 reps'),
  ('push-ups', 50, 35, '50 reps'),
  ('push-ups', 100, 80, '100 reps');

-- Muscle-up
insert into public.point_tiers (exercise_id, threshold, points_awarded, label) values
  ('muscle-up', 1, 30, 'Premier muscle-up'),
  ('muscle-up', 3, 60, '3 muscle-ups'),
  ('muscle-up', 5, 100, '5 muscle-ups'),
  ('muscle-up', 10, 180, '10 muscle-ups');

-- Front Lever
insert into public.point_tiers (exercise_id, threshold, points_awarded, label) values
  ('front-lever', 3, 15, '3 secondes'),
  ('front-lever', 5, 30, '5 secondes'),
  ('front-lever', 10, 60, '10 secondes'),
  ('front-lever', 20, 120, '20 secondes');

-- Handstand
insert into public.point_tiers (exercise_id, threshold, points_awarded, label) values
  ('handstand', 5, 10, '5 secondes'),
  ('handstand', 15, 25, '15 secondes'),
  ('handstand', 30, 50, '30 secondes'),
  ('handstand', 60, 100, '60 secondes');

-- Planche
insert into public.point_tiers (exercise_id, threshold, points_awarded, label) values
  ('planche', 3, 40, '3 secondes'),
  ('planche', 5, 70, '5 secondes'),
  ('planche', 10, 140, '10 secondes'),
  ('planche', 20, 250, '20 secondes');

-- L-Sit
insert into public.point_tiers (exercise_id, threshold, points_awarded, label) values
  ('l-sit', 5, 5, '5 secondes'),
  ('l-sit', 15, 15, '15 secondes'),
  ('l-sit', 30, 35, '30 secondes'),
  ('l-sit', 60, 70, '60 secondes');

-- Human Flag
insert into public.point_tiers (exercise_id, threshold, points_awarded, label) values
  ('human-flag', 3, 25, '3 secondes'),
  ('human-flag', 5, 50, '5 secondes'),
  ('human-flag', 10, 100, '10 secondes');

-- ============================================
-- BADGES
-- ============================================
insert into public.badges (id, name, description, icon, condition_type, condition_exercise_id, condition_value, is_premium) values
  ('first-perf', 'Première perf', 'Valide ta première performance', '🎯', 'points', null, 1, false),
  ('10-pullups', '10 Pull-ups', 'Réalise 10 pull-ups en un set', '💪', 'exercise', 'pull-ups', 10, false),
  ('first-muscleup', 'Muscle-up', 'Réalise ton premier muscle-up', '⚡', 'exercise', 'muscle-up', 1, false),
  ('front-lever-5s', 'Front Lever 5s', 'Tiens un front lever 5 secondes', '🧊', 'exercise', 'front-lever', 5, false),
  ('streak-7', '7j Streak', 'Entraîne-toi 7 jours d''affilée', '🔥', 'streak', null, 7, false),
  ('streak-30', '30j Streak', 'Entraîne-toi 30 jours d''affilée', '🔥', 'streak', null, 30, false),
  ('level-silver', 'Niveau Silver', 'Atteins le niveau Silver', '🥈', 'level', null, 2, false),
  ('level-gold', 'Niveau Gold', 'Atteins le niveau Gold', '🥇', 'level', null, 3, false),
  ('planche-master', 'Maître de la Planche', 'Tiens une planche 10 secondes', '👑', 'exercise', 'planche', 10, true),
  ('century-pushups', '100 Push-ups', 'Réalise 100 push-ups en un set', '💯', 'exercise', 'push-ups', 100, false);

-- ============================================
-- DEFAULT CHAT CHANNELS
-- ============================================
insert into public.channels (name, description, type, icon, is_premium) values
  ('general', 'Discussion générale', 'public', '💬', false),
  ('sets-and-reps', 'Pull-ups, dips, push-ups...', 'public', '🔄', false),
  ('dynamique', 'Muscle-ups, 360, tricks...', 'public', '⚡', false),
  ('statique', 'Planche, front lever...', 'public', '🧊', false),
  ('defis', 'Défis de la semaine', 'public', '⚔️', false);
