import type { CollectionConfig, Where } from 'payload'
import { hasRole, isMember, isStaff } from '../access'
import { INTERESTS, PRACTICES, PROFESSIONS, REGIONS, labelOf } from '../lib/constants'
import { eraseMember, syncMember, upsertMembers } from '../lib/hubspot'
import { verifyUnsubscribe } from '../lib/newsletter'
import { memberActivity } from '../lib/stats'

const emailVerification = Boolean(process.env.SMTP_HOST)
const site = () => process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

const csvCell = (v: unknown) => {
  const s = v === null || v === undefined ? '' : String(v)
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

/**
 * Les adhérents de la communauté. Ils ont un compte sur le site (et donc sur le forum),
 * mais n'accèdent jamais à l'administration.
 */
export const Members: CollectionConfig = {
  slug: 'members',
  labels: { singular: 'Membre', plural: 'Membres' },
  admin: {
    useAsTitle: 'email',
    group: 'Communauté',
    defaultColumns: ['email', 'firstName', 'lastName', 'profession', 'region', 'lastSeenAt', 'createdAt'],
    listSearchableFields: ['email', 'firstName', 'lastName'],
    description:
      'Adhérents de la communauté. Export Excel (CSV) depuis le tableau de bord, avec filtres par métier, région et date.',
  },
  auth: {
    tokenExpiration: 60 * 60 * 24 * 30,
    maxLoginAttempts: 10,
    lockTime: 10 * 60 * 1000,
    cookies: { sameSite: 'Lax', secure: process.env.NODE_ENV === 'production' },
    verify: emailVerification
      ? {
          generateEmailSubject: () => 'Confirmez votre adresse - IA en santé',
          generateEmailHTML: ({ token, user }) =>
            `<p>Bonjour ${(user as { firstName?: string }).firstName ?? ''},</p><p>Bienvenue dans la communauté IA en santé. Confirmez votre adresse en cliquant ici :</p><p><a href="${site()}/confirmer?token=${token}">Confirmer mon adresse</a></p><p>Si vous n'êtes pas à l'origine de cette inscription, ignorez ce message.</p>`,
        }
      : false,
    forgotPassword: {
      generateEmailSubject: () => 'Nouveau mot de passe - IA en santé',
      generateEmailHTML: (args) =>
        `<p>Pour choisir un nouveau mot de passe, cliquez ici :</p><p><a href="${site()}/reinitialiser?token=${args?.token}">Choisir un nouveau mot de passe</a></p><p>Ce lien expire dans une heure.</p>`,
    },
  },
  access: {
    admin: () => false,
    create: () => true,
    read: ({ req: { user } }) => {
      // Données personnelles : administrateur, éditeur et modérateur seulement (pas le testeur ni l'automatisation)
      if (hasRole(user, 'moderator', 'editor')) return true
      if (isMember(user)) return { id: { equals: user!.id } }
      return false
    },
    update: ({ req: { user } }) => {
      if (hasRole(user, 'moderator')) return true
      if (isMember(user)) return { id: { equals: user!.id } }
      return false
    },
    delete: ({ req: { user } }) => {
      if (hasRole(user, 'admin')) return true
      if (isMember(user)) return { id: { equals: user!.id } }
      return false
    },
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'firstName', label: 'Prénom', type: 'text', required: true },
        { name: 'lastName', label: 'Nom', type: 'text', required: true },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'profession', label: 'Métier', type: 'select', required: true, options: [...PROFESSIONS], index: true },
        { name: 'specialty', label: 'Spécialité', type: 'text' },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'practice', label: 'Mode d’exercice', type: 'select', options: [...PRACTICES] },
        { name: 'region', label: 'Région ou pays', type: 'select', options: REGIONS, index: true },
      ],
    },
    {
      name: 'forumUsername',
      label: 'Pseudo sur le forum',
      type: 'text',
      admin: { description: 'Créé automatiquement à la première connexion au forum.' },
    },
    {
      type: 'collapsible',
      label: 'Consentements',
      fields: [
        { name: 'acceptedCharterAt', label: 'Charte acceptée le', type: 'date', admin: { readOnly: true }, access: { update: () => false } },
        {
          name: 'interests',
          label: 'Envois souhaités par e-mail',
          type: 'select',
          hasMany: true,
          options: INTERESTS.map((o) => ({ ...o })),
          admin: { description: 'Repris dans HubSpot (propriété « Envois souhaités ») pour cibler les campagnes.' },
        },
        { name: 'newsletter', label: 'Reçoit au moins un envoi', type: 'checkbox', defaultValue: false, admin: { readOnly: true, description: 'Calculé à partir des envois souhaités.' } },
        {
          name: 'consentActivity',
          label: 'Accepte la mesure de son activité sur la plateforme',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            description:
              'Sans ce consentement, aucune donnée d’activité n’est enregistrée pour ce membre (il reste compté dans les chiffres globaux anonymes).',
          },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Suivi (lecture seule)',
      admin: { initCollapsed: true },
      fields: [
        { name: 'lastSeenAt', label: 'Dernière visite', type: 'date', index: true, admin: { readOnly: true }, access: { update: ({ req: { user } }) => isStaff(user) } },
        { name: 'source', label: 'Origine de l’inscription', type: 'text', admin: { readOnly: true }, access: { update: () => false } },
        { name: 'hubspotSyncedAt', label: 'Envoyé à HubSpot le', type: 'date', admin: { readOnly: true }, access: { create: () => false, update: ({ req: { user } }) => isStaff(user) } },
        {
          name: 'status',
          label: 'Statut',
          type: 'select',
          defaultValue: 'active',
          options: [
            { label: 'Actif', value: 'active' },
            { label: 'Suspendu (modération)', value: 'suspended' },
          ],
          access: { create: ({ req: { user } }) => isStaff(user), update: ({ req: { user } }) => hasRole(user, 'moderator') },
        },
        { name: 'moderationNote', label: 'Note de modération', type: 'textarea', access: { read: ({ req: { user } }) => isStaff(user), create: ({ req: { user } }) => isStaff(user), update: ({ req: { user } }) => isStaff(user) } },
      ],
    },
  ],
  hooks: {
    afterDelete: [
      async ({ id, doc, req }) => {
        // Droit à l'effacement : l'historique d'activité part avec le compte, le contact HubSpot aussi
        await req.payload.delete({ collection: 'activity', where: { member: { equals: id } }, overrideAccess: true }).catch(() => null)
        if (doc?.email) await eraseMember(doc.email, req.payload.logger)
      },
    ],
    beforeChange: [
      ({ data, operation }) => {
        if (Array.isArray(data.interests)) data.interests = [...new Set(data.interests)].filter((v) => INTERESTS.some((i) => i.value === v))
        // Compatibilité : une ancienne case « lettre » cochée vaut abonnement aux actualités
        if (operation === 'create' && !data.interests?.length && data.newsletter) data.interests = ['actualites']
        if (Array.isArray(data.interests)) data.newsletter = data.interests.length > 0
        if (operation === 'create') {
          data.acceptedCharterAt = new Date().toISOString()
          data.lastSeenAt = new Date().toISOString()
        }
        return data
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
        if (req.context?.skipHubspot) return doc
        const watched = ['email', 'firstName', 'lastName', 'profession', 'practice', 'region', 'interests', 'status']
        const changed = operation === 'create' || watched.some((k) => JSON.stringify(doc[k]) !== JSON.stringify(previousDoc?.[k]))
        if (!changed) return doc
        const interestsChanged = operation === 'create' || JSON.stringify(doc.interests ?? []) !== JSON.stringify(previousDoc?.interests ?? [])
        const ok = await syncMember(
          {
            email: doc.email,
            firstName: doc.firstName,
            lastName: doc.lastName,
            profession: doc.profession,
            practice: doc.practice,
            region: doc.region,
            interests: doc.interests,
            status: doc.status,
            createdAt: doc.createdAt,
            lastSeenAt: doc.lastSeenAt,
            source: doc.source,
          },
          req.payload.logger,
          interestsChanged,
        )
        if (ok) {
          await req.payload.update({
            collection: 'members',
            id: doc.id,
            data: { hubspotSyncedAt: new Date().toISOString() },
            context: { skipHubspot: true },
            overrideAccess: true,
            req,
          })
        }
        return doc
      },
    ],
  },
  endpoints: [
    {
      // POST /api/members/unsubscribe?m=ID&t=JETON : désinscription en un clic (lien des e-mails)
      path: '/unsubscribe',
      method: 'post',
      handler: async (req) => {
        const q = req.query as Record<string, string | undefined>
        let m = q.m
        let t = q.t
        if (!m || !t) {
          const body = await req.formData?.().catch(() => null)
          m ||= body?.get('m')?.toString()
          t ||= body?.get('t')?.toString()
        }
        if (!m || !t || !verifyUnsubscribe(m, t)) return Response.json({ error: 'Lien de désinscription invalide' }, { status: 400 })
        await req.payload.update({ collection: 'members', id: m, data: { interests: [] }, overrideAccess: true }).catch(() => null)
        return Response.json({ ok: true })
      },
    },
    {
      // POST /api/members/hubspot-sync : envoie tous les membres à HubSpot (rattrapage, administrateur)
      path: '/hubspot-sync',
      method: 'post',
      handler: async (req) => {
        if (!hasRole(req.user, 'admin')) return Response.json({ error: 'Accès refusé' }, { status: 403 })
        const all = await req.payload.find({ collection: 'members', limit: 0, pagination: false, depth: 0, overrideAccess: true })
        const n = await upsertMembers(
          all.docs.map((m) => ({
            email: m.email,
            firstName: m.firstName,
            lastName: m.lastName,
            profession: m.profession,
            practice: m.practice,
            region: m.region,
            interests: m.interests as string[] | null,
            status: m.status,
            createdAt: m.createdAt,
            lastSeenAt: m.lastSeenAt,
            source: m.source,
          })),
          req.payload.logger,
        )
        return Response.json({ members: all.docs.length, synced: n })
      },
    },
    {
      // Export Excel (CSV ; séparateur point-virgule, compatible Excel français)
      path: '/export',
      method: 'get',
      handler: async (req) => {
        if (!hasRole(req.user, 'moderator', 'editor')) return Response.json({ error: 'Accès refusé' }, { status: 403 })
        const q = req.query as Record<string, string | undefined>
        const where: Where = { and: [] as Where[] }
        if (q.profession) (where.and as Where[]).push({ profession: { equals: q.profession } })
        if (q.region) (where.and as Where[]).push({ region: { equals: q.region } })
        if (q.since) (where.and as Where[]).push({ createdAt: { greater_than_equal: q.since } })
        if (q.newsletter === '1') (where.and as Where[]).push({ newsletter: { equals: true } })
        if (q.interest) (where.and as Where[]).push({ interests: { contains: q.interest } })
        const { docs } = await req.payload.find({ collection: 'members', where, limit: 100000, pagination: false, depth: 0, overrideAccess: true })
        const activity = await memberActivity(req.payload, 30)
        const header = [
          'Email', 'Prénom', 'Nom', 'Métier', 'Spécialité', 'Mode d’exercice', 'Région', 'Inscrit le', 'Dernière visite',
          'Visites 30 j', 'Temps 30 j (min)', 'Envois souhaités', 'Mesure d’activité acceptée', 'Statut',
        ]
        const rows = docs.map((m) => {
          const a = activity.get(String(m.id))
          return [
            m.email, m.firstName, m.lastName, labelOf(PROFESSIONS, m.profession), m.specialty, labelOf(PRACTICES, m.practice),
            m.region, m.createdAt?.slice(0, 10), m.lastSeenAt?.slice(0, 10), a?.views ?? 0, a ? Math.round(a.seconds / 60) : 0,
            (m.interests ?? []).map((v) => labelOf(INTERESTS, v)).join(', '), m.consentActivity ? 'oui' : 'non', m.status,
          ].map(csvCell).join(';')
        })
        const body = '﻿' + [header.map(csvCell).join(';'), ...rows].join('\r\n')
        return new Response(body, {
          headers: {
            'Content-Type': 'text/csv; charset=utf-8',
            'Content-Disposition': `attachment; filename="membres-ia-en-sante-${new Date().toISOString().slice(0, 10)}.csv"`,
          },
        })
      },
    },
    {
      // Droit d'accès RGPD : le membre télécharge ses propres données
      path: '/mes-donnees',
      method: 'get',
      handler: async (req) => {
        if (!isMember(req.user)) return Response.json({ error: 'Connexion requise' }, { status: 401 })
        const me = await req.payload.findByID({ collection: 'members', id: req.user!.id, depth: 0, overrideAccess: true })
        const { docs: activity } = await req.payload.find({
          collection: 'activity',
          where: { member: { equals: req.user!.id } },
          limit: 10000,
          pagination: false,
          depth: 0,
          overrideAccess: true,
        })
        const { hubspotSyncedAt, moderationNote, ...profile } = me as unknown as Record<string, unknown>
        return new Response(JSON.stringify({ profil: profile, activite: activity.map(({ path, seconds, createdAt }) => ({ path, seconds, createdAt })) }, null, 2), {
          headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Content-Disposition': 'attachment; filename="mes-donnees-ia-en-sante.json"',
          },
        })
      },
    },
  ],
}
