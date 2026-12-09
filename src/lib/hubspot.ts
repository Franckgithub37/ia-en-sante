/**
 * Synchronisation des membres avec HubSpot (application privée, HUBSPOT_PRIVATE_APP_TOKEN).
 *
 * Chaque membre devient un contact HubSpot marqué « Communauté ia-en-sante.fr », avec son métier,
 * son mode d'exercice, sa région et ses centres d'intérêt : de quoi construire des segments et
 * des campagnes par métier et par type de contenu. Les propriétés et leur groupe sont créés
 * automatiquement au premier envoi. Un compte supprimé sur le site est effacé de HubSpot (RGPD).
 * Aucune erreur HubSpot ne bloque le site : elle est journalisée.
 *
 * Portées de l'application privée : crm.objects.contacts.read, crm.objects.contacts.write,
 * crm.schemas.contacts.read, crm.schemas.contacts.write, communication_preferences.read_write,
 * content (brouillons de lettres).
 */
import { INTERESTS, PRACTICES, PROFESSIONS, REGIONS, labelOf } from './constants'

export type MemberForHubspot = {
  email: string
  firstName?: string | null
  lastName?: string | null
  profession?: string | null
  practice?: string | null
  region?: string | null
  interests?: string[] | null
  status?: string | null
  createdAt?: string | null
  lastSeenAt?: string | null
  source?: string | null
}

type Logger = { error: (m: unknown) => void; info?: (m: unknown) => void }

const API = 'https://api.hubapi.com'
const GROUP = 'ia_en_sante'
export const COMMUNITY_TAG = 'ia-en-sante.fr'

const token = () => process.env.HUBSPOT_PRIVATE_APP_TOKEN || ''
export const hubspotEnabled = () => Boolean(token())

