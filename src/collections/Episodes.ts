import type { CollectionConfig } from 'payload'
import { canWriteContent, hasRole, publishedOrStaff } from '../access'
import { slugField } from '../fields/slug'
import { revalidateCollection, revalidateCollectionDelete } from '../lib/revalidate'

/** Rubrique 06 · Podcast. L'audio est hébergé chez le service de podcast (flux RSS) ou envoyé ici. */
export const Episodes: CollectionConfig = {
  slug: 'episodes',
  labels: { singular: 'Épisode', plural: 'Podcast' },
  admin: {
    useAsTitle: 'title',
    group: 'Contenus',
    defaultColumns: ['number', 'title', 'guestName', 'comingSoon', '_status'],
    preview: (doc) => `${process.env.NEXT_PUBLIC_SITE_URL || ''}/podcast/${doc?.slug ?? ''}`,
  },
  versions: { drafts: true, maxPerDoc: 20 },
  access: { read: publishedOrStaff, create: canWriteContent, update: canWriteContent, delete: ({ req: { user } }) => hasRole(user, 'editor') },
  defaultSort: '-number',
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'number', label: 'Numéro', type: 'number', required: true, admin: { width: '20%' } },
        { name: 'title', label: 'Titre', type: 'text', required: true },
      ],
    },
    { name: 'summary', label: 'Résumé', type: 'textarea', required: true },
    {
      type: 'row',
      fields: [
        { name: 'guestName', label: 'Invité', type: 'text' },
        { name: 'guestRole', label: 'Métier de l’invité', type: 'text' },
      ],
    },
    { name: 'cover', label: 'Image', type: 'upload', relationTo: 'media' },
    {
      type: 'row',
      fields: [
        { name: 'audioFile', label: 'Fichier audio (MP3)', type: 'upload', relationTo: 'media' },
        { name: 'audioUrl', label: 'Ou lien de l’épisode (service de podcast)', type: 'text' },
      ],
    },
    { name: 'notes', label: 'Notes de l’épisode (liens, outils cités)', type: 'richText' },
    { name: 'transcript', label: 'Transcription', type: 'textarea' },
    slugField(),
    { name: 'audience', label: 'Public (ex. Infirmiers)', type: 'text', admin: { position: 'sidebar' } },
    { name: 'durationMinutes', label: 'Durée (min)', type: 'number', admin: { position: 'sidebar' } },
    { name: 'publishedAt', label: 'Date de diffusion', type: 'date', admin: { position: 'sidebar' } },
    { name: 'comingSoon', label: 'Annoncé « À venir »', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
    { name: 'professions', label: 'Métiers concernés', type: 'relationship', relationTo: 'professions', hasMany: true, admin: { position: 'sidebar' } },
  ],
  hooks: {
    afterChange: [revalidateCollection('/podcast')],
    afterDelete: [revalidateCollectionDelete('/podcast')],
  },
}
