// src/projects.ts
/** Text that can be plain or provided in both French and English. */
export type LocalizedText = string | { fr: string; en: string };

/** Short note for a single carousel image. */
export type ImageNote = LocalizedText;

export interface Project {
  id: string;
  title: string;
  homeTitle: boolean;
  /** 1-based image number to show on the home card (e.g. 2 → 2.webp). Defaults to 1. */
  homeImage?: number;
  subtitle_fr?: string;
  subtitle_en?: string;

  techStack: string[];
  description_fr: string;
  description_en: string;
  /** Short notes for specific carousel images, keyed by 1-based image number. */
  imageNotes?: Record<number, ImageNote>;
  /** Details for things that can't be shown with images (en/fr). */
  otherDetails?: { en: string; fr: string }[];
  directLink?: string;
  githubLink?: string;
  itchioLink?: string;
}

export const projects: Project[] = [
  {
    id: "empowered_futures",
    title: "Empowered Futures",
    homeTitle: true,
    subtitle_fr: "Plateforme de mentorat",
    subtitle_en: "Mentoring platform",
    techStack: [
      "Next.js",
      "Tailwind CSS",
      "PostgreSQL",
      "GraphQL",
      "Prisma",
      "Agentic Coding",
    ],
    description_fr:
      "Voici un aperçu des choses sur lesquelles j'ai travaillé pour Empowered Futures.",
    description_en:
      "Here’s an overview of the things I have worked on for Empowered Futures.",
    imageNotes: {
      3: {
        en: "Profile Editing mode.",
        fr: "Mode édition du profil.",
      },
      5: {
        en: "Editing an availability turns it orange to show the user which one they are changing.",
        fr: "Editer une disponibilité la rend orange pour que l'utilisateur voit bien laquelle il est en train de modifier.",
      },
    },
    otherDetails: [
      {
        en: "Allowed accounts to have multiple roles at the same time.",
        fr: "Permettre aux comptes d'avoir plusieurs rôles en même temps.",
      },
    ],
    directLink: "https://www.empoweredfutures.ca/",
  },
  {
    id: "workout_timer",
    title: "Workout Timer",
    homeTitle: true,
    subtitle_fr: "Application de minuteurs d'intervalles",
    subtitle_en: "Interval Timer app",
    techStack: ["Vibe Coding", "Kotlin", "Android"],
    description_fr:
      "Application Android qui permet de créer des minuteurs customisables pour s'entraîner ou pour faire d'autres choses.\n\nJ'ai développé cette application complètement en vibe-coding en un peu plus de 3 jours (24h+) en incluant tout le design.\n\nJe vous suggère fortement de tester l'application en téléchargeant l'APK sur le dépôt GitHub si vous le pouvez pour voir tous les détails (sons et animations).",
    description_en:
      "Android app to create custom Workout (or whatever you want) Timers.\n\nI completely vibe-coded this app in a little more than 3 days (24h+) including all design.\n\nI highly suggest that you try the app for yourself by downloading the APK on the GitHub repository to see all the details (sounds and animations).",
    githubLink: "https://github.com/Tev4/interval-workout-app",
    homeImage: 11,
  },
  {
    id: "simple_reminders",
    title: "Simple Reminders",
    homeTitle: true,
    subtitle_fr: "Application de rappels pour Windows",
    subtitle_en: "Reminder application for Windows",
    techStack: ["C#", ".NET", "Agentic Coding"],
    description_fr:
      "Application Windows permettant de créer des rappels, produisant des notifications quand ils se déclenchent.",
    description_en:
      "Windows application that allows you to create reminders, producing notifications when they are triggered.",
    imageNotes: {
      5: {
        en: "Option to reposition notifications based on the currently focused application.",
        fr: "Option permettant de repositionner les notifications en fonction de l'application active.",
      },
      6: {
        en: "Also comes with a full-screen overlay to drag them around.",
        fr: "Comprend également un overlay plein écran pour les déplacer librement.",
      },
      7: {
        en: "Example notification, positioned in the bottom right of the main display by default.",
        fr: "Exemple de notification, positionnée en bas à droite de l'écran principal par défaut.",
      },
    },
    githubLink: "https://github.com/Tev4/SimpleReminders",
  },
  {
    id: "gpa_informatique",
    title: "GPA Informatique",
    homeTitle: true,
    subtitle_fr:
      "Plateforme web dédiée au suivi et à la gestion des dossiers patients",
    subtitle_en:
      "Web platform dedicated to the monitoring and management of patient medical records",
    techStack: ["Codeigniter v3", "PHP", "JS", "HTML", "CSS"],
    description_fr:
      "J'ai participé au développement de cette application lors de mon alternance pendant mon Bachelor Développeur Web.\n\nJ'ai créé tout ce que vous pouvez voir dans les captures d'écran (sauf les autres parties de la sidebar et les header/footer).\n\nSi vous voulez en savoir plus sur certaines images, vous pouvez me demander directement.",
    description_en:
      "I participated in the development of this application during my internship while pursuing my professional training in Applied Sciences.\n\nI created everything you see in the screenshots (except the other menus on the sidebar and the header/footer).\n\nIf you'd like to know more about any specific image, feel free to ask me directly.",
    imageNotes: {
      1: {
        en: "User's favorite list.",
        fr: "Liste des favoris de l'utilisateur.",
      },
      2: {
        en: "Favorites creation page.",
        fr: "Page de création de favoris.",
      },
      3: {
        en: "Global default favorite list for all users (Admin page).",
        fr: "Liste des favoris par défaut de tous les utilisateurs (Page admin).",
      },
      4: {
        en: "Time slots list for the user (Medical Staff).",
        fr: "Liste des plages horaires de l'utilisateur (Personnel médical).",
      },
      5: {
        en: "Time slots creation page.",
        fr: "Page de création de plages horaires.",
      },
      6: {
        en: "Visual display of time slots.",
        fr: "Affichage visuel des plages horaires.",
      },
      7: {
        en: "Page where the medical staff can setup their availability with the time slots.",
        fr: "Page où le personnel médical peut définir ses disponibilités avec les plages horaires.",
      },
      9: {
        en: "INS card generated with user account information.",
        fr: "Carte INS générée avec les informations du compte de l'utilisateur.",
      },
    },
    otherDetails: [
      {
        en: "Reworked the password recovery system.",
        fr: "Refonte du système de récupération de mot de passe.",
      },
      {
        en: "Reworked the in-app messaging system.",
        fr: "Refonte du système de messagerie de l'application.",
      },
      {
        en: "Added support for using ICD-11 to classify patient diseases.",
        fr: "Ajout de l'ICD-11 pour classifier les maladies des patients.",
      },
    ],
    homeImage: 4,
  },
  {
    id: "scuffedify",
    title: "Scuffedify",
    homeTitle: true,
    subtitle_fr: "Copie des fonctionnalités de Spotify",
    subtitle_en: "Spotify features clone",
    techStack: ["React", "TypeScript", "Bootstrap", "HTML", "CSS"],
    description_fr:
      "Application web développée dans le cadre de mon Bachelor Développeur Web, en utilisant React avec Redux, celle-ci est directement liée à l'API officielle de Spotify.\n\nIl faut posséder un compte Spotify premium pour avoir accès aux fonctionnalités.",
    description_en:
      "Web application developed as part of my professional training in Applied Sciences, using React with Redux.\n\nIt connects directly to the official Spotify API. A Spotify Premium account is required to access the features.",
    homeImage: 4,
    directLink: "https://tev4.github.io/scuffedify/",
    githubLink: "https://github.com/Tev4/scuffedify",
  },
  {
    id: "cigecfrais_web",
    title: "Cigecfrais: Web",
    homeTitle: true,
    subtitle_fr: "Interface Web de gestion de frais",
    subtitle_en: "Expense management web interface",
    techStack: ["PHP", "Bootstrap", "HTML", "CSS"],
    description_fr:
      "Cette interface web était le projet de fin d'études pour mon BTS.\n\nJ'ai créé celle-ci pour numériser la gestion des frais de l'entreprise CIGEC et les aider à transitionner vers le numérique.",
    description_en:
      "This web interface was my final project for my two-year College Diploma in Technical Training in Computer Science.\n\nI developed it to digitize expense management for the company CIGEC and assist with their transition to digital tools.",
    homeImage: 8,
    githubLink: "https://github.com/Tev4/ServeurCigec",
  },
  {
    id: "cigecfrais_mobile",
    title: "Cigecfrais: Mobile",
    homeTitle: true,
    subtitle_fr: "Application mobile de gestion de frais",
    subtitle_en: "Expense management mobile app",
    techStack: ["React Native", "TypeScript", "Expo"],
    description_fr:
      "Application Android, c'était la partie téléphone du travail pour CIGEC que j'ai réalisée pendant mon stage en deuxième année de BTS.\n\nCette application mobile permet aux employés de CIGEC d'envoyer leurs notes de frais à l'entreprise avec des photos pour prouver la validité des données.",
    description_en:
      "This Android application was the phone part of the work I completed for CIGEC during my internship in the second year of my two-year College Diploma in Technical Training in Computer Science.\n\nThis mobile app allows CIGEC employees to submit their expense reports to the company, including photos to verify the accuracy of the information.",
  },
  {
    id: "wizard_defender",
    title: "Wizard Defender",
    homeTitle: true,
    subtitle_fr: "Jeu-vidéo d'arcade",
    subtitle_en: "Arcade video game",
    techStack: ["Processing", "Java"],
    description_fr:
      "Jeu vidéo dans lequel vous incarnez un sorcier qui doit défendre son château.\n\nLa vitesse du jeu augmente avec le temps, ce qui rend très difficile pour les joueurs de rester en vie pendant longtemps.\n\nLes fichiers sont disponibles sur le dépôt GitHub ainsi qu'un site web qui explique les contrôles du jeu.",
    description_en:
      "A video game where you play as a wizard defending your castle.\n\nThe game speed increases over time, making it very challenging for players to survive for long.\n\nThe files are available on the GitHub repository, along with a website explaining the game controls.",
    homeImage: 2,
    directLink: "https://tev4.github.io/Wizard_Defender_Website/",
    githubLink: "https://github.com/Tev4/Wizard_Defender",
  },
  {
    id: "encrypTed",
    title: "encrypTed",
    homeTitle: false,
    subtitle_fr: "Script sécurisé de chiffrement de messages",
    subtitle_en: "Secure message encryption script",
    techStack: ["Python"],
    description_fr:
      "Ce script permet de chiffrer n'importe quel message pour qu'il soit complètement illisible, tout en gardant la ponctuation et les symboles parce que je trouvais ça drôle.\n\nTous les détails du fonctionnement sont disponibles sur le dépôt GitHub.",
    description_en:
      "This script encrypts any message to make it completely unreadable while keeping punctuation and symbols intact because I thought it was funny.\n\nAll the details about how it works are available on the GitHub repository.",
    githubLink: "https://github.com/Tev4/encrypTed",
  },
  {
    id: "coureur_gps",
    title: "Coureur GPS",
    homeTitle: true,
    subtitle_fr: "Application de tracking en direct pour coureurs de marathon",
    subtitle_en: "Real-time tracking app for marathon runners",
    techStack: ["Qt", "C++"],
    description_fr:
      "Cette application Windows a été réalisée avec l'outil Qt.\n\nCelle-ci reçoit des trames provenant d'un serveur Python pour simuler la course (vous pouvez les voir en bas à droite).\n\nEnsuite les données sont lues et interprêtées pour mettre à jour tous les champs en temps réel et tracer le parcours du coureur.",
    description_en:
      "This Windows application was developed using the Qt framework.\n\nIt receives data frames from a Python server to simulate the race (visible at the bottom right).\n\nThe data is then read and interpreted to update all fields in real time and to plot the runner’s path.",
    homeImage: 2,
    githubLink: "https://github.com/Tev4/ExempleRealisationQt",
  },
];
