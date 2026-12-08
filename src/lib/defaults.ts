// Contenus par défaut de l'accueil (repris de la maquette validée), utilisés tant que
// l'administration ne les a pas remplacés.

export const DEFAULT_STATS = [
  { value: 91, unit: '%', gauge: 0.91, text: 'des soignants interrogés utilisent déjà l’IA dans leur pratique.', source: 'Baromètre Data et IA en santé 2026, Toluna / Acsel, 273 soignants' },
  { value: 43, unit: '%', gauge: 0.43, text: 'le font chaque jour, 11 points de plus qu’en 2025.', source: 'Même baromètre, présenté le 05/11/2026' },
  { value: 6, unit: 'h', gauge: 0.13, text: 'par semaine de gestion et de coordination pour un généraliste libéral, sur 46 h travaillées.', source: 'DREES, Études et Résultats n° 1381, 26/08/2026' },
]

export const DEFAULT_FAQ = [
  {
    question: 'Qu’appelle-t-on l’IA en santé ?',
    answer:
      'L’ensemble des outils d’intelligence artificielle utilisés par les soignants et les établissements : aide à la rédaction de courriers et de comptes rendus, dictée, synthèse de documents, veille, aide à l’imagerie, organisation. Ici, on parle surtout des usages du quotidien, ceux qui font gagner du temps sans toucher à la décision clinique.',
  },
  { question: 'Est-ce vraiment gratuit ?', answer: 'L’inscription, le forum, les actualités, les vidéos et le podcast sont gratuits pour les professionnels et étudiants en santé.' },
  {
    question: 'Peut-on utiliser une IA avec des données de patients ?',
    answer:
      'Pas dans un outil grand public. La règle de base : aucune donnée identifiante. Les outils utilisés pour le soin doivent respecter le cadre légal, dont le RGPD et l’hébergement des données de santé.',
  },
  {
    question: 'Qui est derrière IA en santé ?',
    answer:
      'La communauté est animée par Elliacare, organisme de formation à l’IA pour les professionnels de santé, certifié Qualiopi. Les contenus de la communauté restent gratuits et indépendants des éditeurs.',
  },
]

export const DEFAULT_UNE = [
  { kicker: 'Banc d’essai', title: 'Scribes et dictée : la même grille pour tous les outils', href: '/bancs-essai' },
  { kicker: 'Actualité · 27/11/2026', title: 'HAS et CNIL : former les équipes avant tout usage d’une IA', href: '/actualites' },
  { kicker: 'Masterclass', title: 'Consultation augmentée : ce qui marche vraiment', href: '/masterclass' },
]

export const TESTS_BY_CATEGORY: { label: string; tests: string[] }[] = [
  { label: 'Scribes et dictée', tests: ['Une consultation de médecine générale dictée, puis structurée', 'Un compte rendu d’hospitalisation à partir de notes', 'Un courrier d’adressage relu et prêt à signer'] },
  { label: 'Assistants généralistes', tests: ['La reformulation d’une explication pour un patient', 'La synthèse d’une recommandation de 40 pages', 'La préparation d’un staff à partir de notes'] },
  { label: 'Recherche et bibliographie', tests: ['Une question clinique, avec les sources citées', 'Le résumé critique d’un article', 'Une veille sur un thème, semaine après semaine'] },
  { label: 'Documents et synthèse', tests: ['Interroger un protocole de service', 'Comparer deux versions d’une recommandation', 'Produire une fiche d’information patient'] },
]

export const MARQUEE_JOBS = [
  'Médecins généralistes', 'Infirmiers libéraux', 'Cardiologues', 'Pharmaciens', 'Cadres de santé', 'Kinésithérapeutes', 'Radiologues', 'Sages-femmes',
  'Infirmiers en pratique avancée', 'Biologistes médicaux', 'Pédiatres', 'Orthophonistes', 'Psychiatres', 'Urgentistes', 'Étudiants en santé',
]

export const FORUM_ROOMS = ['Médecine générale', 'Infirmiers', 'Paramédicaux', 'Outils et consignes']

export const SIX = [
  { n: '01', img: 'bench', href: '/bancs-essai', title: 'Bancs d’essai', text: 'Quel outil pour quelle tâche. Testés par des soignants, sans lien avec les éditeurs.' },
  { n: '02', img: 'forum', href: '/forum', title: 'Forum', text: 'Une question, un retour d’expérience, une consigne qui marche : on se répond entre pairs.' },
  { n: '03', img: 'v1', href: '/videos', title: 'Vidéos d’astuces', text: 'Deux à trois minutes, une astuce, applicable entre deux patients.' },
  { n: '04', img: 'v6', href: '/actualites', title: 'Actualités', text: 'Textes, études, outils : ce qui change, et ce que ça change pour vous.' },
  { n: '05', img: 'masterclass', href: '/masterclass', title: 'Masterclass', text: 'En direct avec un praticien qui s’y est mis, puis en replay.' },
  { n: '06', img: 'podcast', href: '/podcast', title: 'Podcast', text: 'Un soignant raconte ce qu’il fait vraiment de l’IA. À écouter entre deux visites.' },
]
