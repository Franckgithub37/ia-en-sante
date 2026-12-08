// Contenus de départ. Tout est modifiable ensuite dans l'administration.
// Les pages légales sont marquées « À faire valider » (DPO, juriste).

export const PROFESSIONS_SEED: {
  slug: string
  name: string
  headline: string
  intro: string
  useCases: [string, string][]
  faq: [string, string][]
}[] = [
  {
    slug: 'medecins-generalistes',
    name: 'Médecins généralistes',
    headline: 'L’IA pour les médecins généralistes : usages, outils, précautions',
    intro:
      'Courriers d’adressage, comptes rendus, synthèse des recommandations, préparation des consultations longues : les usages de l’IA qui font gagner du temps au cabinet, testés par des généralistes, sans jamais toucher à la décision clinique.',
    useCases: [
      ['Le courrier d’adressage', 'Dicter les éléments clés, obtenir un courrier structuré, relire et signer.'],
      ['La synthèse d’une recommandation', 'Résumer une recommandation de la HAS pour en garder les messages utiles en consultation.'],
      ['Les supports pour les patients', 'Reformuler une explication en langage simple, à vérifier avant de la remettre.'],
    ],
    faq: [
      ['Puis-je utiliser un assistant grand public au cabinet ?', 'Pour des tâches sans aucune donnée de patient (reformuler un texte générique, préparer une affiche), oui. Pour tout ce qui touche à un patient, seuls des outils conformes au RGPD et à l’hébergement des données de santé conviennent.'],
      ['Combien de temps peut-on gagner ?', 'Cela dépend de l’usage, de l’outil et de l’organisation du cabinet. Les bancs d’essai donnent des repères mesurés sur de vraies tâches.'],
    ],
  },
  {
    slug: 'medecins-specialistes',
    name: 'Médecins spécialistes',
    headline: 'L’IA pour les médecins spécialistes : veille, comptes rendus, aide à l’imagerie',
    intro:
      'Veille bibliographique, comptes rendus structurés, outils d’aide à l’imagerie : ce que l’IA apporte selon les spécialités, et les limites à connaître avant de s’en servir.',
    useCases: [
      ['La veille bibliographique', 'Repérer et résumer les publications récentes sur un thème, en vérifiant chaque source citée.'],
      ['Le compte rendu structuré', 'Passer de notes à un compte rendu au format du service, relu avant validation.'],
      ['L’aide à l’imagerie', 'Comprendre ce que font les outils marqués CE, leurs performances annoncées et leurs limites.'],
    ],
    faq: [['Les outils d’aide au diagnostic sont-ils fiables ?', 'Certains sont des dispositifs médicaux évalués, d’autres non. Le marquage, l’étude clinique et l’usage prévu font la différence : c’est ce que les bancs d’essai vérifient.']],
  },
  {
    slug: 'infirmiers-liberaux',
    name: 'Infirmiers libéraux',
    headline: 'L’IA pour les infirmiers libéraux : tournée, transmissions, éducation thérapeutique',
    intro:
      'Préparer sa tournée, rédiger des transmissions claires, créer des supports d’éducation thérapeutique : les usages de l’IA utiles en exercice libéral, et les règles à respecter sur les données.',
    useCases: [
      ['Les transmissions', 'Structurer des notes de passage en transmissions lisibles, sans nom de patient dans un outil grand public.'],
      ['Les supports d’éducation', 'Créer une fiche simple sur un traitement ou un geste, relue avant de la remettre.'],
      ['L’administratif', 'Préparer des courriers et des modèles de messages pour les prescripteurs.'],
    ],
    faq: [['Quelles précautions pour les données de mes patients ?', 'Aucune donnée identifiante dans un outil non conforme. Préférez des outils hébergés en France ou en Europe avec un hébergement de données de santé certifié.']],
  },
  {
    slug: 'infirmiers-hospitaliers',
    name: 'Infirmiers hospitaliers',
    headline: 'L’IA pour les infirmiers hospitaliers : protocoles, transmissions, formation',
    intro:
      'Interroger un protocole de service, préparer des transmissions, réviser avant une formation : comment l’IA s’intègre dans le quotidien d’un service, dans le respect des règles de l’établissement.',
    useCases: [
      ['Le protocole de service', 'Retrouver rapidement la bonne étape d’un protocole validé par l’établissement.'],
      ['La préparation de formation', 'Se tester sur un thème avant une formation ou un changement de pratique.'],
      ['Les supports patients', 'Préparer une explication de sortie en langage simple, validée par l’équipe.'],
    ],
    faq: [['Puis-je utiliser l’IA dans mon service ?', 'Selon la politique de votre établissement : certains déploient des outils validés, d’autres l’encadrent. Le référent ou le comité IA de l’établissement est le bon interlocuteur.']],
  },
  {
    slug: 'pharmaciens',
    name: 'Pharmaciens',
    headline: 'L’IA pour les pharmaciens d’officine : conseil, veille, fiches patients',
    intro:
      'Transformer une recommandation en fiche conseil, suivre les actualités réglementaires, préparer des entretiens pharmaceutiques : les usages concrets de l’IA au comptoir et en arrière-boutique.',
    useCases: [
      ['La fiche conseil', 'Transformer une recommandation officielle en fiche claire pour le patient, relue par le pharmacien.'],
      ['La veille', 'Suivre les changements réglementaires et les ruptures, avec les sources officielles.'],
      ['Les entretiens pharmaceutiques', 'Préparer la trame d’un entretien et les questions à poser.'],
    ],
    faq: [['L’IA peut-elle vérifier des interactions médicamenteuses ?', 'Les assistants généralistes ne sont pas des bases de données médicamenteuses validées. Les outils de référence restent les bases officielles et les logiciels certifiés.']],
  },
  {
    slug: 'kinesitherapeutes',
    name: 'Kinésithérapeutes',
    headline: 'L’IA pour les kinésithérapeutes : programmes d’exercices, bilans, communication',
    intro:
      'Programmes d’exercices à domicile, comptes rendus de bilan, messages aux prescripteurs : ce que l’IA peut faire pour un kinésithérapeute, et ce qu’il faut toujours vérifier.',
    useCases: [
      ['Le programme d’exercices', 'Mettre en forme un programme décidé par le kinésithérapeute, avec des consignes claires.'],
      ['Le compte rendu de bilan', 'Structurer les éléments du bilan pour le médecin prescripteur.'],
      ['La communication', 'Préparer des contenus de prévention pour la salle d’attente.'],
    ],
    faq: [['L’IA peut-elle créer un programme de rééducation ?', 'Elle peut mettre en forme un programme ; le choix des exercices et leur progression restent une décision du kinésithérapeute.']],
  },
  {
    slug: 'cadres-de-sante',
    name: 'Cadres de santé',
    headline: 'L’IA pour les cadres de santé : organisation, réunions, accompagnement des équipes',
    intro:
      'Préparer une réunion de service, synthétiser des retours d’équipe, accompagner l’arrivée d’un outil d’IA dans un service : les usages et les questions de gouvernance qui concernent les cadres.',
    useCases: [
      ['La réunion de service', 'Préparer l’ordre du jour et le compte rendu à partir de ses notes.'],
      ['L’accompagnement des équipes', 'Organiser la formation et fixer les règles d’usage avec le référent IA.'],
      ['Les procédures', 'Rédiger ou mettre à jour une procédure, validée selon le circuit de l’établissement.'],
    ],
    faq: [['Faut-il former les équipes avant d’utiliser un outil d’IA ?', 'Oui. Le règlement européen sur l’IA demande aux organisations de s’assurer que leurs équipes maîtrisent suffisamment les outils qu’elles utilisent.']],
  },
  {
    slug: 'etudiants-en-sante',
    name: 'Étudiants en santé',
    headline: 'L’IA pour les étudiants en santé : réviser, comprendre, garder l’esprit critique',
    intro:
      'Réviser, se tester, comprendre un article : l’IA peut aider pendant les études de santé, à condition de vérifier les sources et de garder son raisonnement clinique.',
    useCases: [
      ['Les révisions', 'Se faire interroger sur un cours, puis vérifier les réponses dans les références.'],
      ['La lecture d’articles', 'Résumer un article et en identifier les limites méthodologiques.'],
      ['Les stages', 'Préparer une présentation de cas sans aucune donnée identifiante.'],
    ],
    faq: [['L’IA peut-elle remplacer les cours ?', 'Non. Elle peut se tromper avec assurance : elle aide à réviser, elle ne remplace ni les références ni l’encadrement.']],
  },
]

