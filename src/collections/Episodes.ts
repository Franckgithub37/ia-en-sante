import type { CollectionConfig } from 'payload'
import { canWriteContent, hasRole, publishedOrStaff } from '../access'
import { slugField } from '../fields/slug'
import { revalidateCollection, revalidateCollectionDelete } from '../lib/revalidate'
import { fetchSpotifyEpisode, spotifyId } from '../lib/spotify'
import { syncPodcast } from '../lib/podcast-sync'

/**
 * Rubrique 06 · Podcast « Santé et IA », publié sur Spotify.
 * Les 15 derniers épisodes arrivent seuls depuis le flux du podcast (au démarrage, chaque jour,
 * ou par le bouton « Synchroniser »). On peut aussi coller un lien Spotify à la main.
 */
export const Episodes: CollectionConfig = {
  slug: 'episodes',
  labels: { singular: 'Épisode', plural: 'Podcast' },
  admin: {
    useAsTitle: 'title',
    group: 'Contenus',
    defaultColumns: ['number', 'title', 'publishedAt', 'durationMinutes', '_status'],
    preview: (doc) => `${process.env.NEXT_PUBLIC_SITE_URL || ''}/podcast/${doc?.slug ?? ''}`,
  },
  versions: { drafts: true, maxPerDoc: 20 },
  access: { read: publishedOrStaff, create: canWriteContent, update: canWriteContent, delete: ({ req: { user } }) => hasRole(user, 'editor') },
  defaultSort: '-number',
  fields: [
    {
      name: 'spotifyUrl',
      label: 'Lien Spotify de l’épisode',
      type: 'text',
      admin: {
        description: 'Ex. https://open.spotify.com/episode/… : le titre, la date, la durée et le numéro se remplissent à l’enregistrement.',
      },
      validate: (v: unknown) => (!v || spotifyId(String(v)) ? true : 'Lien Spotify non reconnu (open.spotify.com/episode/…)'),
    },
    {
      type: 'row',
      fields: [
        { name: 'number', label: 'Numéro', type: 'number', admin: { width: '20%', description: 'Laissé vide : numéro suivant.' } },
        { name: 'title', label: 'Titre', type: 'text', required: true, admin: { description: 'Laissé vide : repris de Spotify.' } },
      ],
    },
    { name: 'summary', label: 'Résumé (2 ou 3 phrases)', type: 'textarea' },
    { name: 'showNotes', label: 'Description de l’épisode (reprise du podcast)', type: 'textarea' },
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
    { name: 'guid', label: 'Identifiant dans le flux', type: 'text', index: true, admin: { position: 'sidebar', readOnly: true } },
    { name: 'comingSoon', label: 'Annoncé « À venir »', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
    { name: 'professions', label: 'Métiers concernés', type: 'relationship', relationTo: 'professions', hasMany: true, admin: { position: 'sidebar' } },
  ],
  endpoints: [
    {
      // POST /api/episodes/sync : relit le flux du podcast et garde les 15 derniers épisodes
      path: '/sync',
      method: 'post',
      handler: async (req) => {
        if (!hasRole(req.user, 'editor', 'automation')) return Response.json({ error: 'Accès refusé' }, { status: 403 })
        try {
          return Response.json(await syncPodcast(req.payload))
        } catch (err) {
          return Response.json({ error: (err as Error).message }, { status: 502 })
        }
      },
    },
  ],
  hooks: {
    beforeValidate: [
      async ({ data, req, originalDoc }) => {
        if (!data) return data
        const url = data.spotifyUrl ?? originalDoc?.spotifyUrl
        const missing = !data.title || !data.publishedAt || !data.durationMinutes
        if (url && missing && spotifyId(url)?.type === 'episode') {
          const info = await fetchSpotifyEpisode(url)
          if (info) {
            data.title ||= info.title
            data.publishedAt ||= info.publishedAt
            data.durationMinutes ||= info.durationMinutes
          }
        }
        if (url) data.comingSoon = false
        if (data.number == null && originalDoc?.number == null) {
          const { totalDocs } = await req.payload.count({ collection: 'episodes', req, overrideAccess: true })
          data.number = totalDocs + 1
        }
        return data
      },
    ],
    afterChange: [revalidateCollection('/podcast')],
    afterDelete: [revalidateCollectionDelete('/podcast')],
  },
}
