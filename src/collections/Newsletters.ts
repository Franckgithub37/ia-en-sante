import type { CollectionConfig } from 'payload'
import { hasRole, isStaff } from '../access'
import { INTERESTS, PROFESSIONS } from '../lib/constants'
import { recipients, sendNewsletter, suggestContent } from '../lib/newsletter'
import type { Newsletter } from '../payload-types'

/**
 * Lettre « News IA » : on compose (ou on laisse remplir avec les nouveautés), on prévisualise,
 * on s'envoie un test, puis on envoie aux membres qui ont choisi ces contenus.
 */
export const Newsletters: CollectionConfig = {
  slug: 'newsletters',
  labels: { singular: 'Lettre', plural: 'Lettres News IA' },
  admin: {
    useAsTitle: 'subject',
    group: 'Communication',
    defaultColumns: ['subject', 'status', 'recipientsCount', 'sentAt', 'updatedAt'],
    description: 'Composez la lettre, prévisualisez-la, envoyez-vous un test, puis envoyez-la aux membres.',
  },
  access: {
    read: ({ req: { user } }) => isStaff(user),
    create: ({ req: { user } }) => hasRole(user, 'editor'),
    update: ({ req: { user } }) => hasRole(user, 'editor'),
    delete: ({ req: { user } }) => hasRole(user, 'admin'),
  },
  fields: [
    {
      type: 'ui',
      name: 'actions',
      admin: { components: { Field: '/components/admin/NewsletterActions#NewsletterActions' } },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Contenu',
          fields: [
            { name: 'subject', label: 'Objet de l’e-mail', type: 'text', required: true, maxLength: 120 },
            { name: 'preheader', label: 'Texte d’aperçu (affiché après l’objet dans la boîte de réception)', type: 'text', maxLength: 140 },
            { name: 'headline', label: 'Grand titre en haut de la lettre (sinon l’objet)', type: 'text', maxLength: 80 },
            { name: 'intro', label: 'Mot d’introduction', type: 'textarea' },
            {
              name: 'articles',
              label: 'Actualités (3 conseillées)',
              type: 'relationship',
              relationTo: 'articles',
              hasMany: true,
              maxRows: 5,
            },
            { name: 'video', label: 'Vidéo d’astuce', type: 'relationship', relationTo: 'videos' },
            { name: 'episode', label: 'Épisode du podcast', type: 'relationship', relationTo: 'episodes' },
            { name: 'tool', label: 'Banc d’essai (facultatif)', type: 'relationship', relationTo: 'tools' },
            { name: 'masterclass', label: 'Prochaine masterclass (facultatif)', type: 'relationship', relationTo: 'masterclasses' },
            { name: 'tip', label: 'L’astuce de la semaine (facultatif : une consigne, un réflexe, 3 lignes)', type: 'textarea' },
            {
              type: 'row',
              fields: [
                { name: 'forumTitle', label: 'Sujet du forum à mettre en avant (facultatif)', type: 'text' },
                { name: 'forumUrl', label: 'Lien du sujet', type: 'text' },
              ],
            },
          ],
        },
        {
          label: 'Destinataires',
          fields: [
            {
              name: 'audienceInterests',
              label: 'Membres ayant choisi au moins un de ces envois (vide : tous les abonnés)',
              type: 'select',
              hasMany: true,
              options: INTERESTS.map((o) => ({ ...o })),
            },
            {
              name: 'audienceProfessions',
              label: 'Seulement ces métiers (vide : tous les métiers)',
              type: 'select',
              hasMany: true,
              options: PROFESSIONS.map((o) => ({ ...o })),
            },
          ],
        },
      ],
    },
    {
      name: 'status',
      label: 'État',
      type: 'select',
      defaultValue: 'draft',
      options: [
        { label: 'Brouillon', value: 'draft' },
        { label: 'Envoi en cours', value: 'sending' },
        { label: 'Envoyée', value: 'sent' },
      ],
      admin: { position: 'sidebar', readOnly: true },
    },
    { name: 'sentAt', label: 'Envoyée le', type: 'date', admin: { position: 'sidebar', readOnly: true } },
    { name: 'recipientsCount', label: 'Destinataires', type: 'number', admin: { position: 'sidebar', readOnly: true } },
    { name: 'failedCount', label: 'Échecs d’envoi', type: 'number', admin: { position: 'sidebar', readOnly: true } },
  ],
  endpoints: [
    {
      // POST /api/newsletters/:id/fill : remplit avec les nouveautés depuis la dernière lettre
      path: '/:id/fill',
      method: 'post',
      handler: async (req) => {
        if (!hasRole(req.user, 'editor')) return Response.json({ error: 'Accès refusé' }, { status: 403 })
        const id = req.routeParams?.id as string
        const s = await suggestContent(req.payload)
        const doc = await req.payload.update({ collection: 'newsletters', id, data: s, overrideAccess: true })
        return Response.json({ ok: true, doc: { id: doc.id } })
      },
    },
    {
      // GET /api/newsletters/:id/audience : nombre de destinataires
      path: '/:id/audience',
      method: 'get',
      handler: async (req) => {
        if (!isStaff(req.user)) return Response.json({ error: 'Accès refusé' }, { status: 403 })
        const doc = (await req.payload.findByID({ collection: 'newsletters', id: req.routeParams?.id as string, depth: 0, overrideAccess: true })) as Newsletter
        const list = await recipients(req.payload, doc)
        return Response.json({ count: list.length, smtp: Boolean(process.env.SMTP_HOST) })
      },
    },
    {
      // POST /api/newsletters/:id/test : envoie la lettre à l'adresse de la personne connectée
      path: '/:id/test',
      method: 'post',
      handler: async (req) => {
        if (!hasRole(req.user, 'editor')) return Response.json({ error: 'Accès refusé' }, { status: 403 })
        const doc = (await req.payload.findByID({ collection: 'newsletters', id: req.routeParams?.id as string, depth: 2, overrideAccess: true })) as Newsletter
        try {
          await sendNewsletter(req.payload, doc, { testTo: (req.user as { email: string }).email })
          return Response.json({ ok: true, to: (req.user as { email: string }).email })
        } catch (err) {
          return Response.json({ error: (err as Error).message }, { status: 400 })
        }
      },
    },
    {
      // POST /api/newsletters/:id/send : envoi aux membres (une seule fois)
      path: '/:id/send',
      method: 'post',
      handler: async (req) => {
        if (!hasRole(req.user, 'editor')) return Response.json({ error: 'Accès refusé' }, { status: 403 })
        const id = req.routeParams?.id as string
        const doc = (await req.payload.findByID({ collection: 'newsletters', id, depth: 2, overrideAccess: true })) as Newsletter
        if (doc.status !== 'draft') return Response.json({ error: 'Cette lettre a déjà été envoyée.' }, { status: 409 })
        if (!process.env.SMTP_HOST) return Response.json({ error: 'Aucun serveur d’envoi configuré (SMTP_HOST).' }, { status: 400 })
        const sentAt = new Date().toISOString()
        await req.payload.update({ collection: 'newsletters', id, data: { status: 'sending', sentAt }, overrideAccess: true })
        // L'envoi continue en arrière-plan : la page affiche l'état
        void (async () => {
          const res = await sendNewsletter(req.payload, { ...doc, sentAt }).catch((err) => {
            req.payload.logger.error({ err, msg: 'Envoi de la lettre interrompu' })
            return { sent: 0, failed: -1 }
          })
          await req.payload.update({ collection: 'newsletters', id, data: { status: 'sent', recipientsCount: res.sent, failedCount: Math.max(0, res.failed) }, overrideAccess: true })
        })()
        return Response.json({ ok: true, started: true })
      },
    },
  ],
}