export const ARTICLES_SEED = [
  {
    slug: 'has-cnil-former-les-equipes-avant-tout-usage-ia',
    title: 'HAS et CNIL : former les équipes avant tout usage d’une IA',
    excerpt: 'Le guide demande une formation préalable et la désignation d’un référent ou d’un comité IA dans les établissements.',
    category: 'reglementation',
    publishedAt: '2026-11-27',
    coverAlt: 'Une cadre de santé anime une réunion d’équipe autour d’un écran',
    professions: ['cadres-de-sante', 'infirmiers-hospitaliers'],
    markdown:
      'La Haute Autorité de santé et la CNIL ont publié un guide sur l’usage des systèmes d’intelligence artificielle dans les établissements.\n\nIl demande une **formation préalable** des équipes avant tout usage, et la **désignation d’un référent ou d’un comité IA** dans les établissements.',
    whatChanges:
      '- Avant de déployer un outil, prévoir la formation des équipes concernées.\n- Identifier qui, dans l’établissement, porte le sujet : un référent ou un comité.\n- Garder la trace des décisions prises sur les outils autorisés.',
    sources: [{ label: 'Guide HAS - CNIL, relayé par Acteurs Publics', date: '2026-12-04' }],
  },
  {
    slug: 'barometre-2026-91-pourcent-des-soignants-utilisent-ia',
    title: '91 % des soignants interrogés utilisent déjà l’IA, 43 % chaque jour',
    excerpt: 'Le baromètre Data et IA en santé 2026 mesure une adoption large, et un usage quotidien en hausse de 11 points sur un an.',
    category: 'etude',
    publishedAt: '2026-11-05',
    coverAlt: 'Une infirmière consulte une tablette dans un couloir d’hôpital',
    professions: ['medecins-generalistes', 'infirmiers-liberaux', 'pharmaciens'],
    markdown:
      'Selon le baromètre Data et IA en santé 2026 réalisé par Toluna et Acsel auprès de 273 soignants, **91 %** des soignants interrogés utilisent déjà l’IA dans leur pratique.\n\n**43 %** l’utilisent chaque jour, soit 11 points de plus qu’en 2025.',
    whatChanges:
      'L’IA est déjà là, souvent sans cadre. La question n’est plus de savoir si l’on s’en sert, mais comment : avec quels outils, pour quelles tâches, et avec quelles règles sur les données.',
    sources: [{ label: 'Baromètre Data et IA en santé 2026, Toluna / Acsel, 273 soignants', url: 'https://tolunacorporate.com/fr/barometre-data-ia-en-sante-2026/', date: '2026-11-05' }],
  },
  {
    slug: 'generalistes-liberaux-46-heures-6-heures-gestion',
    title: 'Généralistes libéraux : 46 h par semaine, dont 6 h de gestion et de coordination',
    excerpt: 'La DREES mesure le temps de travail des médecins généralistes libéraux et la part consacrée à la gestion et à la coordination.',
    category: 'chiffres',
    publishedAt: '2026-08-26',
    coverAlt: 'Un médecin généraliste dicte un courrier à son bureau',
    professions: ['medecins-generalistes'],
    markdown:
      'Selon la DREES, un médecin généraliste libéral travaille en moyenne **46 heures par semaine**, dont **6 heures** consacrées à la gestion et à la coordination.',
    whatChanges:
      'C’est sur ce temps de gestion et de coordination que les outils d’IA sont le plus souvent testés : courriers, comptes rendus, synthèses. Les bancs d’essai mesurent ce qu’ils changent vraiment.',
    sources: [{ label: 'DREES, Études et Résultats n° 1381', date: '2026-08-26' }],
  },
  {
    slug: 'reglement-europeen-ia-article-4-maitrise-de-l-ia',
    title: 'Règlement européen sur l’IA : l’obligation de maîtrise de l’IA s’applique',
    excerpt: 'Depuis le 2 février 2025, l’article 4 demande aux organisations qui utilisent l’IA de s’assurer que leurs équipes la maîtrisent suffisamment.',
    category: 'europe',
    publishedAt: '2025-02-02',
    coverAlt: 'Une salle de formation où des soignants suivent une présentation',
    professions: ['cadres-de-sante'],
    markdown:
      'L’article 4 du règlement européen sur l’intelligence artificielle s’applique depuis le 2 février 2025.\n\nIl demande aux fournisseurs et aux organisations qui utilisent des systèmes d’IA de prendre des mesures pour que leurs équipes disposent d’un **niveau suffisant de maîtrise de l’IA**, en tenant compte de leurs connaissances et du contexte d’usage.',
    whatChanges:
      'Un établissement, un cabinet ou une officine qui utilise des outils d’IA doit pouvoir montrer que les personnes concernées ont été formées à leur usage.',
    sources: [{ label: 'Règlement (UE) 2024/1689 sur l’intelligence artificielle, article 4', url: 'https://eur-lex.europa.eu/eli/reg/2024/1689/oj', date: '2024-07-12' }],
  },
]

