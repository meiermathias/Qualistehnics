-- ============================================
-- TUTORIAL VIDEOS (YouTube links)
-- ============================================

-- Pull-ups
insert into public.tutorials (exercise_id, title, video_url, description, tips, is_premium, sort_order) values
  ('pull-ups', 'Pull-ups : Le guide complet pour débutants', 'https://www.youtube.com/watch?v=eGo4IYlbE5g', 'Apprends la technique parfaite du pull-up étape par étape.', ARRAY['Prise pronation, légèrement plus large que les épaules', 'Tire les coudes vers le bas', 'Monte le menton au-dessus de la barre'], false, 1),
  ('pull-ups', 'Progresser aux pull-ups : de 0 à 20 reps', 'https://www.youtube.com/watch?v=XB_7En-zf_M', 'Programme de progression pour augmenter ton nombre de pull-ups.', ARRAY['Commence par des négatifs', 'Utilise des bandes élastiques', 'Entraîne-toi 3x par semaine'], false, 2);

-- Chin-ups
insert into public.tutorials (exercise_id, title, video_url, description, tips, is_premium, sort_order) values
  ('chin-ups', 'Chin-ups : Technique et différences avec les pull-ups', 'https://www.youtube.com/watch?v=brhRXlOhsAM', 'Maîtrise la prise supination et comprends quand l''utiliser.', ARRAY['Prise supination (paumes vers toi)', 'Plus facile que les pull-ups pour débuter', 'Engage davantage les biceps'], false, 1);

-- Dips
insert into public.tutorials (exercise_id, title, video_url, description, tips, is_premium, sort_order) values
  ('dips', 'Dips : Technique parfaite aux barres parallèles', 'https://www.youtube.com/watch?v=2z8JmcrW-As', 'Apprends à faire des dips propres sans te blesser les épaules.', ARRAY['Descends jusqu''à 90° aux coudes', 'Garde les épaules en arrière', 'Corps légèrement penché en avant'], false, 1),
  ('dips', 'Progresser aux dips : Programme complet', 'https://www.youtube.com/watch?v=yN6Q1UI_xkE', 'De 0 à 30 dips en 8 semaines.', ARRAY['Commence par des dips négatifs', 'Ajoute du lest progressivement', 'Varie les angles'], false, 2);

-- Push-ups
insert into public.tutorials (exercise_id, title, video_url, description, tips, is_premium, sort_order) values
  ('push-ups', 'Push-ups : La technique parfaite', 'https://www.youtube.com/watch?v=IODxDxX7oi4', 'Tous les détails pour des pompes parfaites.', ARRAY['Corps aligné de la tête aux pieds', 'Coudes à 45° du corps', 'Descends jusqu''au sol'], false, 1);

-- Pistol Squats
insert into public.tutorials (exercise_id, title, video_url, description, tips, is_premium, sort_order) values
  ('pistol-squats', 'Pistol Squat : Guide de progression complet', 'https://www.youtube.com/watch?v=vq5-vdgJc0I', 'Apprends le pistol squat étape par étape avec des progressions.', ARRAY['Travaille la mobilité de cheville', 'Utilise une box pour commencer', 'Garde le poids sur le talon'], false, 1);

-- Handstand Push-ups
insert into public.tutorials (exercise_id, title, video_url, description, tips, is_premium, sort_order) values
  ('handstand-push-ups', 'HSPU : Pompes en ATR pour experts', 'https://www.youtube.com/watch?v=tQhrk6WMcKw', 'Technique et progressions pour les handstand push-ups.', ARRAY['Maîtrise d''abord le handstand mural', 'Travaille les pike push-ups', 'Contrôle la descente'], true, 1);

-- Muscle-up
insert into public.tutorials (exercise_id, title, video_url, description, tips, is_premium, sort_order) values
  ('muscle-up', 'Muscle-up : Tutorial complet', 'https://www.youtube.com/watch?v=nSeWNpGAQYA', 'Le guide ultime pour réussir ton premier muscle-up.', ARRAY['Maîtrise 10 pull-ups explosifs', 'Travaille la transition (dip au-dessus)', 'Le grip et le kip sont essentiels'], false, 1),
  ('muscle-up', 'Muscle-up : Les 5 erreurs à éviter', 'https://www.youtube.com/watch?v=1RE5eLVpbxE', 'Corrige ces erreurs courantes pour progresser plus vite.', ARRAY['Ne pas sauter dans le mouvement', 'Évite le chicken wing', 'Travaille la force explosive'], false, 2);

-- Kip-up
insert into public.tutorials (exercise_id, title, video_url, description, tips, is_premium, sort_order) values
  ('kip-up', 'Kip-up : Apprends à te relever du sol', 'https://www.youtube.com/watch?v=HWVSj0vTmHQ', 'Technique du kip-up étape par étape.', ARRAY['Lance les jambes vers le haut', 'Pousse fort avec les mains', 'Momentum est la clé'], false, 1);

-- Front Lever
insert into public.tutorials (exercise_id, title, video_url, description, tips, is_premium, sort_order) values
  ('front-lever', 'Front Lever : Progressions du débutant à l''expert', 'https://www.youtube.com/watch?v=K3EwjmqsPnw', 'Toutes les étapes pour atteindre le front lever complet.', ARRAY['Commence par le tuck front lever', 'Travaille les front lever raises', 'Force du dos et des abdominaux'], false, 1),
  ('front-lever', 'Front Lever avancé : Tenir 10+ secondes', 'https://www.youtube.com/watch?v=y5J8IJbJOLk', 'Techniques avancées pour améliorer ton temps de maintien.', ARRAY['Isométrie + dynamique', 'Travaille le one-leg front lever', 'Contrôle la respiration'], true, 2);

