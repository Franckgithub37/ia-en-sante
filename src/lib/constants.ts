// Listes partagées entre l'administration, le site et les exports.

export const PROFESSIONS = [
  { label: 'Médecin généraliste', value: 'medecin-generaliste' },
  { label: 'Médecin spécialiste', value: 'medecin-specialiste' },
  { label: 'Infirmier, infirmière libéral(e)', value: 'infirmier-liberal' },
  { label: 'Infirmier, infirmière hospitalier(e)', value: 'infirmier-hospitalier' },
  { label: 'Infirmier en pratique avancée (IPA)', value: 'ipa' },
  { label: 'Pharmacien, pharmacienne', value: 'pharmacien' },
  { label: 'Kinésithérapeute', value: 'kinesitherapeute' },
  { label: 'Sage-femme', value: 'sage-femme' },
  { label: 'Autre paramédical', value: 'paramedical' },
  { label: 'Cadre de santé', value: 'cadre-de-sante' },
  { label: 'Biologie et laboratoire', value: 'biologie' },
  { label: 'Direction d’établissement', value: 'direction' },
  { label: 'Étudiant en santé', value: 'etudiant' },
  { label: 'Autre', value: 'autre' },
] as const

export const PRACTICES = [
  { label: 'Libéral', value: 'liberal' },
  { label: 'Hôpital public', value: 'hopital' },
  { label: 'Clinique, établissement privé', value: 'clinique' },
  { label: 'Médico-social', value: 'medico-social' },
  { label: 'Centre de santé, maison de santé', value: 'centre' },
  { label: 'Étudiant', value: 'etudiant' },
  { label: 'Autre', value: 'autre' },
] as const

export const REGIONS = [
  'Auvergne-Rhône-Alpes',
  'Bourgogne-Franche-Comté',
  'Bretagne',
  'Centre-Val de Loire',
  'Corse',
  'Grand Est',
  'Hauts-de-France',
  'Île-de-France',
  'Normandie',
  'Nouvelle-Aquitaine',
  'Occitanie',
  'Pays de la Loire',
  'Provence-Alpes-Côte d’Azur',
  'Outre-mer',
  'Belgique',
  'Suisse',
  'Québec et Canada',
  'Afrique francophone',
  'Autre',
].map((r) => ({ label: r, value: r }))

/** Contenus qu'un membre peut recevoir par e-mail (repris dans HubSpot, propriété iaes_interets). */
export const INTERESTS = [
  { label: 'Actualités et lettre News IA', value: 'actualites' },
  { label: 'Nouvelles vidéos d’astuces', value: 'videos' },
  { label: 'Nouveaux épisodes du podcast', value: 'podcast' },
  { label: 'Masterclass : annonces et replays', value: 'masterclass' },
  { label: 'Nouveaux bancs d’essai', value: 'bancs' },
] as const

export const TOOL_CATEGORIES = [
  { label: 'Scribes et dictée', value: 'scribes' },
  { label: 'Assistants généralistes', value: 'assistants' },
  { label: 'Recherche et bibliographie', value: 'recherche' },
  { label: 'Documents et synthèse', value: 'documents' },
  { label: 'Secrétariat et organisation', value: 'secretariat' },
  { label: 'Imagerie et aide au diagnostic', value: 'imagerie' },
] as const

export const ARTICLE_CATEGORIES = [
  { label: 'Réglementation', value: 'reglementation' },
  { label: 'Étude', value: 'etude' },
  { label: 'Chiffres', value: 'chiffres' },
  { label: 'Outils', value: 'outils' },
  { label: 'Europe', value: 'europe' },
  { label: 'Pratique', value: 'pratique' },
  { label: 'Événement', value: 'evenement' },
] as const

export const SCORE_CRITERIA = [
  { key: 'utilite', label: 'Utilité clinique' },
  { key: 'fiabilite', label: 'Fiabilité' },
  { key: 'donnees', label: 'Données' },
  { key: 'priseEnMain', label: 'Prise en main' },
  { key: 'prix', label: 'Prix' },
] as const

export const labelOf = (list: ReadonlyArray<{ label: string; value: string }>, value?: string | null) =>
  list.find((x) => x.value === value)?.label ?? value ?? ''