export const VIDEOS_SEED = [
  { slug: 'dicter-un-courrier-d-adressage', title: 'Dicter un courrier d’adressage entre deux patients', audience: 'Médecine générale', description: 'La consigne, la relecture et les pièges à éviter pour un courrier d’adressage prêt à signer.', alt: 'Un médecin dicte dans son bureau', professions: ['medecins-generalistes'] },
  { slug: 'preparer-sa-tournee-transmissions', title: 'Préparer sa tournée : les transmissions en trois minutes', audience: 'Infirmiers', description: 'Structurer ses notes de passage en transmissions claires, sans donnée identifiante.', alt: 'Une infirmière libérale prépare sa tournée dans sa voiture', professions: ['infirmiers-liberaux'] },
  { slug: 'retirer-les-donnees-identifiantes', title: 'Retirer les données identifiantes avant de coller un texte', audience: 'Tous métiers', description: 'La méthode en quatre réflexes pour ne jamais exposer un patient dans un outil non conforme.', alt: 'Des soignants regardent un écran ensemble', professions: [] },
  { slug: 'recommandation-en-fiche-conseil', title: 'Transformer une recommandation en fiche conseil', audience: 'Pharmacie', description: 'Passer d’une recommandation officielle à une fiche claire pour le patient, relue au comptoir.', alt: 'Une pharmacienne à son comptoir', professions: ['pharmaciens'] },
  { slug: 'support-education-therapeutique', title: 'Monter un support d’éducation thérapeutique', audience: 'Infirmiers', description: 'Créer un support simple et juste, vérifié avant de le remettre.', alt: 'Une infirmière explique un document à une patiente', professions: ['infirmiers-liberaux', 'infirmiers-hospitaliers'] },
  { slug: 'preparer-une-reunion-de-service', title: 'Préparer une réunion de service à partir de ses notes', audience: 'Hôpital et cadres', description: 'De vos notes à un ordre du jour et un compte rendu, en quelques minutes.', alt: 'Une cadre de santé prépare une réunion', professions: ['cadres-de-sante'] },
]

