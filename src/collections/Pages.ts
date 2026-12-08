import type { CollectionConfig } from 'payload'
import { hasRole, publishedOrStaff } from '../access'
import { slugField } from '../fields/slug'
import { revalidateCollection, revalidateCollectionDelete } from '../lib/revalidate'

/** Pages simples : mentions légales, confidentialité, cookies, charte, règles du forum, à propos. */
export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'Page', plural: 'Pages' },
  admin: { useAsTitle: 'title', group: 'Contenus', defaultColumns: ['title', 'slug', 'updatedAt', '_status'] },
  versions: { drafts: true, maxPerDoc: 30 },
  access: {
    read: publishedOrStaff,
    create: ({ req: { user } }) => hasRole(user, 'editor'),
    update: ({ req: { user } }) => hasRole(user, 'editor'),
    delete: ({ req: { user } }) => hasRole(user, 'admin'),
  },
  fields: [
    { name: 'title', label: 'Titre', type: 'text', required: true },
    { name: 'intro', label: 'Chapô', type: 'textarea' },
    { name: 'content', label: 'Contenu', type: 'richText', required: true },
    slugField(),
    {
      name: 'reviewNeeded',
      label: 'À faire valider (DPO, juriste)',
      type: 'checkbox',
      admin: { position: 'sidebar', description: 'Rappel interne, non affiché sur le site.' },
    },
  ],
  hooks: {
    afterChange: [revalidateCollection('')],
    afterDelete: [revalidateCollectionDelete('')],
  },
}