async function hs(path: string, init: RequestInit = {}) {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}`, ...(init.headers || {}) },
    signal: AbortSignal.timeout(15000),
  })
  if (res.status === 404) return { status: 404, body: null }
  if (!res.ok) throw new Error(`HubSpot ${res.status} ${path} ${(await res.text().catch(() => '')).slice(0, 300)}`)
  return { status: res.status, body: res.status === 204 ? null : await res.json().catch(() => null) }
}

const opts = (list: ReadonlyArray<{ label: string; value: string }>) => list.map((o, i) => ({ label: o.label, value: o.value, displayOrder: i, hidden: false }))

/** Propriétés de contact créées dans HubSpot (groupe « IA en santé »). */
export const HS_PROPERTIES = [
  {
    name: 'iaes_communaute',
    label: 'Communauté ia-en-sante.fr',
    type: 'enumeration',
    fieldType: 'booleancheckbox',
    description: 'Membre inscrit sur la communauté ia-en-sante.fr',
    options: [
      { label: 'Oui', value: 'true', displayOrder: 0, hidden: false },
      { label: 'Non', value: 'false', displayOrder: 1, hidden: false },
    ],
  },
  { name: 'iaes_source', label: 'Source d’inscription (communauté)', type: 'string', fieldType: 'text', description: 'Site d’origine et page de provenance' },
  { name: 'iaes_date_inscription', label: 'Date d’inscription (communauté)', type: 'date', fieldType: 'date' },
  { name: 'iaes_derniere_visite', label: 'Dernière visite (communauté)', type: 'date', fieldType: 'date' },
  { name: 'iaes_metier', label: 'Métier (communauté)', type: 'enumeration', fieldType: 'select', options: opts(PROFESSIONS) },
  { name: 'iaes_exercice', label: 'Mode d’exercice (communauté)', type: 'enumeration', fieldType: 'select', options: opts(PRACTICES) },
  { name: 'iaes_region', label: 'Région (communauté)', type: 'enumeration', fieldType: 'select', options: opts(REGIONS) },
  {
    name: 'iaes_interets',
    label: 'Envois souhaités (communauté)',
    type: 'enumeration',
    fieldType: 'checkbox',
    description: 'Contenus que le membre veut recevoir par e-mail',
    options: opts(INTERESTS),
  },
  {
    name: 'iaes_statut',
    label: 'Statut (communauté)',
    type: 'enumeration',
    fieldType: 'select',
    options: opts([
      { label: 'Actif', value: 'active' },
      { label: 'Suspendu', value: 'suspended' },
    ]),
  },
] as const

let ensured: Promise<void> | null = null

/** Crée le groupe et les propriétés manquantes (une fois par démarrage). */
export function ensureHubspotProperties(logger?: Logger) {
  if (!hubspotEnabled()) return Promise.resolve()
  ensured ??= (async () => {
    const g = await hs(`/crm/v3/properties/contacts/groups/${GROUP}`)
    if (g.status === 404) await hs('/crm/v3/properties/contacts/groups', { method: 'POST', body: JSON.stringify({ name: GROUP, label: 'IA en santé (communauté)', displayOrder: -1 }) })
    for (const p of HS_PROPERTIES) {
      const existing = await hs(`/crm/v3/properties/contacts/${p.name}`)
      const def = { ...p, groupName: GROUP }
      if (existing.status === 404) await hs('/crm/v3/properties/contacts', { method: 'POST', body: JSON.stringify(def) })
      else if ('options' in p) await hs(`/crm/v3/properties/contacts/${p.name}`, { method: 'PATCH', body: JSON.stringify({ options: p.options }) })
    }
  })().catch((err) => {
    ensured = null
    logger?.error({ err, msg: 'Propriétés HubSpot non créées' })
  })
  return ensured
}

const day = (iso?: string | null) => (iso ? iso.slice(0, 10) : '')

function properties(m: MemberForHubspot) {
  const p: Record<string, string> = {
    email: m.email,
    iaes_communaute: 'true',
    iaes_source: [COMMUNITY_TAG, m.source && m.source !== 'direct' ? m.source : ''].filter(Boolean).join(' · ').slice(0, 250),
    iaes_interets: (m.interests ?? []).join(';'),
    iaes_statut: m.status || 'active',
  }
  if (m.firstName) p.firstname = m.firstName
  if (m.lastName) p.lastname = m.lastName
  if (m.profession) {
    p.iaes_metier = m.profession
    p.jobtitle = labelOf(PROFESSIONS, m.profession)
  }
  if (m.practice) p.iaes_exercice = m.practice
  if (m.region) p.iaes_region = m.region
  if (m.createdAt) p.iaes_date_inscription = day(m.createdAt)
  if (m.lastSeenAt) p.iaes_derniere_visite = day(m.lastSeenAt)
  return p
}

/** Abonnement aux e-mails marketing (type d'abonnement HubSpot de la lettre). */
async function setSubscription(email: string, on: boolean) {
  const id = process.env.HUBSPOT_NEWSLETTER_SUBSCRIPTION_ID
  if (!id) return
  const body = on
    ? { emailAddress: email, subscriptionId: id, legalBasis: 'CONSENT_WITH_NOTICE', legalBasisExplanation: 'Choix fait par le membre lors de son inscription sur ia-en-sante.fr ou dans son compte.' }
    : { emailAddress: email, subscriptionId: id }
  try {
    await hs(`/communication-preferences/v3/${on ? 'subscribe' : 'unsubscribe'}`, { method: 'POST', body: JSON.stringify(body) })
  } catch (err) {
    // HubSpot refuse un abonnement déjà actif (ou un désabonnement déjà fait) : sans conséquence
    if (!/already|400/.test(String((err as Error).message))) throw err
  }
}

/** Crée ou met à jour les contacts (jusqu'à 100 par appel). */
export async function upsertMembers(members: MemberForHubspot[], logger?: Logger): Promise<number> {
  if (!hubspotEnabled() || members.length === 0) return 0
  try {
    await ensureHubspotProperties(logger)
    let done = 0
    for (let i = 0; i < members.length; i += 100) {
      const batch = members.slice(i, i + 100)
      await hs('/crm/v3/objects/contacts/batch/upsert', {
        method: 'POST',
        body: JSON.stringify({ inputs: batch.map((m) => ({ id: m.email, idProperty: 'email', properties: properties(m) })) }),
      })
      done += batch.length
    }
    return done
  } catch (err) {
    logger?.error({ err, msg: 'Synchronisation HubSpot impossible' })
    return 0
  }
}

export async function syncMember(m: MemberForHubspot, logger?: Logger, subscriptionChanged = false) {
  const n = await upsertMembers([m], logger)
  if (n && subscriptionChanged) await setSubscription(m.email, (m.interests ?? []).length > 0).catch((err) => logger?.error({ err, msg: 'Abonnement HubSpot' }))
  return n > 0
}

/** Droit à l'effacement : le contact est supprimé définitivement de HubSpot. */
export async function eraseMember(email: string, logger?: Logger) {
  if (!hubspotEnabled()) return
  try {
    await hs('/crm/v3/objects/contacts/gdpr-delete', { method: 'POST', body: JSON.stringify({ objectId: email, idProperty: 'email' }) })
  } catch (err) {
    logger?.error({ err, msg: 'Effacement HubSpot impossible' })
  }
}

export const interestsLabel = (values?: string[] | null) => (values ?? []).map((v) => labelOf(INTERESTS, v)).join(', ')
