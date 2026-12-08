import type { CollectionConfig } from 'payload'
import { canWriteTools, isStaff } from '../access'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Média', plural: 'Médias' },
  admin: { group: 'Contenus', defaultColumns: ['filename', 'alt', 'kind', 'updatedAt'] },
  access: {
    read: () => true,
    create: canWriteTools,
    update: canWriteTools,
    delete: ({ req: { user } }) => isStaff(user),
  },
  fields: [
    {
      name: 'alt',
      label: 'Texte alternatif (décrit l’image pour les lecteurs d’écran et Google)',
      type: 'text',
      required: true,
    },
    {
      name: 'kind',
      label: 'Nature',
      type: 'select',
      defaultValue: 'photo',
      options: [
        { label: 'Photo', value: 'photo' },
        { label: 'Illustration générée', value: 'generated' },
        { label: 'Schéma', value: 'diagram' },
        { label: 'Logo', value: 'logo' },
        { label: 'Vidéo', value: 'video' },
        { label: 'Audio', value: 'audio' },
      ],
    },
    { name: 'credit', label: 'Crédit ou source', type: 'text' },
  ],
  upload: {
    staticDir: process.env.MEDIA_DIR || 'media',
    mimeTypes: ['image/*', 'video/mp4', 'video/webm', 'audio/mpeg', 'audio/mp4', 'application/pdf'],
    focalPoint: true,
    imageSizes: [
      { name: 'thumb', width: 480, height: 320, position: 'centre', formatOptions: { format: 'webp', options: { quality: 78 } } },
      { name: 'card', width: 960, height: 640, position: 'centre', formatOptions: { format: 'webp', options: { quality: 80 } } },
      { name: 'wide', width: 1600, formatOptions: { format: 'webp', options: { quality: 80 } } },
      { name: 'og', width: 1200, height: 630, position: 'centre', formatOptions: { format: 'jpeg', options: { quality: 82 } } },
    ],
    adminThumbnail: 'thumb',
  },
}