-- Back Lever
insert into public.tutorials (exercise_id, title, video_url, description, tips, is_premium, sort_order) values
  ('back-lever', 'Back Lever : Le premier move statique', 'https://www.youtube.com/watch?v=2iqx0dPGzW8', 'Plus accessible que le front lever, parfait pour commencer.', ARRAY['Skin the cat d''abord', 'German hang pour la mobilité', 'Progression : tuck → advanced tuck → full'], false, 1);

-- Planche
insert into public.tutorials (exercise_id, title, video_url, description, tips, is_premium, sort_order) values
  ('planche', 'Planche : Le graal du calisthenics', 'https://www.youtube.com/watch?v=VT1mYS_FN00', 'Le guide ultime pour la planche, du lean planche au full.', ARRAY['Lean planche push-ups pour commencer', 'Protraction des épaules essentielles', 'Progression sur plusieurs années'], true, 1);

-- Handstand
insert into public.tutorials (exercise_id, title, video_url, description, tips, is_premium, sort_order) values
  ('handstand', 'Handstand : Apprends l''équilibre sur les mains', 'https://www.youtube.com/watch?v=DTYkiQ_29yI', 'De zéro à 30 secondes de handstand libre.', ARRAY['Commence contre un mur', 'Regarde entre tes mains', 'Pousse fort dans le sol'], false, 1);

-- Human Flag
insert into public.tutorials (exercise_id, title, video_url, description, tips, is_premium, sort_order) values
  ('human-flag', 'Human Flag : Tutorial et progressions', 'https://www.youtube.com/watch?v=uIxYJ-cPO-o', 'Comment réussir le drapeau humain.', ARRAY['Bras du haut pousse, bras du bas tire', 'Travaille les obliques', 'Commence par le tuck flag'], false, 1);

-- L-Sit
insert into public.tutorials (exercise_id, title, video_url, description, tips, is_premium, sort_order) values
  ('l-sit', 'L-Sit : Fondation de la force abdominale', 'https://www.youtube.com/watch?v=IUZJoSP66HI', 'Apprends le L-sit au sol et aux barres parallèles.', ARRAY['Commence au sol sur les poings', 'Compression abdominale', 'Pointe les orteils'], false, 1);

-- ============================================
-- CHALLENGES (variés, toutes catégories)
-- ============================================

-- Sets & Reps challenges
insert into public.challenges (title, description, exercise_id, category, target_value, reward_points, start_date, end_date) values
  ('Challenge 20 Pull-ups', 'Réalise 20 pull-ups en un set. Prouve ta force de traction !', 'pull-ups', 'Sets & Reps', 20, 50, now(), now() + interval '7 days'),
  ('Marathon Push-ups', 'Atteins 50 push-ups en un set. Force d''endurance !', 'push-ups', 'Sets & Reps', 50, 40, now(), now() + interval '7 days'),
  ('Dips Master', '25 dips en un set. Montre ta puissance de poussée !', 'dips', 'Sets & Reps', 25, 45, now(), now() + interval '14 days'),
  ('Century Push-ups', '100 push-ups en un set. Le défi ultime d''endurance.', 'push-ups', 'Sets & Reps', 100, 100, now(), now() + interval '30 days'),
  ('Pistol Squat Challenge', 'Réalise 5 pistol squats par jambe.', 'pistol-squats', 'Sets & Reps', 10, 60, now(), now() + interval '14 days');

-- Dynamique challenges
insert into public.challenges (title, description, exercise_id, category, target_value, reward_points, start_date, end_date) values
  ('Premier Muscle-up', 'Réussis ton premier muscle-up propre !', 'muscle-up', 'Dynamique', 1, 80, now(), now() + interval '30 days'),
  ('Triple Muscle-up', '3 muscle-ups d''affilée. Force et technique.', 'muscle-up', 'Dynamique', 3, 100, now(), now() + interval '14 days'),
  ('Kip-up Clean', 'Réussis un kip-up propre filmé de face.', 'kip-up', 'Dynamique', 1, 40, now(), now() + interval '14 days');

-- Statique challenges
insert into public.challenges (title, description, exercise_id, category, target_value, reward_points, start_date, end_date) values
  ('Front Lever 5s', 'Tiens un front lever complet pendant 5 secondes.', 'front-lever', 'Statique', 5, 60, now(), now() + interval '30 days'),
  ('Handstand 30s', 'Tiens un handstand libre pendant 30 secondes.', 'handstand', 'Statique', 30, 70, now(), now() + interval '30 days'),
  ('L-Sit 15s', 'Maintiens un L-sit pendant 15 secondes.', 'l-sit', 'Statique', 15, 30, now(), now() + interval '14 days'),
  ('Human Flag 3s', 'Tiens un human flag pendant 3 secondes. Impressionnant !', 'human-flag', 'Statique', 3, 80, now(), now() + interval '30 days'),
  ('Planche Hold', 'Tiens une full planche pendant 3 secondes. Le graal !', 'planche', 'Statique', 3, 150, now(), now() + interval '30 days');

-- Multi-catégorie challenges
insert into public.challenges (title, description, exercise_id, category, target_value, reward_points, start_date, end_date) values
  ('Combo Pull-ups + Dips', 'Réalise 15 pull-ups ET 20 dips dans la même session.', null, null, null, 60, now(), now() + interval '7 days'),
  ('Warrior Week', 'Valide au moins une performance par jour pendant 7 jours. Active ton streak !', null, null, null, 100, now(), now() + interval '7 days');
