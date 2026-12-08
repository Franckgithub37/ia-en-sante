import type { CollectionConfig } from 'payload'
import { hasRole, isMember } from '../access'

/**
 * Activité des membres sur le site : une ligne par page vue, avec le temps actif
 * (onglet visible), mis à jour toutes les 15 secondes.
 * Rien n'est enregistré sans le consentement du membre (consentActivity).
 * Conservation : 13 mois (purge automatique, voir src/lib/purge.ts).
 */
export const Activity: CollectionConfig = {
  slug: 'activity',
  labels: { singular: 'Activité', plural: 'Activité des membres' },
  admin: {
    group: 'Communauté',
    defaultColumns: ['member', 'path', 'seconds', 'createdAt'],
    description: 'Pages vues et temps passé par les membres qui l’ont accepté. Lecture seule.',
  },
  access: {
    read: ({ req: { user } }) => hasRole(user, 'moderator', 'editor'),
    create: () => false,
    update: () => false,
    delete: ({ req: { user } }) => hasRole(user, 'admin'),
  },
  fields: [
    { name: 'member', label: 'Membre', type: 'relationship', relationTo: 'members', index: true, required: true },
    { name: 'path', label: 'Page', type: 'text', index: true, required: true },
    { name: 'seconds', label: 'Temps actif (s)', type: 'number', defaultValue: 0 },
    { name: 'referrer', label: 'Provenance', type: 'text' },
    { name: 'device', label: 'Appareil', type: 'select', options: ['ordinateur', 'mobile', 'tablette'] },
  ],
  endpoints: [
    {
      // POST /api/activity/track  { path, referrer?, device? }  ->  { id }
      // POST /api/activity/track  { id, seconds }               ->  { ok }
      path: '/track',
      method: 'post',
      handler: async (req) => {
        if (!isMember(req.user)) return Response.json({ skipped: true })
        const member = await req.payload.findByID({ collection: 'members', id: req.user!.id, depth: 0, overrideAccess: true })
        if (!member?.consentActivity || member.status === 'suspended') return Response.json({ skipped: true })
        const body = (await req.json?.().catch(() => ({}))) as { id?: number | string; seconds?: number; path?: string; referrer?: string; device?: string }
        if (body.id) {
          const seconds = Math.max(0, Math.min(Number(body.seconds) || 0, 4 * 3600))
          const row = await req.payload.findByID({ collection: 'activity', id: body.id, depth: 0, overrideAccess: true }).catch(() => null)
          const owner = row && (typeof row.member === 'object' ? row.member?.id : row.member)
          if (!row || String(owner) !== String(member.id)) return Response.json({ ok: false }, { status: 404 })
          await req.payload.update({ collection: 'activity', id: body.id, data: { seconds }, overrideAccess: true })
          return Response.json({ ok: true })
        }
        const path = String(body.path || '/').slice(0, 300)
        const created = await req.payload.create({
          collection: 'activity',
          data: {
            member: member.id,
            path,
            seconds: 0,
            referrer: body.referrer ? String(body.referrer).slice(0, 300) : undefined,
            device: ['ordinateur', 'mobile', 'tablette'].includes(String(body.device)) ? (body.device as 'mobile') : undefined,
          },
          overrideAccess: true,
        })
        // dernière visite, au plus une écriture toutes les 10 minutes
        const last = member.lastSeenAt ? Date.parse(member.lastSeenAt) : 0
        if (Date.now() - last > 10 * 60 * 1000) {
          await req.payload.update({
            collection: 'members',
            id: member.id,
            data: { lastSeenAt: new Date().toISOString() },
            context: { skipHubspot: true },
            overrideAccess: true,
          })
        }
        return Response.json({ id: created.id })
      },
    },
  ],
}
