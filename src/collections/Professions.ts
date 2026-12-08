import type { CollectionConfig } from 'payload'
import { canWriteContent, hasRole } from '../access'
import { slugField } from '../fields/slug'
import { revalidateCollection, revalidateCollectionDelete } from '../lib/revalidate'

/**
 * Pages métier (« IA pour les infirmiers libéraux »...). Chacune rassemble
 * automatiquement les actualités, bancs d'essai, vidéos, masterclass et épisodes reliés.
 * Ce sont les pages qui portent le référencement par profession.
 */
export const Professions: CollectionConfig = {
  slug: 'professions',
  labels: { singular: 'Page métier', plural: 'Pages métier' },
  admin: {
    useAsTitle: 'name',
    group: 'Contenus',
    defaultColumns: ['order', 'name', 'slug'],
    preview: (doc) => `${process.env.NEXT_PUBLIC_SITE_URL || ''}/metiers/${doc?.slug ?? ''}`,
  },
  access: { read: () => true, create: canWriteContent, update: canWriteContent, delete: ({ req: { user } }) => hasRole(user, 'admin') },
  defaultSort: 'order',
  fields: [
    { name: 'name', label: 'Métier (pluriel, ex. Infirmiers libéraux)', type: 'text', required: true },
    { name: 'headline', label: 'Titre de la page', type: 'text', required: true, admin: { description: 'Ex. « L’IA pour les infirmiers libéraux : usages, outils, précautions »' } },
    { name: 'intro', label: 'Introduction', type: 'textarea', required: true },
    { name: 'useCases', label: 'Cas d’usage concrets', type: 'array', fields: [
      { name: 'title', label: 'Cas d’usage', type: 'text', required: true },
      { name: 'text', label: 'En pratique', type: 'textarea' },
    ] },
    { name: 'body', label: 'Contenu complémentaire', type: 'richText' },
    { name: 'faq', label: 'Questions fréquentes', type: 'array', fields: [
      { name: 'question', label: 'Question', type: 'text', required: true },
      { name: 'answer', label: 'Réponse', type: 'textarea', required: true },
    ] },
    { name: 'forumCategoryUrl', label: 'Lien de la catégorie du forum', type: 'text' },
    slugField('name'),
    { name: 'order', label: 'Ordre', type: 'number', defaultValue: 100, admin: { position: 'sidebar' } },
  ],
  hooks: {
    afterChange: [revalidateCollection('/metiers')],
    afterDelete: [revalidateCollectionDelete('/metiers')],
  },
}
