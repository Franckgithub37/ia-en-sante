import type { CollectionConfig } from 'payload'
import { canWriteContent, hasRole, publishedOrStaff } from '../access'
import { slugField } from '../fields/slug'
import { ARTICLE_CATEGORIES } from '../lib/constants'
import { revalidateCollection, revalidateCollectionDelete } from '../lib/revalidate'
import { ingestArticle } from '../lib/ingest'

/** Rubrique 04 · Actualités. Alimentée à la main ou par n8n (Notion, case « Validé »). */
export const Articles: CollectionConfig = {
  slug: 'articles',
  labels: { singular: 'Actualité', plural: 'Actualités' },
  admin: {
    useAsTitle: 'title',
    group: 'Contenus',
    defaultColumns: ['title', 'category', 'publishedAt', '_status', 'origin'],
    description: 'Chaque actualité est datée et renvoie à sa source. Les brouillons ne sont pas visibles sur le site.',
    preview: (doc) => `${process.env.NEXT_PUBLIC_SITE_URL || ''}/actualites/${doc?.slug ?? ''}`,
  },
  versions: { drafts: { autosave: { interval: 2000 }, schedulePublish: true }, maxPerDoc: 30 },
  access: { read: publishedOrStaff, create: canWriteContent, update: canWriteContent, delete: ({ req: { user } }) => hasRole(user, 'editor') },
  defaultSort: '-publishedAt',
  fields: [
    { name: 'title', label: 'Titre', type: 'text', required: true },
    { name: 'excerpt', label: 'Chapô (2 à 3 lignes, repris dans les listes et sur Google)', type: 'textarea', required: true, maxLength: 320 },
    { name: 'cover', label: 'Image principale', type: 'upload', relationTo: 'media' },
    { name: 'content', label: 'Article', type: 'richText', required: true },
    {
      name: 'whatChanges',
      label: 'Encadré « Ce que ça change pour vous »',
      type: 'richText',
      admin: { description: 'Facultatif. Les conséquences concrètes pour un soignant, en quelques lignes.' },
    },
    {
      name: 'sources',
      label: 'Sources (au moins une)',
      type: 'array',
      minRows: 1,
      required: true,
      fields: [
        { name: 'label', label: 'Nom de la source', type: 'text', required: true },
        { name: 'url', label: 'Lien', type: 'text' },
        { name: 'date', label: 'Date de la source', type: 'date' },
      ],
    },
    { name: 'gallery', label: 'Images et schémas complémentaires', type: 'upload', relationTo: 'media', hasMany: true },
    slugField(),
    { name: 'publishedAt', label: 'Date affichée', type: 'date', required: true, defaultValue: () => new Date().toISOString(), admin: { position: 'sidebar', date: { pickerAppearance: 'dayOnly', displayFormat: 'dd/MM/yyyy' } } },
    { name: 'category', label: 'Catégorie', type: 'select', required: true, options: [...ARTICLE_CATEGORIES], admin: { position: 'sidebar' } },
    { name: 'professions', label: 'Métiers concernés', type: 'relationship', relationTo: 'professions', hasMany: true, admin: { position: 'sidebar' } },
    { name: 'featured', label: 'À la une sur l’accueil', type: 'checkbox', admin: { position: 'sidebar' } },
    { name: 'author', label: 'Signature', type: 'relationship', relationTo: 'users', admin: { position: 'sidebar' } },
    {
      name: 'origin',
      label: 'Origine',
      type: 'select',
      defaultValue: 'manual',
      options: [
        { label: 'Saisie dans l’administration', value: 'manual' },
        { label: 'Notion via n8n', value: 'n8n' },
      ],
      admin: { position: 'sidebar', readOnly: true },
    },
    { name: 'notionId', label: 'Identifiant Notion', type: 'text', index: true, admin: { position: 'sidebar', readOnly: true } },
  ],
  hooks: {
    afterChange: [revalidateCollection('/actualites')],
    afterDelete: [revalidateCollectionDelete('/actualites')],
  },
  endpoints: [
    {
      // Publication depuis n8n : POST /api/articles/ingest (clé d'API du compte « Automatisation »)
      path: '/ingest',
      method: 'post',
      handler: async (req) => {
        if (!hasRole(req.user, 'automation', 'editor')) return Response.json({ error: 'Accès refusé' }, { status: 403 })
        const body = await req.json?.().catch(() => null)
        if (!body) return Response.json({ error: 'Corps JSON attendu' }, { status: 400 })
        try {
          const result = await ingestArticle(req.payload, body, req.user!)
          return Response.json(result, { status: result.created ? 201 : 200 })
        } catch (err) {
          req.payload.logger.error({ err, msg: 'Ingestion n8n refusée' })
          return Response.json({ error: (err as Error).message }, { status: 422 })
        }
      },
    },
  ],
}
