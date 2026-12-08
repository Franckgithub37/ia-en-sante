import type { CollectionConfig } from 'payload'
import { canWriteTools, hasRole, publishedOrStaff } from '../access'
import { slugField } from '../fields/slug'
import { SCORE_CRITERIA, TOOL_CATEGORIES } from '../lib/constants'
import { revalidateCollection, revalidateCollectionDelete } from '../lib/revalidate'

const score = (name: string, label: string) => ({
  name,
  label,
  type: 'number' as const,
  min: 0,
  max: 5,
  required: true,
  admin: { step: 0.5, width: '20%' },
})

/** Rubrique 01 · Bancs d'essai. Chaque outil passe la même grille. */
export const Tools: CollectionConfig = {
  slug: 'tools',
  labels: { singular: 'Banc d’essai', plural: 'Bancs d’essai' },
  admin: {
    useAsTitle: 'name',
    group: 'Contenus',
    defaultColumns: ['name', 'category', 'overall', 'testedAt', '_status'],
    description: 'Même grille pour tous les outils, notes sur 5. Liens d’intérêt obligatoirement renseignés.',
    preview: (doc) => `${process.env.NEXT_PUBLIC_SITE_URL || ''}/bancs-essai/${doc?.slug ?? ''}`,
  },
  versions: { drafts: { autosave: { interval: 2000 } }, maxPerDoc: 30 },
  access: { read: publishedOrStaff, create: canWriteTools, update: canWriteTools, delete: ({ req: { user } }) => hasRole(user, 'editor') },
  defaultSort: '-testedAt',
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Fiche',
          fields: [
            { name: 'name', label: 'Nom de l’outil', type: 'text', required: true },
            {
              type: 'row',
              fields: [
                { name: 'vendor', label: 'Éditeur', type: 'text' },
                { name: 'website', label: 'Site officiel', type: 'text' },
              ],
            },
            { name: 'summary', label: 'En une phrase : à quoi il sert', type: 'textarea', required: true, maxLength: 260 },
            { name: 'logo', label: 'Logo (fond transparent)', type: 'upload', relationTo: 'media' },
            { name: 'screenshots', label: 'Captures d’écran (sans aucune donnée de patient)', type: 'upload', relationTo: 'media', hasMany: true },
            {
              type: 'row',
              fields: [
                { name: 'pricing', label: 'Prix constaté', type: 'text' },
                {
                  name: 'hosting',
                  label: 'Hébergement des données',
                  type: 'select',
                  options: [
                    { label: 'HDS certifié', value: 'hds' },
                    { label: 'Union européenne', value: 'ue' },
                    { label: 'Hors UE', value: 'hors-ue' },
                    { label: 'Non précisé par l’éditeur', value: 'inconnu' },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Test et notes',
          fields: [
            {
              name: 'tasks',
              label: 'Tâches testées',
              type: 'array',
              fields: [{ name: 'task', label: 'Tâche', type: 'text', required: true }],
            },
            {
              name: 'scores',
              label: 'Grille (sur 5)',
              type: 'group',
              fields: [{ type: 'row', fields: SCORE_CRITERIA.map((c) => score(c.key, c.label)) }],
            },
            {
              name: 'overall',
              label: 'Note globale (calculée)',
              type: 'number',
              admin: { readOnly: true, position: 'sidebar' },
            },
            { name: 'strengths', label: 'Points forts', type: 'array', fields: [{ name: 'text', label: 'Point fort', type: 'text', required: true }] },
            { name: 'limits', label: 'Limites', type: 'array', fields: [{ name: 'text', label: 'Limite', type: 'text', required: true }] },
            { name: 'verdict', label: 'Verdict détaillé', type: 'richText' },
            { name: 'testedBy', label: 'Testé par (prénom, métier)', type: 'text' },
            {
              name: 'conflicts',
              label: 'Liens d’intérêt',
              type: 'textarea',
              required: true,
              defaultValue: 'Aucun lien avec l’éditeur. Outil testé avec un compte payé par la communauté.',
            },
          ],
        },
      ],
    },
    slugField('name'),
    { name: 'category', label: 'Catégorie', type: 'select', required: true, options: [...TOOL_CATEGORIES], admin: { position: 'sidebar' } },
    { name: 'testedAt', label: 'Date du test', type: 'date', required: true, defaultValue: () => new Date().toISOString(), admin: { position: 'sidebar', date: { pickerAppearance: 'dayOnly', displayFormat: 'dd/MM/yyyy' } } },
    { name: 'professions', label: 'Métiers concernés', type: 'relationship', relationTo: 'professions', hasMany: true, admin: { position: 'sidebar' } },
    {
      name: 'isExample',
      label: 'Fiche d’exemple (outil fictif)',
      type: 'checkbox',
      admin: { position: 'sidebar', description: 'Affiche la mention « Exemple, outil fictif » et exclut la fiche de Google.' },
    },
  ],
  hooks: {
    beforeChange: [
      ({ data }) => {
        const s = data?.scores as Record<string, number> | undefined
        if (s) {
          const values = SCORE_CRITERIA.map((c) => Number(s[c.key])).filter((v) => !Number.isNaN(v))
          if (values.length) data.overall = Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10
        }
        return data
      },
    ],
    afterChange: [revalidateCollection('/bancs-essai')],
    afterDelete: [revalidateCollectionDelete('/bancs-essai')],
  },
}
