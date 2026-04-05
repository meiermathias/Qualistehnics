# QualiSthenics

**La référence mondiale des applications de Street Workout & Calisthenics.**

QualiSthenics est une application mobile et web qui accompagne les athlètes de street workout dans leur progression, de débutant à élite. Grâce à un système de validation par intelligence artificielle et une communauté engagée, chaque performance compte et chaque progrès est récompensé.

---

## Le concept

QualiSthenics repose sur **3 piliers fondamentaux** du street workout :

### Sets & Reps
Les exercices à répétitions : pull-ups, dips, push-ups, squats pistol... L'IA compte vos reps et vérifie la qualité d'exécution pour valider votre performance.

### Dynamique
Les mouvements explosifs et tricks : muscle-up, 360 pull-up, swing to handstand... Chaque trick est analysé par l'IA qui évalue l'exécution et la fluidité du mouvement.

### Statique
Les positions de force maintenues : planche, front lever, back lever, handstand... L'IA mesure votre temps de maintien et vérifie l'alignement de votre corps.

---

## Fonctionnalités

### Tutos vidéo
Des tutoriels vidéo produits par des experts pour chaque exercice, du niveau débutant à expert. Apprenez la bonne technique, les progressions étape par étape, et les erreurs à éviter.

### Validation par IA
Filmez votre performance directement dans l'app. L'intelligence artificielle analyse votre mouvement en temps réel grâce à la détection de pose (pose estimation) et vous attribue des points selon votre niveau d'exécution.

### Système de points & niveaux
Chaque performance validée rapporte des points. Accumulez-les pour monter en niveau :

| Niveau | Badge |
|--------|-------|
| Bronze | Débutant |
| Silver | Intermédiaire |
| Gold | Avancé |
| Platine | Expert |
| Elite | Maître |
| Légende | Top mondial |

### Classements
Comparez-vous à la communauté mondiale. Classements par catégorie, par exercice, par pays et classement global.

### Chat communautaire
Échangez avec la communauté dans des channels publics thématiques, en messages privés ou en groupes. Partagez vos tips, motivez-vous et trouvez des partenaires d'entraînement.

### Gamification
- **Streaks** : entraînez-vous régulièrement pour maintenir votre série
- **Badges** : débloquez des récompenses pour vos exploits
- **Défis hebdomadaires** : participez aux challenges de la communauté
- **Objectifs personnels** : fixez-vous des goals et suivez votre progression

### Modèle Freemium
Une version gratuite complète pour débuter, et un abonnement Premium pour accéder à l'intégralité des tutos, des validations illimitées, des stats avancées et du contenu exclusif.

---

## Stack technique

- **Frontend** : React Native + Expo (iOS, Android, Web)
- **Backend** : Supabase (Auth, PostgreSQL, Storage, Realtime)
- **IA** : MediaPipe / TensorFlow Lite (pose estimation on-device)
- **Monorepo** : Turborepo + pnpm
- **Paiements** : RevenueCat (abonnements in-app)

---

## Structure du projet

```
qualisthenics/
├── apps/
│   └── mobile/          # App Expo (iOS + Android + Web)
├── packages/
│   ├── ui/              # Design system partagé
│   └── shared/          # Types, constantes, logique métier
├── supabase/
│   ├── migrations/      # Schéma de base de données
│   └── functions/       # Edge Functions
└── README.md
```

---

## Développement

```bash
# Installation
pnpm install

# Lancer en développement
pnpm dev

# Build
pnpm build
```

---

*QualiSthenics — Prouve ton niveau.*