export const EPISODES_SEED = [
  { number: 1, slug: 'scribe-en-consultation', title: 'Scribe en consultation : ce que ça change vraiment', summary: 'Un généraliste raconte ses premiers mois avec un scribe : ce qu’il a gardé, ce qu’il a abandonné.', audience: 'Médecine générale', professions: ['medecins-generalistes'] },
  { number: 2, slug: 'ia-tournee-infirmiere-liberale', title: 'L’IA dans la tournée d’une infirmière libérale', summary: 'Transmissions, administratif, éducation : une infirmière libérale partage ses usages.', audience: 'Infirmiers', professions: ['infirmiers-liberaux'] },
  { number: 3, slug: 'ia-en-officine', title: 'Au comptoir : l’IA en officine', summary: 'Fiches conseil, veille, entretiens : ce qui marche en pharmacie.', audience: 'Pharmacie', professions: ['pharmaciens'] },
  { number: 4, slug: 'preparer-un-staff', title: 'Préparer un staff sans y passer sa soirée', summary: 'Une cadre de santé explique comment elle prépare ses réunions avec l’IA.', audience: 'Hôpital et cadres', professions: ['cadres-de-sante'] },
]

export const PAGES_SEED = [
  {
    slug: 'charte',
    title: 'La charte de la communauté',
    intro: 'L’IA assiste. Le clinicien décide. Quatre engagements tenus sur tout le site.',
    markdown: `## Aucune donnée de patient
Ni sur le forum, ni dans les exemples, ni dans les exercices. Tout message qui en contient est retiré.

## Indépendance
Aucun banc d’essai n’est payé par un éditeur. Les liens d’intérêt des testeurs et des intervenants sont affichés sur chaque contenu.

## Pas de promesse magique
Les gains apportés par l’IA dépendent de l’usage, des données et de l’organisation. Nous montrons ce qui marche, et ce qui ne marche pas.

## Des sources, toujours
Chaque chiffre est daté et renvoie à son origine. Une information sans source n’est pas publiée.

## Qui anime la communauté
IA en santé est animée par Elliacare, organisme de formation à l’IA pour les professionnels de santé. Les contenus de la communauté restent gratuits et indépendants des éditeurs.`,
  },
  {
    slug: 'regles-du-forum',
    title: 'Les règles du forum',
    intro: 'Un espace entre professionnels de santé, pour échanger utilement et en confiance.',
    markdown: `## La règle d’or
**Aucune donnée de patient**, même partielle : pas de nom, pas de date de naissance, pas de détail qui permette de reconnaître une personne. Les messages concernés sont retirés sans préavis.

## Entre pairs
Le forum est réservé aux professionnels et aux étudiants en santé. Chacun s’exprime à titre personnel et reste courtois.

## Pas de publicité
Pas de promotion d’un outil ou d’un service. Si vous avez un lien avec un éditeur, dites-le dans votre message.

## Pas d’avis médical
Le forum parle d’outils et d’usages, pas de cas cliniques de patients identifiables. Il ne remplace ni un avis médical ni les recommandations officielles.

## Modération
Les modérateurs peuvent retirer un message ou suspendre un compte qui ne respecte pas ces règles. Pour signaler un message, utilisez le bouton prévu sur le forum.`,
  },
  {
    slug: 'mentions-legales',
    title: 'Mentions légales',
    markdown: `## Éditeur
Elliacare SAS
Siège : 60 rue François 1er, 75008 Paris
SIRET : 993 318 666 00019
Contact : contact@ia-en-sante.fr

## Directeur de la publication
Franck Lavroff, président d’Elliacare

## Hébergement
Hostinger International Ltd, 61 Lordou Vironos Street, 6023 Larnaca, Chypre. Serveur situé dans l’Union européenne (à confirmer à la mise en ligne).

## Propriété intellectuelle
Les textes, visuels et vidéos du site sont protégés. Toute reproduction demande l’accord préalable de l’éditeur, sauf courte citation avec mention de la source.

## Contenus des membres
Les messages publiés sur le forum engagent leurs auteurs. L’éditeur peut retirer tout contenu contraire aux règles du forum ou à la loi.`,
  },
  {
    slug: 'confidentialite',
    title: 'Confidentialité et données personnelles',
    intro: 'Ce que nous collectons, pourquoi, combien de temps, et comment exercer vos droits.',
    markdown: `## Responsable du traitement
Elliacare SAS, 60 rue François 1er, 75008 Paris. Contact données personnelles : contact@elliacare.com.

## Ce que nous collectons
- **Votre compte** : nom, prénom, adresse e-mail, métier, mode d’exercice et région (facultatifs), mot de passe chiffré.
- **Vos préférences** : abonnement à la lettre, consentement à la mesure d’activité.
- **Votre activité**, seulement si vous l’avez accepté : pages consultées et temps passé sur la plateforme.
- **Vos messages sur le forum**, publics pour les membres.

## Pourquoi
- Gérer votre compte et votre accès au forum (exécution du service).
- Vous envoyer la lettre hebdomadaire (consentement).
- Améliorer les contenus à partir de votre activité (consentement).
- Mesurer l’audience du site de façon globale (consentement, via le bandeau cookies).

## Combien de temps
- Compte : jusqu’à sa suppression, ou 3 ans après votre dernière connexion.
- Activité sur la plateforme : 13 mois, puis suppression automatique.
- Lettre : jusqu’à votre désinscription.

## Qui y a accès
L’équipe d’Elliacare qui anime la communauté, et nos prestataires techniques, dans la limite de leur mission : Hostinger (hébergement en France), HubSpot (gestion des contacts et de la lettre), Google (mesure d’audience, si vous l’acceptez). Vos données ne sont jamais vendues.

## Vos droits
Vous pouvez accéder à vos données, les télécharger, les corriger ou supprimer votre compte depuis **Mon compte**. Pour toute autre demande : contact@elliacare.com. Vous pouvez aussi saisir la CNIL (cnil.fr).`,
  },
  {
    slug: 'cookies',
    title: 'Cookies et traceurs',
    intro: 'Aucun traceur de mesure n’est déposé sans votre accord. Vous pouvez changer d’avis à tout moment.',
    markdown: `## Indispensables (sans consentement)
- **Session** : vous garde connecté à votre compte.
- **Choix de consentement** : mémorise vos préférences pendant 6 mois.

## Mesure d’audience (avec votre accord)
Google Analytics, via Google Tag Manager : nombre de visites, pages consultées, provenance. Durée : 13 mois au plus.

## Suivi des lettres et des formulaires (avec votre accord)
HubSpot : relie vos visites à votre inscription pour vous envoyer des contenus adaptés à votre métier.

## Changer d’avis
Cliquez sur « Cookies » en bas de chaque page pour modifier vos choix.`,
  },
]
