import type { CollectionConfig } from 'payload'
import { canWriteContent, hasRole, publishedOrStaff } from '../access'
import { slugField } from '../fields/slug'
import { revalidateCollection, revalidateCollectionDelete } from '../lib/revalidate'

/** Rubrique 05 · Masterclass : en direct, puis en replay. */
export const Masterclasses: CollectionConfig = {
  slug: 'masterclasses',
  labels: { singular: 'Masterclass', plural: 'Masterclass' },
  admin: {
    useAsTitle: 'title',
    group: 'Contenus',
    defaultColumns: ['title', 'startsAt', 'speakerName', '_status'],
    preview: (doc) => `${process.env.NEXT_PUBLIC_SITE_URL || ''}/masterclass/${doc?.slug ?? ''}`,
  },
  versions: { drafts: true, maxPerDoc: 20 },
  access: { read: publishedOrStaff, create: canWriteContent, update: canWriteContent, delete: ({ req: { user } }) => hasRole(user, 'editor') },
  defaultSort: '-startsAt',
  fields: [
    { name: 'title', label: 'Titre', type: 'text', required: true },
    { name: 'summary', label: 'Accroche', type: 'textarea', required: true, maxLength: 300 },
    { name: 'cover', label: 'Image', type: 'upload', relationTo: 'media' },
    { name: 'program', label: 'Programme détaillé', type: 'richText' },
    {
      type: 'row',
      fields: [
        { name: 'speakerName', label: 'Intervenant', type: 'text' },
        { name: 'speakerRole', label: 'Fonction de l’intervenant', type: 'text' },
      ],
    },
    { name: 'speakerPhoto', label: 'Photo de l’intervenant (avec son accord)', type: 'upload', relationTo: 'media' },
    {
      type: 'row',
      fields: [
        { name: 'registrationUrl', label: 'Lien d’inscription (Livestorm, Zoom...)', type: 'text' },
        { name: 'replayUrl', label: 'Lien du replay', type: 'text' },
      ],
    },
    { name: 'replayMembersOnly', label: 'Replay réservé aux membres', type: 'checkbox', defaultValue: true },
    slugField(),
    {
      name: 'startsAt',
      label: 'Date et heure',
      type: 'date',
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd/MM/yyyy HH:mm', timeFormat: 'HH:mm' }, description: 'Vide : « Date à venir ».' },
    },
    { name: 'durationMinutes', label: 'Durée (min)', type: 'number', defaultValue: 60, admin: { position: 'sidebar' } },
    { name: 'capacity', label: 'Jauge', type: 'number', admin: { position: 'sidebar' } },
    { name: 'professions', label: 'Métiers concernés', type: 'relationship', relationTo: 'professions', hasMany: true, admin: { position: 'sidebar' } },
  ],
  hooks: {
    afterChange: [revalidateCollection('/masterclass')],
    afterDelete: [revalidateCollectionDelete('/masterclass')],
  },
}
