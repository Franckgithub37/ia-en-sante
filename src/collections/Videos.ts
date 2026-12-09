import type { CollectionConfig } from 'payload'
import { canWriteContent, hasRole, publishedOrStaff } from '../access'
import { slugField } from '../fields/slug'
import { revalidateCollection, revalidateCollectionDelete } from '../lib/revalidate'

/**
 * Rubrique 03 · Vidéos d'astuces.
 * La vidéo peut être un fichier envoyé ici (petits formats) ou un lien vers le service
 * vidéo qui sera choisi plus tard (YouTube, Vimeo, Bunny Stream...).
 */
export const Videos: CollectionConfig = {
  slug: 'videos',
  labels: { singular: 'Vidéo d’astuce', plural: 'Vidéos d’astuces' },
  admin: {
    useAsTitle: 'title',
    group: 'Contenus',
    defaultColumns: ['title', 'audience', 'durationMinutes', 'comingSoon', '_status'],
    preview: (doc) => `${process.env.NEXT_PUBLIC_SITE_URL || ''}/videos/${doc?.slug ?? ''}`,
  },
  versions: { drafts: true, maxPerDoc: 20 },
  access: { read: publishedOrStaff, create: canWriteContent, update: canWriteContent, delete: ({ req: { user } }) => hasRole(user, 'editor') },
  defaultSort: 'order',
  fields: [
    { name: 'title', label: 'Titre', type: 'text', required: true },
    { name: 'description', label: 'Description', type: 'textarea', required: true },
    { name: 'poster', label: 'Vignette', type: 'upload', relationTo: 'media' },
    {
      type: 'row',
      fields: [
        { name: 'videoFile', label: 'Fichier vidéo (MP4)', type: 'upload', relationTo: 'media' },
        {
          name: 'embedUrl',
          label: 'Ou lien du service vidéo',
          type: 'text',
          admin: { description: 'Lien YouTube, Vimeo ou Bunny Stream. Prioritaire sur le fichier.' },
        },
      ],
    },
    { name: 'steps', label: 'L’astuce en étapes (texte qui accompagne la vidéo)', type: 'richText' },
    { name: 'transcript', label: 'Transcription (accessibilité et référencement)', type: 'textarea' },
    slugField(),
    { name: 'audience', label: 'Public (ex. Médecine générale)', type: 'text', admin: { position: 'sidebar' } },
    { name: 'durationMinutes', label: 'Durée (min)', type: 'number', admin: { position: 'sidebar' } },
    { name: 'professions', label: 'Métiers concernés', type: 'relationship', relationTo: 'professions', hasMany: true, admin: { position: 'sidebar' } },
    { name: 'comingSoon', label: 'Annoncée « Bientôt »', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
    { name: 'membersOnly', label: 'Réservée aux membres connectés', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
    { name: 'order', label: 'Ordre d’affichage', type: 'number', defaultValue: 100, admin: { position: 'sidebar' } },
    { name: 'publishedAt', label: 'Date de mise en ligne', type: 'date', defaultValue: () => new Date().toISOString(), admin: { position: 'sidebar' } },
  ],
  hooks: {
    afterChange: [revalidateCollection('/videos')],
    afterDelete: [revalidateCollectionDelete('/videos')],
  },
}
